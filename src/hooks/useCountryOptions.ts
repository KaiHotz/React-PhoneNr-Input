import { useMemo } from 'react';

import type { CountryCode } from 'libphonenumber-js';

import type { Region } from '../types';
import { getCountryOptions } from '../utils/countries-fn';

// Country and region codes never contain commas. Keep equivalent inline filters stable.
const useFilterValues = <T extends string>(values?: T[] | T) => {
  const key = Array.isArray(values) ? values.join(',') : values;

  return useMemo(() => {
    if (key === undefined) {
      return undefined;
    }

    return key ? (key.split(',') as T[]) : [];
  }, [key]);
};

export const useCountryOptions = (
  defaultCountry?: CountryCode,
  preferredCountries?: CountryCode[],
  regions?: Region | Region[],
  limit?: number,
) => {
  const preferred = useFilterValues(preferredCountries);
  const regionFilter = useFilterValues(regions);

  return useMemo(() => getCountryOptions(defaultCountry, preferred, regionFilter, limit), [defaultCountry, preferred, regionFilter, limit]);
};
