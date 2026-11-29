/*!
 * phone-country-input 1.1.0
 * Selector de país con bandera y campo de teléfono en un solo control.
 * Sin dependencias ni servicios externos. Datos: data/phone-countries.js (ver NOTICE.md).
 * Banderas: flags/<codigo>.svg (flag-icons, MIT).
 */
(function (root) {
  'use strict';

  var DEFAULT_MESSAGES = {
    invalid: 'Informe um número de telefone válido para o país selecionado.'
  };

  // Compila los patrones una sola vez. Los patrones vienen de los metadatos de libphonenumber.
  function compile(data) {
    var list = data.countries.map(function (c) {
      return {
        code: c.code,
        name: c.name,
        dial: c.dial,
        lengths: c.lengths,
        maxLength: Math.max.apply(null, c.lengths),
        prefix: /^\d+$/.test(c.prefix) ? c.prefix : '',
        parse: c.parse || '',
        parseReplace: c.parseReplace || '',
        re: new RegExp('^(?:' + c.pattern + ')$'),
        formats: c.formats.map(function (f) {
          // La regla de paréntesis (ej. "($1)") sustituye al primer grupo. Sin el prefijo troncal.
          var rule = (f[3] || '').replace(/^\d+\s?/, '');
          return {
            re: new RegExp('^(?:' + f[0] + ')$'),
            tpl: rule ? f[1].replace('$1', rule) : f[1],
            leading: f[2] ? new RegExp('^(?:' + f[2] + ')') : null
          };
        })
      };
    });
    var byCode = {};
    list.forEach(function (c) { byCode[c.code] = c; });
    return { list: list, byCode: byCode };
  }

  function digitsOf(raw) {
    return String(raw || '').replace(/\D/g, '');
  }

  // Número nacional. Se prueba tal cual; si no vale, sin el prefijo troncal (ej. "0")
  // y sin el código de país si la persona lo pega (ej. "49..." para Alemania).
  function nationalDigits(country, raw) {
    var d = digitsOf(raw);
    if (isValid(country, d)) return d;
    // Combinaciones: "00" internacional, código de país y prefijo troncal, en cualquier orden.
    var bases = [d];
    if (d.indexOf('00') === 0) bases.push(d.slice(2));
    if (country.parse) {
      try {
        var stripped = d.replace(new RegExp('^(?:' + country.parse + ')'), country.parseReplace || '$1');
        if (stripped !== d) bases.push(digitsOf(stripped));
      } catch (e) { /* regla no válida: se ignora */ }
    }
    var candidates = [];
    function dropPrefix(x) { return country.prefix && x.indexOf(country.prefix) === 0 ? x.slice(country.prefix.length) : null; }
    function dropDial(x) { return x.indexOf(country.dial) === 0 ? x.slice(country.dial.length) : null; }
    bases.forEach(function (b) {
      var p1 = dropPrefix(b), d1 = dropDial(b);
      [p1, d1].forEach(function (x) { if (x !== null) candidates.push(x); });
      if (d1 !== null) { var pd = dropPrefix(d1); if (pd !== null) candidates.push(pd); }
      if (p1 !== null) { var dp = dropDial(p1); if (dp !== null) candidates.push(dp); }
    });
    for (var i = 0; i < candidates.length; i++) {
      if (isValid(country, candidates[i])) return candidates[i];
    }
    return d;
  }

  function isValid(country, national) {
    return national.length > 0 &&
      country.lengths.indexOf(national.length) !== -1 &&
      country.re.test(national);
  }

  // Formato de visualización: solo cuando el número coincide con un patrón completo.
  function format(country, national) {
    for (var i = 0; i < country.formats.length; i++) {
      var f = country.formats[i];
      if (f.leading && !f.leading.test(national)) continue;
      if (f.re.test(national)) return national.replace(f.re, f.tpl);
    }
    return national;
  }

  function toE164(country, national) {
    return isValid(country, national) ? '+' + country.dial + national : '';
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  function PhoneCountryInput(options) {
    var data = options.data || root.PHONE_COUNTRIES;
    if (!data) throw new Error('phone-country-input: faltan los datos (data/phone-countries.js).');
    if (!options.phoneInput) throw new Error('phone-country-input: falta phoneInput.');
    this.db = compile(data);
    this.input = options.phoneInput;
    this.feedback = options.feedback || null;
    var base = options.flagsPath || 'flags/';
    this.flagUrl = options.flagUrl || function (code) { return base + code.toLowerCase() + '.svg'; };
    this.messages = Object.assign({}, DEFAULT_MESSAGES, options.messages || {});
    this.country = this.db.byCode[options.defaultCountry] || this.db.list[0];
    this.open = false;
    this.preferred = options.preferred || [];
    this._build(options.fieldName || 'country');
    this._bind();
    this._setCountry(this.country.code, false);
    this._reformat();
  }

  PhoneCountryInput.prototype._flag = function (code, cls) {
    return el('img', {
      class: cls,
      src: this.flagUrl(code),
      alt: '',
      width: '24',
      height: '18',
      loading: 'lazy'
    });
  };

  PhoneCountryInput.prototype._build = function (fieldName) {
    var self = this;
    var input = this.input;
    var id = input.id || ('pci-' + Math.random().toString(36).slice(2, 8));
    input.id = id;

    this.button = el('button', {
      type: 'button',
      class: 'pci-button',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-label': 'País del teléfono'
    });
    this.buttonFlag = this._flag(this.country.code, 'pci-flag');
    this.buttonDial = el('span', { class: 'pci-dial' });
    this.button.appendChild(this.buttonFlag);
    this.button.appendChild(this.buttonDial);
    this.button.appendChild(el('span', { class: 'pci-caret', 'aria-hidden': 'true', text: '▾' }));

    this.list = el('ul', { class: 'pci-list', role: 'listbox', hidden: '' });
    // Países preferidos arriba, en el orden dado; el resto sigue en orden alfabético.
    var preferred = (this.preferred || []).filter(function (code) { return self.db.byCode[code]; });
    var ordered = preferred.map(function (code) { return self.db.byCode[code]; })
      .concat(this.db.list.filter(function (c) { return preferred.indexOf(c.code) === -1; }));
    this.items = ordered.map(function (c, i) {
      var cls = 'pci-option' + (i === preferred.length - 1 ? ' pci-option--last-preferred' : '');
      var li = el('li', { class: cls, role: 'option', 'data-code': c.code, 'aria-selected': 'false' }, [
        self._flag(c.code, 'pci-flag'),
        el('span', { class: 'pci-name', text: c.name }),
        el('span', { class: 'pci-dial-opt', text: '+' + c.dial })
      ]);
      self.list.appendChild(li);
      return li;
    });

    this.hidden = el('input', { type: 'hidden', name: fieldName, value: this.country.code });

    this.wrapper = el('div', { class: 'pci' });
    input.parentNode.insertBefore(this.wrapper, input);
    this.wrapper.appendChild(this.button);
    this.wrapper.appendChild(input);
    this.wrapper.appendChild(this.list);
    this.wrapper.appendChild(this.hidden);

    input.setAttribute('inputmode', 'tel');
    input.setAttribute('autocomplete', 'tel-national');
  };

  PhoneCountryInput.prototype._bind = function () {
    var self = this;
    this.button.addEventListener('click', function () {
      self.open ? self.close() : self.show();
    });
    this.button.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.show(); }
    });
    this.list.addEventListener('click', function (e) {
      var li = e.target.closest ? e.target.closest('.pci-option') : null;
      if (li) { self._setCountry(li.getAttribute('data-code'), true); self.close(); self.input.focus(); }
    });
    this.list.addEventListener('keydown', function (e) {
      var idx = self.items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); self._focusItem(idx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); self._focusItem(idx - 1); }
      else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); self.items[idx].click(); }
      else if (e.key === 'Escape') { e.preventDefault(); self.close(); self.button.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (self.open && !self.wrapper.contains(e.target)) self.close();
    });
    this.input.addEventListener('input', function () { self._reformat(); });
    this.input.addEventListener('blur', function () { self.validate(); });
  };

  PhoneCountryInput.prototype._focusItem = function (i) {
    if (i < 0 || i >= this.items.length) return;
    this.items[i].setAttribute('tabindex', '-1');
    this.items[i].focus();
  };

  PhoneCountryInput.prototype.show = function () {
    this.open = true;
    this.list.hidden = false;
    this.button.setAttribute('aria-expanded', 'true');
    var sel = this.items.filter(function (li) { return li.getAttribute('aria-selected') === 'true'; })[0];
    if (sel) { sel.setAttribute('tabindex', '-1'); sel.focus(); }
  };

  PhoneCountryInput.prototype.close = function () {
    this.open = false;
    this.list.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
  };

  PhoneCountryInput.prototype._reformat = function () {
    var d = digitsOf(this.input.value).slice(0, this.country.maxLength + this.country.prefix.length);
    var shown = format(this.country, d);
    if (shown !== this.input.value) this.input.value = shown;
  };

  PhoneCountryInput.prototype._setCountry = function (code, notify) {
    var c = this.db.byCode[code];
    if (!c) return;
    this.country = c;
    this.hidden.value = c.code;
    this.buttonFlag.src = this.flagUrl(c.code);
    this.buttonDial.textContent = '+' + c.dial;
    this.items.forEach(function (li) {
      li.setAttribute('aria-selected', String(li.getAttribute('data-code') === c.code));
    });
    this._reformat();
    if (this.input.value) this.validate();
    if (notify) {
      this.input.dispatchEvent(new CustomEvent('phone-country:change', { bubbles: true, detail: { code: c.code } }));
    }
  };

  PhoneCountryInput.prototype.setCountry = function (code) {
    this._setCountry(code, true);
  };

  // Devuelve true si el número es válido. Marca el campo con .is-valid / .is-invalid.
  PhoneCountryInput.prototype.validate = function () {
    var empty = digitsOf(this.input.value).length === 0;
    var valid = !empty && isValid(this.country, nationalDigits(this.country, this.input.value));
    if (empty) {
      this.input.classList.remove('is-valid', 'is-invalid');
      this.input.removeAttribute('aria-invalid');
      if (this.feedback) this.feedback.textContent = '';
      return false;
    }
    this.input.classList.toggle('is-valid', valid);
    this.input.classList.toggle('is-invalid', !valid);
    this.input.setAttribute('aria-invalid', String(!valid));
    if (this.feedback) this.feedback.textContent = valid ? '' : this.messages.invalid;
    return valid;
  };

  // Número en formato E.164 (+5511912345678) o cadena vacía si no es válido.
  PhoneCountryInput.prototype.getE164 = function () {
    return toE164(this.country, nationalDigits(this.country, this.input.value));
  };

  // Expuesto para tests y para usar la lógica sin interfaz.
  PhoneCountryInput.core = {
    compile: compile,
    digitsOf: digitsOf,
    nationalDigits: nationalDigits,
    isValid: isValid,
    format: format,
    toE164: toE164
  };

  root.PhoneCountryInput = PhoneCountryInput;
})(typeof window !== 'undefined' ? window : globalThis);
