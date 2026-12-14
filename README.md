# React Phone Number Input

[![npm version](https://img.shields.io/npm/v/react-phonenr-input.svg)](https://www.npmjs.com/package/react-phonenr-input)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

A React phone input that formats numbers as you type or paste and detects the country from the calling code and local digits.

## Features

- 🌍 **International coverage** for 245 countries and territories, including countries that share a calling code.
- 🎯 **As-you-type formatting** powered by `libphonenumber-js`, with support for pasted numbers and international prefixes such as `+` and `00`.
- 🏳️ **Country flags and selection** with a desktop picker that renders only the visible rows and a few nearby options.
- 📱 **Native mobile picker** that reuses country options while you type.
- ⚙️ **Country filters** for setting a default country, ordering preferred countries, or limiting the picker by region.
- 🎨 **Customizable styling** with an included stylesheet and support for custom CSS classes.
- 📦 **TypeScript support** with exported types for props, phone numbers, country metadata, and regions.
- ♿ **Keyboard navigation** with arrow keys, Home, End, Enter, Space, and Escape.
- 🔄 **International and national formats** with optional country metadata for saving and restoring local numbers.
- ✏️ **Mid-number editing** that keeps the caret in place as formatting changes.
- 🖥️ **Server rendering** with a native selector on supported mobile devices after hydration.

## Installation

Requires Node.js 22 or later and React and React DOM `^19.2.0`.

```bash
npm install react-phonenr-input
```

or

```bash
yarn add react-phonenr-input
```

## Basic Usage

```tsx
import { useState } from 'react';

import { PhoneInput, type PhoneNumber } from 'react-phonenr-input';
import 'react-phonenr-input/styles.css';

export const App = () => {
  const [phoneNumber, setPhoneNumber] = useState<PhoneNumber>('');

  return (
    <>
      <label htmlFor="phone">Phone number</label>
      <PhoneInput id="phone" name="phone" autoComplete="tel" onChange={setPhoneNumber} placeholder="+1 415 555 2671" />
      <output>{typeof phoneNumber === 'string' ? phoneNumber : phoneNumber.phoneNumber}</output>
    </>
  );
};
```

`PhoneInput` manages its own editing state. Use `initialValue` to load a saved number. The required `onChange` callback receives the formatted value directly, including partial numbers such as `+49`. If your form requires a valid number, validate it separately before submission.

## Props

| Prop                 | Type                            | Default           | Description                                                                                                       |
| -------------------- | ------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `onChange`           | `(value: PhoneNumber) => void`  | **required**      | Called on initialization and when the returned value changes                                                      |
| `defaultCountry`     | `CountryCode`                   | -                 | Default country code (e.g., 'US', 'GB')                                                                           |
| `initialValue`       | `PhoneNumber`                   | -                 | Phone number string or previously returned metadata object                                                        |
| `preferredCountries` | `CountryCode[]`                 | -                 | Restrict the dropdown to these countries                                                                          |
| `regions`            | `Region \| Region[]`            | -                 | Filter countries by region(s)                                                                                     |
| `format`             | `'INTERNATIONAL' \| 'NATIONAL'` | `'INTERNATIONAL'` | Phone number format                                                                                               |
| `withCountryMeta`    | `boolean`                       | `false`           | Include country metadata in the returned value                                                                    |
| `maxLength`          | `number`                        | `21`              | Input length limit. Formatting separators are removed as needed to fit digits. Saved numbers are never truncated. |
| `readOnly`           | `boolean`                       | `false`           | Allow copying the number and lock country selection                                                               |
| `disabled`           | `boolean`                       | `false`           | Disable the input                                                                                                 |
| `placeholder`        | `string`                        | -                 | Placeholder text                                                                                                  |
| `className`          | `string`                        | -                 | Custom CSS class name                                                                                             |
| `onFocus`            | `FocusEventHandler`             | -                 | Focus event handler                                                                                               |
| `onBlur`             | `FocusEventHandler`             | -                 | Blur event handler                                                                                                |

Standard attributes such as `id`, `name`, `required`, and `aria-label` are forwarded to the telephone input. Provide a visible label or an accessible name.

When restoring a saved national number, pass its country in `initialValue.country` or set `defaultCountry`. An explicit `+` or `00` prefix identifies an international number. Re-selecting the current country preserves the number. Selecting a different country starts a new number with its calling code.

## Advanced Examples

### With Initial Value

```tsx
<PhoneInput aria-label="Phone number" onChange={setPhoneNumber} initialValue="+491761234112" />
```

### With Default Country

```tsx
<PhoneInput aria-label="Phone number" onChange={setPhoneNumber} defaultCountry="US" placeholder="Enter phone number" />
```

### With Preferred Countries

The picker follows the supplied order. Without a default country, the first option becomes the starting country. Reordering the list preserves edits.

```tsx
<PhoneInput aria-label="Phone number" onChange={setPhoneNumber} preferredCountries={['US', 'GB', 'DE', 'FR']} />
```

### Filter by Regions

Pass one region or an array of regions. If both filters are set, `preferredCountries` takes precedence over `regions`. The filters limit picker options. Users can still type numbers from other countries.

```tsx
<PhoneInput aria-label="Phone number" onChange={setPhoneNumber} regions={['europe', 'north-america']} />
```

### With Country Metadata

Enable `withCountryMeta` to receive the formatted number and country together.

```tsx
<PhoneInput aria-label="Phone number" initialValue="+491761234112" onChange={setPhoneNumber} withCountryMeta />
```

The example above emits this value on mount.

```json
{
  "phoneNumber": "+49 176 1234112",
  "country": {
    "name": "Germany (Deutschland)",
    "iso2": "DE"
  }
}
```

The country is `null` when it cannot be determined. For example, `+1` alone can refer to several countries. Pass the saved object back as `initialValue` to restore the number and its country.

### National Format

Set `defaultCountry` to interpret local numbers. National mode hides the picker. With a US default, both `4155552671` and `+14155552671` display as `(415) 555-2671`. Clearing a foreign number restores the default country.

```tsx
<PhoneInput aria-label="Phone number" onChange={setPhoneNumber} format="NATIONAL" defaultCountry="US" />
```

## Types

### PhoneNumber

Import `PhoneNumber` from `react-phonenr-input` for state and callbacks. Its shape is equivalent to the following union.

```typescript
type PhoneNumber =
  | string
  | {
      phoneNumber: string;
      country: { name: string; iso2: CountryCode } | null;
    };
```

The package also exports `IPhoneInputProps`, `IPhoneNumberObj`, `NumberFormat`, and `Region`. The `CountryCode` type comes from `libphonenumber-js`.

### Available Regions

The spelling `carribean` matches the exported `Region` type.

```typescript
type Region =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north-africa'
  | 'oceania'
  | 'america'
  | 'carribean'
  | 'south-america'
  | 'ex-ussr'
  | 'european-union'
  | 'middle-east'
  | 'central-america'
  | 'north-america';
```

## Styling

Import `react-phonenr-input/styles.css` once, then load your overrides. Use `className` for the input and native mobile selector. Scope custom styles for the desktop picker under `.react-phonenr-input .flag-wrapper` and `.react-phonenr-input .country-list`.

## Development

The repository uses Vite+, Yarn 4, React Compiler, and Storybook. From the repository root, install dependencies and start Storybook.

```bash
vp install
vp run storybook
```

Open [Storybook on localhost](http://localhost:6006). Every story has editable controls and a live preview of the value returned by `onChange`.

### Scripts

| Command                                         | Purpose                                                     |
| ----------------------------------------------- | ----------------------------------------------------------- |
| `vp run lint`                                   | Check TypeScript, Oxfmt, Oxlint, and Stylelint rules.       |
| `vp run lint:fix`                               | Apply automatic formatting and lint fixes.                  |
| `vp run ci`                                     | Run lint checks and unit tests.                             |
| `yarn playwright install --only-shell chromium` | Install Chromium for browser tests.                         |
| `vp test --run`                                 | Run unit and Storybook browser tests once.                  |
| `npx storybook tools test run`                  | Run story interactions and accessibility checks.            |
| `vp run build`                                  | Build the library, stylesheet, and TypeScript declarations. |
| `vp run test:package`                           | Verify server rendering after building the package.         |
| `vp run storybook:build`                        | Build the static Storybook site.                            |

## License

MIT © [Kai Hotz](https://github.com/KaiHotz)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Repository

[https://github.com/KaiHotz/React-PhoneNr-Input](https://github.com/KaiHotz/React-PhoneNr-Input)
