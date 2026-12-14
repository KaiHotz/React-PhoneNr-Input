import { getExampleNumber } from 'libphonenumber-js';
import examples from 'libphonenumber-js/examples.mobile.json';
import { describe, expect, it } from 'vite-plus/test';

import { getCountryList } from './countries-fn';
import { changeFormat, editNumber, resolveInitialNumber, resolveNumber } from './phone-number';

describe.each(['NATIONAL', 'INTERNATIONAL'] as const)('%s numbers', (format) => {
  it.each(getCountryList())('supports typing, pasting and erasing a $iso2 mobile number', (country) => {
    const example = getExampleNumber(country.iso2, examples)!;
    const expected = example.format(format);
    const raw = expected.replace(/[^+\d]/g, '');
    const initial = format === 'NATIONAL' ? country : undefined;
    expect(resolveNumber(raw, format, initial).phoneNumber).toBe(expected);

    let state = resolveNumber('', format, initial);
    for (const digit of raw) {
      state = editNumber(state.phoneNumber + digit, state, format)!;
    }
    expect(state.phoneNumber).toBe(expected);

    for (let limit = expected.length; limit > 0 && state.phoneNumber; limit--) {
      state = editNumber(state.phoneNumber.slice(0, -1), state, format)!;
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

it.each(getCountryList())('formats typed and pasted international numbers identically in national mode for $iso2', (country) => {
  const example = getExampleNumber(country.iso2, examples)!;
  for (const prefix of ['+', '00']) {
    const input = prefix + example.number.slice(1);
    let state = resolveNumber('', 'NATIONAL', country);
    for (const char of input) {
      state = editNumber(state.phoneNumber + char, state, 'NATIONAL')!;
    }
    expect(state.phoneNumber).toBe(example.formatNational());
    expect(state.raw).toBe(example.number);
    expect(state).toEqual(resolveNumber(input, 'NATIONAL', country));
  }
});

it('accepts pasted nonbreaking spaces and detects Guernsey on the shared UK prefix', () => {
  const state = editNumber('+44\u00a07781\u202f123456', resolveNumber('', 'INTERNATIONAL'), 'INTERNATIONAL');
  expect(state?.raw).toBe('+447781123456');
  expect(state?.country?.iso2).toBe('GG');
});

it.each(getCountryList())('round trips national and international edits for $iso2', (country) => {
  const example = getExampleNumber(country.iso2, examples)!;
  const local = resolveNumber(example.formatNational(), 'NATIONAL', country);
  const international = changeFormat(local, 'INTERNATIONAL');
  expect(international.phoneNumber).toBe(example.formatInternational());
  expect(changeFormat(international, 'NATIONAL').phoneNumber).toBe(example.formatNational());

  const explicit = resolveNumber(example.number, 'INTERNATIONAL');
  expect(changeFormat(changeFormat(explicit, 'NATIONAL'), 'INTERNATIONAL').phoneNumber).toBe(example.formatInternational());
});
