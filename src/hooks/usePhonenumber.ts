import { useState } from 'react';

import type { CountryCode } from 'libphonenumber-js';

import type { IUsePhoneInputProps } from '../types';
import { findCountryByCode } from '../utils/countries-fn';
import { editNumber, resolveInitialNumber } from '../utils/phone-number';

// Keep room for digits when separators alone would fill the native input.
// Never truncate a saved number, even if the caller later lowers the limit.
const fitNumber = (value: string, limit: number) => {
  if (value.length < limit) {
    return value;
  }
  const compact = value.replace(/[ ().-]/g, '');

  return compact.length <= limit ? compact : value;
};

export const usePhonenumber = ({ initialValue, initialCountry, format, maxLength }: IUsePhoneInputProps) => {
  const limit = maxLength ?? Infinity;
  const initialNumber = typeof initialValue === 'string' ? initialValue : initialValue?.phoneNumber;
  const initialCode = typeof initialValue === 'object' ? initialValue?.country?.iso2 : undefined;
  const savedCountry = findCountryByCode(initialCode);
  const defaultCountry = savedCountry ?? initialCountry;
  const isInternational = format === 'INTERNATIONAL';

  const initialize = () => {
    const prefix = isInternational ? (defaultCountry?.dialCode ?? '') : '';
    const value = initialNumber
      ? resolveInitialNumber(initialNumber, format, savedCountry, initialCountry)
      : { country: defaultCountry, phoneNumber: prefix, raw: prefix };

    return { initialNumber, initialCode, defaultCountry, format, edited: false, ...value };
  };

  const [state, setState] = useState(initialize);
  // Filter order only determines the starting country until the user edits the field.
  if (
    state.initialNumber !== initialNumber ||
    state.initialCode !== initialCode ||
    state.format !== format ||
    (!state.edited && state.defaultCountry !== defaultCountry)
  ) {
    setState(initialize());
  }

  const onSelect = (countryCode: CountryCode) => {
    const country = findCountryByCode(countryCode);
    if (country) {
      setState((current) =>
        current.country === country
          ? current
          : {
              ...current,
              edited: true,
              country,
              raw: country.dialCode,
              phoneNumber: country.dialCode,
            },
      );
    }
  };

  const phoneNumber = fitNumber(state.phoneNumber, limit);
  const onInputChange = (value: string) => {
    const previous = phoneNumber === state.phoneNumber ? state : { ...state, phoneNumber };
    const next = editNumber(value, previous, format, initialCountry ?? savedCountry);
    if (!next) {
      return undefined;
    }

    const display = fitNumber(next.phoneNumber, limit);
    if (display.length > limit) {
      if (phoneNumber.length <= limit || value.length >= phoneNumber.length) {
        return undefined;
      }
      // Allow backspacing through an existing value that exceeds the limit.
      next.phoneNumber = value;
    }
    setState({ ...state, ...next, edited: true });

    return display.length > limit ? value : display;
  };

  return { country: state.country, phoneNumber, onSelect, onInputChange };
};
