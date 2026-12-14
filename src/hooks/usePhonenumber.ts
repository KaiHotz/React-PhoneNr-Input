import { useReducer } from 'react';

import type { CountryCode } from 'libphonenumber-js';

import type { ICountry, IUsePhoneInputProps, NumberFormat } from '../types';
import { findCountryByCode, fitsDialCode } from '../utils/countries-fn';
import { changeFormat, editNumber, type NumberEdit, resolveInitialNumber } from '../utils/phone-number';

// Keep room for digits when separators alone would fill the native input.
// Never truncate a saved number, even if the caller later lowers the limit.
const fitNumber = (value: string, limit: number) => {
  if (value.length < limit) {
    return value;
  }
  const compact = value.replace(/[ ().-]/g, '');

  return compact.length <= limit ? compact : value;
};

interface PhoneSeed {
  initialNumber?: string;
  savedCountry?: ICountry;
  defaultCountry?: ICountry;
  format: NumberFormat;
}

type PhoneState = PhoneSeed & NumberEdit & { edited: boolean };

type PhoneAction =
  | { type: 'reset'; seed: PhoneSeed }
  | { type: 'changeFormat'; format: NumberFormat }
  | { type: 'selectCountry'; country: ICountry }
  | { type: 'edit'; value: NumberEdit };

const initialize = (seed: PhoneSeed): PhoneState => {
  const { initialNumber, savedCountry, defaultCountry, format } = seed;
  const prefix = format === 'INTERNATIONAL' ? (defaultCountry?.dialCode ?? '') : '';
  const value = initialNumber
    ? resolveInitialNumber(initialNumber, format, savedCountry, defaultCountry)
    : { country: defaultCountry, phoneNumber: prefix, raw: prefix };

  return { ...seed, ...value, edited: false };
};

const phoneReducer = (state: PhoneState, action: PhoneAction): PhoneState => {
  switch (action.type) {
    case 'reset':
      return initialize(action.seed);
    case 'changeFormat':
      return { ...state, format: action.format, ...changeFormat(state, action.format) };
    case 'selectCountry': {
      const { country } = action;
      if (country === state.country) {
        return state;
      }

      return { ...state, edited: true, country, raw: country.dialCode, phoneNumber: country.dialCode };
    }
    case 'edit':
      return { ...state, ...action.value, edited: true };
  }
};

export const usePhonenumber = ({ initialValue, initialCountry, format, maxLength }: IUsePhoneInputProps) => {
  const limit = maxLength ?? Infinity;
  const initialNumber = typeof initialValue === 'string' ? initialValue : initialValue?.phoneNumber;
  const initialCode = typeof initialValue === 'object' ? initialValue?.country?.iso2 : undefined;
  const savedCountry = findCountryByCode(initialCode);
  const candidate = savedCountry ?? initialCountry;
  const defaultCountry =
    !initialNumber && format === 'INTERNATIONAL' && candidate && !fitsDialCode(candidate, limit) ? undefined : candidate;
  const seed = { initialNumber, savedCountry, defaultCountry, format };
  const [state, dispatch] = useReducer(phoneReducer, seed, initialize);

  // Filter order only determines the starting country until the user edits the field.
  if (
    state.initialNumber !== initialNumber ||
    state.savedCountry !== savedCountry ||
    (!state.edited && (state.format !== format || state.defaultCountry !== defaultCountry))
  ) {
    dispatch({ type: 'reset', seed });
  } else if (state.format !== format) {
    dispatch({ type: 'changeFormat', format });
  }

  const onSelect = (code: CountryCode) => {
    const country = findCountryByCode(code);
    if (country && fitsDialCode(country, limit)) {
      dispatch({ type: 'selectCountry', country });
    }
  };

  const phoneNumber = fitNumber(state.phoneNumber, limit);
  const onInputChange = (value: string, operation: 'insert' | 'replace' | 'delete' = 'insert') => {
    if (value.trim() === phoneNumber) {
      return phoneNumber;
    }

    const replaceAll = operation === 'replace' && phoneNumber.length > 0 && format === 'NATIONAL';
    const previous = phoneNumber === state.phoneNumber ? state : { ...state, phoneNumber };
    const resetCountry = initialCountry ?? savedCountry;
    const source = replaceAll ? { phoneNumber: '', raw: '', country: resetCountry } : previous;
    const next = editNumber(value, source, format, resetCountry);
    if (!next) {
      return undefined;
    }

    const display = fitNumber(next.phoneNumber, limit);
    if (display.length > limit) {
      if (operation !== 'delete' || phoneNumber.length <= limit || value.length >= phoneNumber.length) {
        return undefined;
      }
      // Allow backspacing through an existing value that exceeds the limit.
      next.phoneNumber = value;
    }
    if (state.raw === next.raw && state.phoneNumber === next.phoneNumber && state.country === next.country) {
      return phoneNumber;
    }

    // Return the display value synchronously for caret placement without formatting twice.
    dispatch({ type: 'edit', value: next });

    return display.length > limit ? value : display;
  };

  return { country: state.country, phoneNumber, onSelect, onInputChange };
};
