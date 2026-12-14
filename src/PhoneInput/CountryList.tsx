import { type KeyboardEvent, memo, useCallback, useState } from 'react';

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
  button?.focus({ preventScroll: true });
};

interface CountryRowProps {
  item: ICountry;
  index: number;
  count: number;
  active: boolean;
  selected: boolean;
  onSelect: CountryListProps['onSelect'];
  onNavigate: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  onDismiss: CountryListProps['onDismiss'];
}

const CountryRow = memo(
  ({ item, index, count, active, selected, onSelect, onNavigate, onDismiss }: CountryRowProps) => (
    <li aria-posinset={index + 1} aria-setsize={count} style={{ top: index * rowHeight, height: rowHeight }}>
      <button
        ref={active ? focusOption : undefined}
        type="button"
        tabIndex={-1}
        aria-current={selected}
        className={cx('country-list-item', { 'active-country': selected })}
        onMouseDown={(event) => event.preventDefault()}
        onKeyDown={(event) => onNavigate(event, index)}
        onBlur={(event) => {
          if (!event.currentTarget.closest('ul')?.contains(event.relatedTarget)) {
            onDismiss();
          }
        }}
        onClick={() => onSelect(item.iso2)}
      >
        <ReactCountryFlag countryCode={item.iso2} svg alt="" style={{ width: '20px', height: '20px' }} />
        <span title={item.name}>{`(${item.dialCode}) ${item.name}`}</span>
      </button>
    </li>
  ),
);

export const CountryList = ({ id, countries, selected, onSelect, onDismiss, onEscape }: CountryListProps) => {
  const [focused, setFocused] = useState(() => (selected ? Math.max(0, countries.indexOf(selected)) : 0));
  const [initialRow] = useState(() =>
    Math.max(0, Math.min(focused - Math.floor(visibleRows / 2), countries.length - visibleRows)),
  );
  const [firstRow, setFirstRow] = useState(initialRow);
  const positionList = useCallback(
    (viewport: HTMLDivElement | null) => {
      if (viewport) {
        viewport.scrollTop = initialRow * rowHeight;
      }
    },
    [initialRow],
  );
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

  const navigate = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const viewport = event.currentTarget.closest('.country-list');
      if (!viewport) {
        return;
      }

      let target = index;
      switch (event.key) {
        case 'ArrowDown':
          target = Math.min(last, index + 1);
          break;
        case 'ArrowUp':
          target = Math.max(0, index - 1);
          break;
        case 'Home':
          target = 0;
          break;
        case 'End':
          target = last;
          break;
        case 'Escape':
          event.preventDefault();
          onEscape();

          return;
        case 'Enter':
        case ' ':
          break;
        default:
          return;
      }

      const top = target * rowHeight;
      const height = viewport.clientHeight || visibleRows * rowHeight;
      const scrollTop = Math.max(top + rowHeight - height, Math.min(top, viewport.scrollTop));
      // Reveal an offscreen focused row before allowing keyboard selection.
      if ((event.key === 'Enter' || event.key === ' ') && scrollTop === viewport.scrollTop) {
        return;
      }
      event.preventDefault();
      viewport.scrollTop = scrollTop;
      setFirstRow(Math.floor(viewport.scrollTop / rowHeight));
      setFocused(target);
    },
    [last, onEscape],
  );

  return (
    <div
      ref={positionList}
      tabIndex={-1}
      className="country-list"
      style={{ maxHeight: visibleRows * rowHeight }}
      onScroll={(event) => setFirstRow(Math.floor(event.currentTarget.scrollTop / rowHeight))}
    >
      <ul id={id} aria-label="Country" style={{ height: countries.length * rowHeight }}>
        {rows.map((index) => (
          <CountryRow
            key={countries[index].iso2}
            item={countries[index]}
            index={index}
            count={countries.length}
            active={index === active}
            selected={countries[index] === selected}
            onSelect={onSelect}
            onNavigate={navigate}
            onDismiss={onDismiss}
          />
        ))}
      </ul>
    </div>
  );
};
