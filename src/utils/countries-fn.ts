import type { CountryCode } from 'libphonenumber-js';

import type { ICountry, Region } from '../types';
import { allCountries } from './allCountries';

const countries = allCountries.filter((country) => !country.isAreaCode);
const byCode = new Map(countries.map((country) => [country.iso2, country]));
const byDialCode = new Map<string, ICountry | undefined>();
let longestCode = 0;

for (const { dialCode, iso2 } of allCountries) {
  // Shared prefixes (e.g. +1) need an area code or an explicit selection.
  byDialCode.set(dialCode, byDialCode.has(dialCode) ? undefined : byCode.get(iso2));
  longestCode = Math.max(longestCode, dialCode.length);
}

export const findCountryByCode = (code?: CountryCode) => (code ? byCode.get(code) : undefined);

const internationalDigits = (value: string) => '+' + value.replace(/\D/g, '').replace(/^00/, '');

const matchDialCode = (digits: string) => {
  for (let length = Math.min(digits.length, longestCode); length > 1; length--) {
    const prefix = digits.slice(0, length);
    if (byDialCode.has(prefix)) {
      return byDialCode.get(prefix);
    }
  }

  return undefined;
};

export const getCountryByDialCode = (phoneNumber: string) => matchDialCode(internationalDigits(phoneNumber));

const inRegions = (regions: Region[] | Region) => {
  const requested = typeof regions === 'string' ? [regions] : regions;

  return (country: ICountry) => requested.some((region) => country.regions.includes(region));
};

export const getCountryList = (preferredCountries?: CountryCode[], regions?: Region | Region[]) => {
  if (preferredCountries) {
    return Array.from(new Set(preferredCountries), findCountryByCode).filter((country): country is ICountry => !!country);
  }

  return regions ? countries.filter(inRegions(regions)) : countries;
};

export const getCountryOptions = (defaultCountry?: CountryCode, preferredCountries?: CountryCode[], regions?: Region | Region[]) => {
  const options = getCountryList(preferredCountries, regions);
  const initialCountry = defaultCountry ? findCountryByCode(defaultCountry) : preferredCountries || regions ? options[0] : undefined;

  return { options, initialCountry };
};
