import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { allCountries } from '../utils';
import { usePhonenumber } from './usePhonenumber';

describe('usePhonenumber', () => {
  describe('INTERNATIONAL', () => {
    describe('default', () => {
      it('should have initial country undefined', () => {
        const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL' }));

        expect(result.current.country).toBe(undefined);
      });

      it('should have no initial value', () => {
        const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL' }));

        expect(result.current.phoneNumber).toBe('');
      });

      it('should set correct county and dial code onSelect', () => {
        const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL' }));

        act(() => result.current.onSelect('DE'));
        expect(result.current.country?.iso2).toBe('DE');
        expect(result.current.phoneNumber).toBe('+49');
      });
    });
    describe('With intial Country', () => {
      it('should have initial country', () => {
        const expected = allCountries.find((country) => country.iso2 === 'DE');
        const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL', initialCountry: expected }));

        expect(result.current.country).toBe(expected);
      });
    });

    describe('With intial value', () => {
      it('should have initial country', () => {
        const expected = '+49 176 1234112';
        const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL', initialValue: expected }));

        expect(result.current.phoneNumber).toBe(expected);
      });
    });
  });
});

describe('country resolution', () => {
  it('preserves compatible selections for shared prefixes and clears unrelated ones', () => {
    const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL' }));
    act(() => result.current.onSelect('CA'));
    act(() => {
      result.current.onInputChange('+1');
    });
    expect(result.current.country?.iso2).toBe('CA');
    act(() => {
      result.current.onInputChange('+14155552671');
    });
    expect(result.current.country?.iso2).toBe('US');
    act(() => {
      result.current.onInputChange('+');
    });
    expect(result.current.country).toBeUndefined();
  });

  it('uses object metadata for national numbers and retains the country when cleared', () => {
    const { result } = renderHook(() =>
      usePhonenumber({
        format: 'NATIONAL',
        initialValue: { country: { iso2: 'US', name: 'United States' }, phoneNumber: '4155552671' },
      }),
    );
    expect(result.current.phoneNumber).toBe('(415) 555-2671');
    act(() => {
      result.current.onInputChange('');
    });
    expect(result.current.phoneNumber).toBe('');
    expect(result.current.country?.iso2).toBe('US');
  });
});

it('skips dispatch for edits that normalize to the same number', () => {
  let renders = 0;
  const { result } = renderHook(() => {
    renders++;

    return usePhonenumber({ format: 'INTERNATIONAL', initialValue: '+49' });
  });
  const before = renders;
  act(() => {
    result.current.onInputChange('+49 ');
    result.current.onInputChange('+49-');
  });
  expect(renders).toBe(before);
});

it('rejects a country selection that would exceed the input limit', () => {
  const { result } = renderHook(() => usePhonenumber({ format: 'INTERNATIONAL', maxLength: 3 }));
  act(() => result.current.onSelect('ZW'));
  expect(result.current.phoneNumber).toBe('');
  act(() => result.current.onSelect('DE'));
  expect(result.current.phoneNumber).toBe('+49');
});
