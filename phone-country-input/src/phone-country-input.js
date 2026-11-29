/*!
 * phone-country-input 1.0.0
 * Selector de país y teléfono con máscara por formato. Sin dependencias ni servicios externos.
 * Datos: data/phone-countries.js (generado desde libphonenumber, Apache-2.0; ver NOTICE.md).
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
    var candidates = [];
    if (country.prefix && d.indexOf(country.prefix) === 0) candidates.push(d.slice(country.prefix.length));
    if (d.indexOf(country.dial) === 0) candidates.push(d.slice(country.dial.length));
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

  function flagOf(code) {
    return String.fromCodePoint.apply(null, code.split('').map(function (ch) {
      return 0x1F1E6 + ch.charCodeAt(0) - 65;
    }));
  }

  function PhoneCountryInput(options) {
    var data = options.data || root.PHONE_COUNTRIES;
    if (!data) throw new Error('phone-country-input: faltan los datos (data/phone-countries.js).');
    this.db = compile(data);
    this.select = options.countrySelect;
    this.input = options.phoneInput;
    this.feedback = options.feedback || null;
    this.messages = Object.assign({}, DEFAULT_MESSAGES, options.messages || {});
    this.country = this.db.byCode[options.defaultCountry] || this.db.list[0];
    this.input.setAttribute('inputmode', 'tel');
    this.input.setAttribute('autocomplete', 'tel-national');
    this._populate();
    this._bind();
    this._reformat();
  }

  PhoneCountryInput.prototype._populate = function () {
    var self = this;
    this.select.innerHTML = '';
    this.db.list.forEach(function (c) {
      var opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = flagOf(c.code) + ' ' + c.name + ' (+' + c.dial + ')';
      if (c === self.country) opt.selected = true;
      self.select.appendChild(opt);
    });
  };

  PhoneCountryInput.prototype._bind = function () {
    var self = this;
    this.select.addEventListener('change', function () {
      self.setCountry(self.select.value);
    });
    this.input.addEventListener('input', function () {
      self._reformat();
    });
    this.input.addEventListener('blur', function () {
      self.validate();
    });
  };

  PhoneCountryInput.prototype._reformat = function () {
    var d = digitsOf(this.input.value).slice(0, this.country.maxLength + this.country.prefix.length);
    var shown = format(this.country, d);
    if (shown !== this.input.value) this.input.value = shown;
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

  PhoneCountryInput.prototype.setCountry = function (code) {
    var c = this.db.byCode[code];
    if (!c) return;
    this.country = c;
    this.select.value = code;
    this._reformat();
    if (this.input.value) this.validate();
    this.input.dispatchEvent(new CustomEvent('phone-country:change', { bubbles: true, detail: { code: code } }));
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
