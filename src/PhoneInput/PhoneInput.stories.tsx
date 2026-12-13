import { type FC, useState } from 'react';

import type { StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import type { PhoneNumber } from '../types';
import { PhoneInput } from './PhoneInput';

export default {
  title: 'PhoneInput',
  component: PhoneInput,
};

export const Default: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>Enter a Phone number to see the retuned value</p>

      <PhoneInput aria-label="Phone number" onChange={handleChange} placeholder="+1 702 123 4567" />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const WithIntialPhoneNumber: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>Enter a Phone number to see the retuned value</p>

      <PhoneInput aria-label="Phone number" onChange={handleChange} initialValue="+491761234112" />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const WithPhoneNumberAndCountryMeta: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput aria-label="Phone number" withCountryMeta onChange={handleChange} placeholder="+1 702 123 4567" />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const WithDefaultCountry: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput aria-label="Phone number" onChange={handleChange} defaultCountry="DE" />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const WithPreferredCountries: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput aria-label="Phone number" onChange={handleChange} preferredCountries={['CL', 'AR', 'BR', 'CO']} />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const WithPreferredRegions: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput aria-label="Phone number" onChange={handleChange} regions={['carribean', 'oceania']} />

      <fieldset style={{ maxWidth: 290, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const NationalPhoneNumberFormat: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput
        aria-label="Phone number"
        onChange={handleChange}
        format="NATIONAL"
        defaultCountry="US"
        placeholder="(555) 123-4567"
      />

      <fieldset style={{ maxWidth: 250, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

export const NationalPhoneNumberFormatWithMeta: FC = () => {
  const [value, setValue] = useState<PhoneNumber>('');

  const handleChange = (phoneNumber: PhoneNumber) => {
    /* Do something with the phoneNumber eg.: setting state */
    setValue(phoneNumber);
  };

  return (
    <>
      <p>
        <cite>Enter a Phone number to see the retuned value</cite>
      </p>

      <PhoneInput
        aria-label="Phone number"
        withCountryMeta
        onChange={handleChange}
        format="NATIONAL"
        defaultCountry="US"
        placeholder="(555) 123-4567"
      />

      <fieldset style={{ maxWidth: 250, minHeight: 32, marginTop: 20 }}>
        <legend>Preview of the returned Value:</legend>
        <pre style={{ margin: 0 }}>{value && JSON.stringify(value, null, 2)}</pre>
      </fieldset>
    </>
  );
};

type Story = StoryObj<typeof PhoneInput>;

export const KeyboardCountrySelection: Story = {
  args: { 'aria-label': 'Phone number', preferredCountries: ['DE', 'GB', 'US'], onChange: fn() },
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
  args: { 'aria-label': 'Phone number', initialValue: '+49', onChange: fn() },
};

export const Disabled: Story = {
  args: { 'aria-label': 'Phone number', defaultCountry: 'US', disabled: true, onChange: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { 'aria-label': 'Phone number', initialValue: '+491761234112', readOnly: true, onChange: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(canvas.getByRole('textbox')).toHaveAttribute('readonly');
  },
};

export const FullCountryList: Story = {
  args: { 'aria-label': 'Phone number', onChange: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Select country' }));
    await expect(canvas.getAllByRole('listitem').length).toBeLessThan(20);
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: /Zimbabwe/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('textbox')).toHaveValue('+263');
    await expect(args.onChange).toHaveBeenLastCalledWith('+263');
  },
};

export const NationalEditing: Story = {
  args: { 'aria-label': 'Phone number', format: 'NATIONAL', defaultCountry: 'BB', onChange: fn() },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('textbox');
    await userEvent.type(input, '2462501234');
    await expect(input).toHaveValue('(246) 250-1234');
    await userEvent.keyboard('{Backspace>14/}');
    await expect(input).toHaveValue('');
    await expect(args.onChange).toHaveBeenLastCalledWith('');
  },
};
