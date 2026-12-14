import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import type { IPhoneInputProps, PhoneNumber } from '../types';
import { getCountryList } from '../utils/countries-fn';
import { PhoneInput } from './PhoneInput';

const countries = getCountryList();
const countryCodes = countries.map(({ iso2 }) => iso2);
const labels = Object.fromEntries(countries.map(({ iso2, name }) => [iso2, name + ' (' + iso2 + ')']));
const regions = [...new Set(countries.flatMap((country) => country.regions))].sort();

const PhoneInputPreview = (args: IPhoneInputProps) => {
  const [value, setValue] = useState<PhoneNumber>('');
  const handleChange = (next: PhoneNumber) => {
    setValue(next);
    args.onChange(next);
  };

  return (
    <>
      <PhoneInput {...args} onChange={handleChange} />
      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Returned value</legend>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

const meta = {
  title: 'PhoneInput',
  component: PhoneInput,
  render: (args) => <PhoneInputPreview {...args} key={args.defaultCountry} />,
  args: {
    'aria-label': 'Phone number',
    format: 'INTERNATIONAL',
    disabled: false,
    readOnly: false,
    withCountryMeta: false,
    maxLength: 21,
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
  },
  argTypes: {
    format: { control: 'inline-radio', options: ['INTERNATIONAL', 'NATIONAL'] },
    defaultCountry: {
      control: { type: 'select', labels },
      options: ['Automatic', ...countryCodes],
      mapping: { Automatic: undefined },
    },
    preferredCountries: { control: { type: 'multi-select', labels }, options: countryCodes },
    regions: { control: 'multi-select', options: regions },
    initialValue: { control: 'text' },
    withCountryMeta: { control: 'boolean' },
    maxLength: { control: { type: 'number', min: 0, step: 1 } },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    required: { control: 'boolean' },
    className: { control: 'text' },
    name: { control: 'text' },
    'aria-label': { control: 'text' },
    onChange: { control: false },
    onFocus: { control: false },
    onBlur: { control: false },
  },
} satisfies Meta<typeof PhoneInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { placeholder: '+1 702 123 4567' } };

export const WithIntialPhoneNumber: Story = {
  name: 'With Initial Phone Number',
  args: { initialValue: '+491761234112' },
};

export const WithPhoneNumberAndCountryMeta: Story = { args: { ...Default.args, withCountryMeta: true } };

export const WithDefaultCountry: Story = { args: { defaultCountry: 'DE' } };

export const WithPreferredCountries: Story = { args: { preferredCountries: ['CL', 'AR', 'BR', 'CO'] } };

export const WithPreferredRegions: Story = { args: { regions: ['carribean', 'oceania'] } };

export const NationalPhoneNumberFormat: Story = {
  args: { format: 'NATIONAL', defaultCountry: 'US', placeholder: '(555) 123-4567' },
};

export const NationalPhoneNumberFormatWithMeta: Story = {
  args: { ...NationalPhoneNumberFormat.args, withCountryMeta: true },
};

export const KeyboardCountrySelection: Story = {
  args: { preferredCountries: ['DE', 'GB', 'US'] },
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: /Germany/ });
    await userEvent.click(trigger);
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: /United Kingdom/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const input = canvas.getByRole('textbox');
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue('+44');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(args.onChange).toHaveBeenLastCalledWith('+44');
  },
};

export const IncompleteNumber: Story = {
  args: { initialValue: '+49' },
};

export const Disabled: Story = {
  args: { defaultCountry: 'US', disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { initialValue: '+491761234112', readOnly: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(canvas.getByRole('textbox')).toHaveAttribute('readonly');
  },
};

export const FullCountryList: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Select country' }));
    await expect(canvas.getAllByRole('listitem').length).toBeLessThan(20);
    await userEvent.tab({ shift: true });
    const trigger = canvas.getByRole('button', { name: 'Select country' });
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: /Zimbabwe/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('textbox')).toHaveValue('+263');
    await expect(args.onChange).toHaveBeenLastCalledWith('+263');
  },
};

export const NationalEditing: Story = {
  args: { format: 'NATIONAL', defaultCountry: 'BB' },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('textbox');
    await userEvent.type(input, '2462501234');
    await expect(input).toHaveValue('(246) 250-1234');
    await userEvent.keyboard('{Backspace>14/}');
    await expect(input).toHaveValue('');
    await expect(args.onChange).toHaveBeenLastCalledWith('');
  },
};

export const MidNumberEditing: Story = {
  args: { initialValue: '+14155552671' },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox');
    await userEvent.click(input);
    input.setSelectionRange(4, 4);
    await userEvent.keyboard('x');
    await expect(input.selectionStart).toBe(4);
    await userEvent.keyboard('98');
    await expect(input.value.replace(/\D/g, '')).toBe('1498155552671');
    await userEvent.keyboard('{Backspace>2/}');
    await expect(input).toHaveValue('+1 415 555 2671');
    await expect(args.onChange).toHaveBeenLastCalledWith('+1 415 555 2671');
  },
};

export const FormattedPaste: Story = {
  args: { defaultCountry: 'DE', maxLength: 12 },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('textbox');
    await userEvent.click(input);
    await userEvent.paste('+1 415 555 2671');
    await expect(input).toHaveValue('+14155552671');
    await expect(args.onChange).toHaveBeenLastCalledWith('+14155552671');
  },
};

export const LimitedCallingCodes: Story = {
  args: { preferredCountries: ['ZW', 'DE', 'US'], maxLength: 3 },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Germany/ }));
    await expect(canvas.queryByRole('button', { name: /Zimbabwe/ })).not.toBeInTheDocument();
    await userEvent.keyboard('{End}{Enter}');
    await expect(canvas.getByRole('textbox')).toHaveValue('+1');
    await expect(args.onChange).toHaveBeenLastCalledWith('+1');
  },
};
