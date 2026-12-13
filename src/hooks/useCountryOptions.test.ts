import { renderHook } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import type { Region } from '../types';
import { useCountryOptions } from './useCountryOptions';

it('reuses equivalent inline filters and updates when the preferred order changes', () => {
  const { result, rerender } = renderHook(
    (reverse: boolean) => useCountryOptions(undefined, reverse ? ['GB', 'DE'] : ['DE', 'GB'], ['europe']),
    { initialProps: false },
  );
  const initial = result.current;
  rerender(false);
  expect(result.current).toBe(initial);
  rerender(true);
  expect(result.current.initialCountry?.iso2).toBe('GB');
});

it('treats a single region and its array form alike while preserving empty filters', () => {
  const { result, rerender } = renderHook((regions: Region | Region[]) => useCountryOptions(undefined, undefined, regions), {
    initialProps: 'europe' as Region | Region[],
  });
  const initial = result.current;
  rerender(['europe']);
  expect(result.current).toBe(initial);
  rerender([]);
  expect(result.current.options).toEqual([]);
});
