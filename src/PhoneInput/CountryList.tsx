import { type KeyboardEvent, useState } from 'react';

import cx from 'clsx';
import type { CountryCode } from 'libphonenumber-js';
import { ReactCountryFlag } from 'react-country-flag';

import type { ICountry } from '../types';

const rowHeight = 32;
const visibleRows = 9;
const overscan = 2;

interface CountryListProps {
  id: string;
  countries: ICountry[];
  selected?: ICountry;
  onSelect: (code: CountryCode) => void;
  onDismiss: () => void;
  onEscape: () => void;
}

const focusOption = (button: HTMLButtonElement | null) => {
  button?.focus();
};

export function CountryList({ id, countries, selected, onSelect, onDismiss, onEscape }: CountryListProps) {
  const [firstRow, setFirstRow] = useState(0);
  const [focused, setFocused] = useState(() => (selected ? Math.max(0, countries.indexOf(selected)) : 0));
  const last = countries.length - 1;
  const active = Math.min(focused, last);
  const start = Math.max(0, firstRow - overscan);
  const end = Math.min(last, firstRow + visibleRows + overscan);
  const rows: number[] = [];

  // Keep keyboard focus alive even when the user scrolls it out of view.
  if (active < start) {
    rows.push(active);
  }
  for (let index = start; index <= end; index++) {
    rows.push(index);
  }
  if (active > end) {
    rows.push(active);
  }

  const navigate = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        setFocused(Math.min(last, active + 1));
        break;
      case 'ArrowUp':
        setFocused(Math.max(0, active - 1));
        break;
      case 'Home':
        setFocused(0);
        break;
      case 'End':
        setFocused(last);
        break;
      case 'Escape':
        onEscape();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <div
      className="country-list"
      style={{ maxHeight: visibleRows * rowHeight }}
      onScroll={(event) => setFirstRow(Math.floor(event.currentTarget.scrollTop / rowHeight))}
    >
      <ul id={id} aria-label="Country" style={{ height: countries.length * rowHeight }}>
        {rows.map((index) => {
          const item = countries[index];
          const current = item === selected;

          return (
            <li
              key={item.iso2}
              aria-posinset={index + 1}
              aria-setsize={countries.length}
              style={{ top: index * rowHeight, height: rowHeight }}
            >
              <button
                ref={index === active ? focusOption : undefined}
                type="button"
                tabIndex={-1}
                aria-current={current}
                className={cx('country-list-item', { 'active-country': current })}
                onMouseDown={(event) => event.preventDefault()}
                onBlur={(event) => {
                  if (!event.currentTarget.closest('ul')?.contains(event.relatedTarget)) {
                    onDismiss();
                  }
                }}
                onClick={() => onSelect(item.iso2)}
                onKeyDown={navigate}
              >
                <ReactCountryFlag countryCode={item.iso2} svg alt="" style={{ width: '20px', height: '20px' }} />
                <span title={item.name}>{`(${item.dialCode}) ${item.name}`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
