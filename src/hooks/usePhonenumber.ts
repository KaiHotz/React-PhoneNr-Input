import { useState } from 'react';

import type { CountryCode } from 'libphonenumber-js';

import type { IUsePhoneInputProps } from '../types';
import { findCountryByCode } from '../utils/countries-fn';
import { editNumber, resolveInitialNumber } from '../utils/phone-number';

export const usePhonenumber = ({ initialValue, initialCountry, format }: IUsePhoneInputProps) => {
  const initialNumber = typeof initialValue === 'string' ? initialValue : initialValue?.phoneNumber;
  const initialCode = typeof initialValue === 'object' ? initialValue?.country?.iso2 : undefined;
  const defaultCountry = findCountryByCode(initialCode) ?? initialCountry;
  const isInternational = format === 'INTERNATIONAL';

  const initialize = () => {
    const value = initialNumber
      ? resolveInitialNumber(initialNumber, format, defaultCountry)
      : { country: defaultCountry, phoneNumber: isInternational ? (defaultCountry?.dialCode ?? '') : '' };

    return { initialNumber, defaultCountry, format, ...value };
  };

  const [state, setState] = useState(initialize);
  // Compare the seed values so equivalent object props preserve edits.
  if (state.initialNumber !== initialNumber || state.defaultCountry !== defaultCountry || state.format !== format) {
    setState(initialize());
  }

  const onSelect = (countryCode: CountryCode) => {
    const country = findCountryByCode(countryCode);
    if (country && country !== state.country) {
      setState({ ...state, country, phoneNumber: country.dialCode });
    }
  };

  const onInputChange = (value: string) => {
    const next = editNumber(value, state.phoneNumber, format, state.country);
    if (next) {
      setState({ ...state, ...next });
    }
  };

  return { country: state.country, phoneNumber: state.phoneNumber, onSelect, onInputChange };
};
