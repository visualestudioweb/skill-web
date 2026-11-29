<?php
declare(strict_types=1);

/**
 * Validación del teléfono en servidor, con los mismos datos que el navegador.
 * Uso: $v = new PhoneCountryValidator(__DIR__ . '/data/phone-countries.json');
 *      $r = $v->check('BR', $_POST['phone'] ?? '');  // null o ['e164' => '+5511912345678']
 */
final class PhoneCountryValidator
{
    /** @var array<string, array<string, mixed>> */
    private array $countries = [];

    public function __construct(string $jsonPath)
    {
        $raw = is_file($jsonPath) ? file_get_contents($jsonPath) : false;
        $data = is_string($raw) ? json_decode($raw, true) : null;
        if (!is_array($data) || !isset($data['countries']) || !is_array($data['countries'])) {
            throw new RuntimeException('Datos de países no válidos.');
        }
        foreach ($data['countries'] as $country) {
            $this->countries[(string) $country['code']] = $country;
        }
    }

    /** @return array{e164: string}|null */
    public function check(string $countryCode, string $rawPhone): ?array
    {
        $code = strtoupper(trim($countryCode));
        if (!isset($this->countries[$code])) {
            return null; // Solo se aceptan países de la lista blanca.
        }
        $country = $this->countries[$code];
        $digits = preg_replace('/\D/', '', $rawPhone) ?? '';
        if ($digits === '' || strlen($digits) > 20) {
            return null;
        }
        $national = null;
        $prefix = (string) ($country['prefix'] ?? '');
        $candidates = [$digits];
        if ($prefix !== '' && str_starts_with($digits, $prefix)) {
            $candidates[] = substr($digits, strlen($prefix));
        }
        $dial = (string) $country['dial'];
        if (str_starts_with($digits, $dial)) {
            $candidates[] = substr($digits, strlen($dial));
        }
        foreach ($candidates as $candidate) {
            if ($candidate !== '' && $this->matches($country, $candidate)) {
                $national = $candidate;
                break;
            }
        }
        if ($national === null) {
            return null;
        }
        return ['e164' => '+' . $dial . $national];
    }

    /** @param array<string, mixed> $country */
    private function matches(array $country, string $national): bool
    {
        $lengths = array_map('intval', $country['lengths'] ?? []);
        if (!in_array(strlen($national), $lengths, true)) {
            return false;
        }
        $pattern = str_replace('~', '\~', (string) $country['pattern']);
        return preg_match('~^(?:' . $pattern . ')$~', $national) === 1;
    }
}
