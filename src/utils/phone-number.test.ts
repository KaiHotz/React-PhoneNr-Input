import { getExampleNumber } from 'libphonenumber-js';
import examples from 'libphonenumber-js/examples.mobile.json';
import { describe, expect, it } from 'vite-plus/test';

import { getCountryList } from './countries-fn';
import { editNumber, resolveInitialNumber, resolveNumber } from './phone-number';

describe.each(['NATIONAL', 'INTERNATIONAL'] as const)('%s numbers', (format) => {
  it.each(getCountryList())('supports typing, pasting and erasing a $iso2 mobile number', (country) => {
    const example = getExampleNumber(country.iso2, examples)!;
    const expected = example.format(format);
    const raw = expected.replace(/[^+\d]/g, '');
    const initial = format === 'NATIONAL' ? country : undefined;
    expect(resolveNumber(raw, format, initial).phoneNumber).toBe(expected);

    let state = { phoneNumber: '', country: initial };
    for (const digit of raw) {
      state = editNumber(state.phoneNumber + digit, state.phoneNumber, format, state.country)!;
    }
    expect(state.phoneNumber).toBe(expected);

    for (let limit = expected.length; limit > 0 && state.phoneNumber; limit--) {
      state = editNumber(state.phoneNumber.slice(0, -1), state.phoneNumber, format, state.country)!;
    }
    expect(state.phoneNumber).toBe('');
  });
});

it('converts saved national examples using the metadata country', () => {
  for (const country of getCountryList()) {
    const example = getExampleNumber(country.iso2, examples)!;
    const result = resolveInitialNumber(example.formatNational(), 'INTERNATIONAL', country);
    expect(result.country?.iso2).toBe(country.iso2);
    expect(result.phoneNumber, country.iso2).toBe(example.formatInternational());
  }
});
