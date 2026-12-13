import { AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js';

import type { ICountry, NumberFormat } from '../types';
import { findCountryByCode, getCountryByDialCode } from './countries-fn';

const phoneCharacters = /^[+\d ().-]*$/;
const internationalPrefix = /^(?:\+|00)/;
const digitsOf = (value: string) => value.replace(/\D/g, '');

export const resolveNumber = (value: string, format: NumberFormat, current?: ICountry) => {
  if (!phoneCharacters.test(value)) {
    return { phoneNumber: value, country: current };
  }

  const international = format === 'INTERNATIONAL' || internationalPrefix.test(value);
  const digits = digitsOf(value);
  const raw = international ? '+' + digits.replace(/^00/, '') : digits;
  const formatter = new AsYouType(international ? undefined : current?.iso2);
  const formatted = formatter.input(raw);

  // National editing must never synthesize an area code from a partial number.
  if (!international) {
    return { phoneNumber: formatted, country: current ?? findCountryByCode(formatter.getCountry()) };
  }

  const detected = findCountryByCode(formatter.getCountry()) ?? getCountryByDialCode(raw);
  const country = detected ?? (current && raw.startsWith(current.dialCode) ? current : undefined);
  const parsed = format === 'NATIONAL' ? formatter.getNumber() : undefined;

  return { phoneNumber: parsed?.isPossible() ? parsed.formatNational() : formatted, country };
};

export const resolveInitialNumber = (value: string, format: NumberFormat, country?: ICountry) => {
  if (format === 'INTERNATIONAL' && country && !internationalPrefix.test(value) && phoneCharacters.test(value)) {
    const parsed = parsePhoneNumberFromString(value, { defaultCountry: country.iso2, extract: false });
    if (parsed?.isPossible()) {
      return { phoneNumber: parsed.formatInternational(), country };
    }
  }

  return resolveNumber(value, format, country);
};

export const editNumber = (value: string, previous: string, format: NumberFormat, country?: ICountry) => {
  if (!value) {
    return { phoneNumber: '', country: format === 'INTERNATIONAL' ? undefined : country };
  }

  const deleting = value.length < previous.length;
  if (!phoneCharacters.test(value)) {
    // A malformed saved value must still be editable one character at a time.
    return deleting && !phoneCharacters.test(previous) ? { phoneNumber: value, country } : undefined;
  }

  // Let Backspace remove a formatting character instead of immediately restoring it.
  if (deleting && digitsOf(value) === digitsOf(previous)) {
    return { phoneNumber: value, country };
  }

  return resolveNumber(value, format, country);
};
