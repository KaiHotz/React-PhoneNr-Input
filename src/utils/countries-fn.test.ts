import { type CountryCode, getCountries, getCountryCallingCode } from 'libphonenumber-js';
import { describe, expect, it } from 'vite-plus/test';

import { allCountries } from './allCountries';
import { findCountryByCode, getCountryByDialCode, getCountryList, getCountryOptions } from './countries-fn';

const germany = allCountries.find((country) => country.iso2 === 'DE');

it('covers every libphonenumber territory exactly once in the picker', () => {
  const options = getCountryList();
  expect(options.map(({ iso2 }) => iso2).sort()).toEqual(getCountries().sort());
  for (const { iso2, dialCode } of options) {
    expect(dialCode.startsWith('+' + getCountryCallingCode(iso2)), iso2).toBe(true);
  }
});

describe('findCountryByCode', () => {
  describe('when passed iso2 as identifier', () => {
    it('should return corresponding country', () => {
      expect(findCountryByCode('DE')).toEqual(germany);
    });
  });

  describe('when no code is provided', () => {
    it('should return undefined', () => {
      expect(findCountryByCode()).toBe(undefined);
    });
  });

  describe('when no match is found', () => {
    it('should return undefined', () => {
      expect(findCountryByCode('notFound' as CountryCode)).toBe(undefined);
    });
  });
});

describe('getCountry', () => {
  describe('when passed phonenumber starting with +00', () => {
    it('should return corresponding country', () => {
      expect(getCountryByDialCode('+0049')).toEqual(germany);
    });
  });

  describe('when passed phonenumber starting with +', () => {
    it('should return corresponding country', () => {
      expect(getCountryByDialCode('+49')).toEqual(germany);
    });
  });

  describe('when passed phonenumber starting with 00', () => {
    it('should return corresponding country', () => {
      expect(getCountryByDialCode('0049')).toEqual(germany);
    });
  });

  describe('when passed phonenumber starting with 49', () => {
    it('should return corresponding country', () => {
      expect(getCountryByDialCode('49')).toEqual(germany);
    });
  });
});

describe('getCountryOptions', () => {
  describe('when no data is provided', () => {
    it('should return undefined', () => {
      expect(getCountryOptions().initialCountry).toBe(undefined);
    });
  });

  describe('when default country is provided', () => {
    it('selects the default country', () => {
      expect(getCountryOptions('DE').initialCountry).toEqual(germany);
    });
  });

  describe('when preferred country list is provided', () => {
    it('selects the first preferred country', () => {
      expect(getCountryOptions(undefined, ['DE', 'CL', 'AR']).initialCountry).toEqual(germany);
    });
  });
});

describe('international calling codes', () => {
  it.each(['+', '+1', '+7', '+44', '00', '+4'])('keeps an ambiguous or incomplete prefix %s unset', (prefix) => {
    expect(getCountryByDialCode(prefix)).toBeUndefined();
  });

  it.each([
    ['+49 176 1234112', 'DE'],
    ['+44 7781 123456', 'GG'],
    ['+44 20 7946 0018', 'GB'],
    ['+1 (829) 555-1234', 'DO'],
    ['+1 415 555 2671', 'US'],
    ['+1 204 555 1234', 'CA'],
    ['00971 50 123 4567', 'AE'],
  ])('resolves the longest matching prefix for %s', (number, code) => {
    expect(getCountryByDialCode(number)?.iso2).toBe(code);
  });
});
