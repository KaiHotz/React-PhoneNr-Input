import { AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js';

import type { ICountry, NumberFormat } from '../types';
import { findCountryByCode, getCountryByDialCode } from './countries-fn';

export interface NumberEdit {
  raw: string;
  phoneNumber: string;
  country?: ICountry;
}

const phoneCharacters = /^[+\d ().-]*$/;
export const internationalPrefix = /^(?:\+|00)/;
const digitsOf = (value: string) => value.replace(/\D/g, '');
const normalizeSpaces = (value: string) => value.replace(/\s/gu, ' ').trim();

export const resolveNumber = (input: string, format: NumberFormat, current?: ICountry): NumberEdit => {
  const value = normalizeSpaces(input);
  if (!value || !phoneCharacters.test(value)) {
    return { raw: value, phoneNumber: value, country: current };
  }

  const international = format === 'INTERNATIONAL' || internationalPrefix.test(value);
  const digits = digitsOf(value);
  const raw = international ? '+' + digits.replace(/^00/, '') : digits;
  const formatter = new AsYouType(international ? undefined : current?.iso2);
  const formatted = formatter.input(raw);

  if (!international) {
    // The formatter's default country can differ from the number's actual territory.
    const parsed = formatter.getNumber();
    const detected = parsed?.isPossible() ? findCountryByCode(parsed.country) : undefined;

    return { raw, phoneNumber: formatted, country: detected ?? current ?? findCountryByCode(formatter.getCountry()) };
  }

  const detected = getCountryByDialCode(formatter);
  const country = detected ?? (current && raw.startsWith(current.dialCode) ? current : undefined);
  const parsed = format === 'NATIONAL' ? formatter.getNumber() : undefined;

  return { raw, phoneNumber: parsed?.isPossible() ? parsed.formatNational() : formatted, country };
};

export const changeFormat = ({ raw, country }: Pick<NumberEdit, 'raw' | 'country'>, format: NumberFormat): NumberEdit => {
  if (format === 'NATIONAL' && raw === country?.dialCode) {
    return { raw, country, phoneNumber: '' };
  }
  if (format === 'NATIONAL' || !country || !raw || raw.startsWith('+') || !phoneCharacters.test(raw)) {
    return resolveNumber(raw, format, country);
  }

  // Keep the local source for round trips, including an unfinished trunk prefix.
  const formatter = new AsYouType(country.iso2);
  formatter.input(raw);
  const international = formatter.getNumber()?.number ?? country.dialCode + raw;

  return { ...resolveNumber(international, format, country), raw };
};

export const resolveInitialNumber = (input: string, format: NumberFormat, savedCountry?: ICountry, fallback?: ICountry): NumberEdit => {
  const country = savedCountry ?? fallback;
  const value = normalizeSpaces(input);
  if (format === 'INTERNATIONAL' && country && !internationalPrefix.test(value) && phoneCharacters.test(value)) {
    const parsed = parsePhoneNumberFromString(value, { defaultCountry: country.iso2, extract: false });
    if (parsed?.isPossible()) {
      return {
        raw: parsed.number,
        phoneNumber: parsed.formatInternational(),
        country: savedCountry ?? findCountryByCode(parsed.country) ?? fallback,
      };
    }

    // Partial local digits still belong to the supplied country.
    return changeFormat({ raw: digitsOf(value), country }, format);
  }

  const result = resolveNumber(value, format, country);
  if (format === 'NATIONAL' && result.raw === result.country?.dialCode) {
    result.phoneNumber = '';
  }
  if (savedCountry && format === 'NATIONAL' && !internationalPrefix.test(value)) {
    result.country = savedCountry;
  }

  return result;
};

export const editNumber = (
  input: string,
  previous: NumberEdit,
  format: NumberFormat,
  resetCountry = previous.country,
): NumberEdit | undefined => {
  const value = normalizeSpaces(input);
  const { country, phoneNumber, raw } = previous;
  if (!value) {
    return { raw: '', phoneNumber: '', country: format === 'INTERNATIONAL' ? undefined : resetCountry };
  }

  const deleting = value.length < phoneNumber.length;
  if (!phoneCharacters.test(value)) {
    return deleting && !phoneCharacters.test(phoneNumber) ? { raw: value, phoneNumber: value, country } : undefined;
  }

  // Keep a deleted separator out of the display without losing the underlying digits.
  if (deleting && value.startsWith('+') === phoneNumber.startsWith('+') && digitsOf(value) === digitsOf(phoneNumber)) {
    return { raw, phoneNumber: value, country };
  }

  // A possible national number can still be a prefix of a longer valid number.
  // Keep appending to the international source even after displaying a local prefix.
  if (format === 'NATIONAL' && phoneNumber && raw.startsWith('+') && value.startsWith(phoneNumber) && !phoneNumber.startsWith('+')) {
    return resolveNumber(raw + value.slice(phoneNumber.length), format, country);
  }

  return resolveNumber(value, format, country);
};

// Anchor to the unedited suffix so inserted formatting or a changed calling code
// before the cursor cannot move the next keystroke to the end of the input.
export const formattedCaret = (input: string, caret: number, formatted: string) => {
  let remaining = digitsOf(input.slice(caret)).length;
  for (let i = formatted.length - 1; i >= 0; i--) {
    if (/\d/.test(formatted[i]) && --remaining === 0) {
      return i;
    }
  }

  return formatted.length;
};
