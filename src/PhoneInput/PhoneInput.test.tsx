import { fireEvent, render, screen } from '@testing-library/react';
import user from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vite-plus/test';

import { getCountryList } from '../utils/countries-fn';
import { PhoneInput } from './PhoneInput';

const baseProps = { name: 'phoneInput', onChange: vi.fn() };

describe('<PhoneInput />', () => {
  it('should render', () => {
    render(<PhoneInput {...baseProps} />);
    const input = screen.getByRole('textbox');

    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('should have default Country DE', () => {
    render(<PhoneInput {...baseProps} defaultCountry="DE" />);
    const input = screen.getByRole('textbox');

    expect(input).toHaveValue('+49');
  });

  it('should call onChange', async () => {
    const onChange = vi.fn();
    render(<PhoneInput {...baseProps} onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await user.click(input);

    expect(onChange).toHaveBeenCalled();
  });

  it('should be disabled', () => {
    render(<PhoneInput disabled {...baseProps} />);
    const input = screen.getByRole('textbox');

    expect(input).toBeDisabled();
  });

  it('should allow custom className', () => {
    render(<PhoneInput {...baseProps} className="Custom" />);
    const input = screen.getByRole('textbox');

    expect(input).toHaveClass('Custom');
  });

  it('initializes Somalia with its country code and dial code', () => {
    const onChange = vi.fn();
    render(<PhoneInput defaultCountry="SO" withCountryMeta onChange={onChange} />);

    expect(screen.getByRole('textbox')).toHaveValue('+252');
    expect(onChange).toHaveBeenLastCalledWith({
      phoneNumber: '+252',
      country: { name: 'Somalia (Soomaaliya)', iso2: 'SO' },
    });
  });

  it('shows Somalia in preferred countries and selects its +252 dial code', async () => {
    const onChange = vi.fn();
    const userEvent = user.setup();
    const { container } = render(<PhoneInput preferredCountries={['SO']} withCountryMeta onChange={onChange} />);

    await userEvent.click(container.querySelector('.flag-wrapper')!);
    await userEvent.click(screen.getByText(/\(\+252\) Somalia \(Soomaaliya\)/));

    expect(screen.getByRole('textbox')).toHaveValue('+252');
    expect(onChange).toHaveBeenLastCalledWith({
      phoneNumber: '+252',
      country: { name: 'Somalia (Soomaaliya)', iso2: 'SO' },
    });
  });

  it('resolves +1 829 numbers to the Dominican Republic', async () => {
    const onChange = vi.fn();
    const userEvent = user.setup();
    const { container } = render(<PhoneInput defaultCountry="DO" withCountryMeta onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await userEvent.clear(input);
    await userEvent.type(input, '+18295551234');

    expect(input).toHaveValue('+1 829 555 1234');
    expect(container.querySelector('.flag-wrapper img')).toHaveAttribute('title', 'DO');
    expect(onChange).toHaveBeenLastCalledWith({
      phoneNumber: '+1 829 555 1234',
      country: { name: 'Dominican Republic (República Dominicana)', iso2: 'DO' },
    });
  });
});

describe('phone number initialization and changes', () => {
  it.each(['+49', 'invalid'])('preserves an incomplete or invalid initial value %s', (initialValue) => {
    const onChange = vi.fn();
    render(<PhoneInput initialValue={initialValue} onChange={onChange} />);

    expect(screen.getByRole('textbox')).toHaveValue(initialValue);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(initialValue);
  });

  it('initializes object values and preserves edits when equivalent props are recreated', async () => {
    const country = { iso2: 'DE', name: 'Germany' } as const;
    const onChange = vi.fn();
    const initialValue = { phoneNumber: '+491761234112', country };
    const { rerender } = render(<PhoneInput initialValue={initialValue} onChange={onChange} withCountryMeta />);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      phoneNumber: '+49 176 1234112',
      country: { iso2: 'DE', name: 'Germany (Deutschland)' },
    });
    await user.clear(screen.getByRole('textbox'));
    rerender(<PhoneInput initialValue={{ ...initialValue }} onChange={onChange} withCountryMeta />);
    expect(screen.getByRole('textbox')).toHaveValue('');
    rerender(<PhoneInput initialValue="+442079460018" onChange={onChange} withCountryMeta />);
    expect(screen.getByRole('textbox')).toHaveValue('+44 20 7946 0018');
  });

  it.each([undefined, 'US'] as const)(
    'detects pasted international numbers with default %s',
    async (defaultCountry) => {
      const onChange = vi.fn();
      const session = user.setup();
      render(<PhoneInput defaultCountry={defaultCountry} withCountryMeta onChange={onChange} />);
      const input = screen.getByRole('textbox');
      await session.click(input);
      await session.keyboard('{Control>}a{/Control}');
      await session.paste('+491761234112');
      expect(input).toHaveValue('+49 176 1234112');
      expect(onChange).toHaveBeenLastCalledWith({
        phoneNumber: '+49 176 1234112',
        country: { iso2: 'DE', name: 'Germany (Deutschland)' },
      });
    },
  );

  it('does not emit a change for opening, closing, blurring or rerendering the country list', async () => {
    const session = user.setup();
    const onChange = vi.fn();
    const { rerender } = render(<PhoneInput defaultCountry="DE" onChange={onChange} />);
    const trigger = screen.getByRole('button');
    await session.click(trigger);
    await session.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    await session.click(trigger);
    await session.click(document.body);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    rerender(<PhoneInput defaultCountry="DE" onChange={(value) => onChange(value)} />);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('+49');
  });
});

describe('country picker', () => {
  it('supports keyboard selection, boundaries and tabbing out', async () => {
    const session = user.setup();
    render(<PhoneInput preferredCountries={['DE', 'GB', 'US']} onChange={vi.fn()} />);
    await session.tab();
    await session.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /49.*Germany/ })).toHaveFocus();
    await session.keyboard('{End}');
    expect(screen.getByRole('button', { name: /1.*United States/ })).toHaveFocus();
    await session.keyboard('{Home}{ArrowDown}{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('+44');
    expect(screen.getByRole('textbox')).toHaveFocus();
    await session.tab({ shift: true });
    await session.keyboard('{Enter}{ArrowUp}');
    await session.tab();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('reuses mobile options across keystrokes and updates them for new filters', async () => {
    const agent = vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue('iPhone');
    const mapping = vi.spyOn(getCountryList(), 'map');
    try {
      const session = user.setup();
      const { rerender } = render(<PhoneInput {...baseProps} />);
      const select = screen.getByRole<HTMLSelectElement>('combobox');
      expect(select.options).toHaveLength(getCountryList().length + 1);
      mapping.mockClear();
      await session.type(screen.getByRole('textbox'), '+4917612345678');
      expect(mapping).not.toHaveBeenCalled();
      expect(select).toHaveValue('DE');
      rerender(<PhoneInput {...baseProps} preferredCountries={['DE', 'GB']} />);
      expect(select.options).toHaveLength(3);
    } finally {
      mapping.mockRestore();
      agent.mockRestore();
    }
  });

  it('synchronizes the mobile selector after initialization, clearing, and selection', async () => {
    const agent = vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue('iPhone');
    try {
      const session = user.setup();
      render(<PhoneInput defaultCountry="DE" onChange={vi.fn()} />);
      const select = screen.getByRole('combobox', { name: 'Country' });
      expect(select).toHaveValue('DE');
      await session.clear(screen.getByRole('textbox'));
      expect(select).toHaveValue('');
      await session.selectOptions(select, 'GB');
      expect(screen.getByRole('textbox')).toHaveValue('+44');
      expect(select).toHaveValue('GB');
    } finally {
      agent.mockRestore();
    }
  });
});

describe('editing regressions', () => {
  it('keeps the number when the selected country is chosen again', async () => {
    const session = user.setup();
    const onChange = vi.fn();
    render(<PhoneInput onChange={onChange} initialValue="+491761234112" />);
    await session.click(screen.getByRole('button'));
    await session.keyboard('{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('+49 176 1234112');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('+49 176 1234112');
  });

  it.each(['iPhone', 'desktop'])('locks the picker and input for readOnly on %s', async (agent) => {
    const device = vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(agent);
    try {
      const session = user.setup();
      const onChange = vi.fn();
      render(<PhoneInput initialValue="+491761234112" onChange={onChange} readOnly />);
      expect(screen.getByRole(agent === 'iPhone' ? 'combobox' : 'button')).toBeDisabled();
      await session.type(screen.getByRole('textbox'), '9');
      expect(onChange).toHaveBeenCalledExactlyOnceWith('+49 176 1234112');
    } finally {
      device.mockRestore();
    }
  });

  it('deletes invalid saved characters without accepting new ones', async () => {
    const session = user.setup();
    render(<PhoneInput initialValue="invalid" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.keyboard('{Backspace}x');
    expect(input).toHaveValue('invali');
    await session.keyboard('{Backspace>6/}+49');
    expect(input).toHaveValue('+49');
  });

  it('uses the supplied country to convert national metadata into an international value', () => {
    const onChange = vi.fn();
    render(
      <PhoneInput
        onChange={onChange}
        withCountryMeta
        initialValue={{ country: { iso2: 'US', name: 'United States' }, phoneNumber: '(415) 555-2671' }}
      />,
    );
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      country: { iso2: 'US', name: 'United States' },
      phoneNumber: '+1 415 555 2671',
    });
  });

  it('lets users type and erase a Barbados number without duplicating its area code', async () => {
    const session = user.setup();
    render(<PhoneInput format="NATIONAL" defaultCountry="BB" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox');
    await session.type(input, '2462501234');
    expect(input).toHaveValue('(246) 250-1234');
    await session.keyboard('{Backspace>14/}');
    expect(input).toHaveValue('');
  });
});

describe('windowed country list', () => {
  it('preserves focus when the parent recreates equivalent filters', async () => {
    const session = user.setup();
    const { rerender } = render(<PhoneInput {...baseProps} defaultCountry="GB" preferredCountries={['DE', 'GB']} />);
    await session.click(screen.getByRole('button'));
    expect(screen.getByRole('button', { name: /44.*United Kingdom/ })).toHaveFocus();
    await session.keyboard('{ArrowUp}');
    rerender(<PhoneInput {...baseProps} defaultCountry="GB" preferredCountries={['DE', 'GB']} placeholder="Phone" />);
    expect(screen.getByRole('button', { name: /49.*Germany/ })).toHaveFocus();
  });

  it('opens around the selected country without mounting the top rows', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} defaultCountry="DE" />);
    await session.click(screen.getByRole('button'));
    expect(screen.getByRole('button', { name: /49.*Germany/ })).toHaveFocus();
    expect(screen.queryByText(/Afghanistan/)).not.toBeInTheDocument();
    expect(screen.getByRole('list').parentElement!.scrollTop).toBeGreaterThan(0);
  });

  it.each(['{Home}', '{Enter}', ' '])('reveals the hidden focused row on %s without selecting it', async (key) => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} />);
    await session.click(screen.getByRole('button'));
    const viewport = screen.getByRole('list').parentElement!;
    fireEvent.scroll(viewport, { target: { scrollTop: 3200 } });
    await session.keyboard(key);
    expect(viewport.scrollTop).toBe(0);
    expect(screen.getByRole('button', { name: /Afghanistan/ })).toHaveFocus();
    expect(screen.getByRole('textbox')).toHaveValue('');
    await session.keyboard('{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('+93');
  });

  it('bounds the rendered rows and keeps the focused country mounted across scrolling', async () => {
    const session = user.setup();
    const { container } = render(<PhoneInput {...baseProps} />);
    await session.click(screen.getByRole('button'));
    const first = screen.getByRole('button', { name: /Afghanistan/ });
    const viewport = container.querySelector('.country-list')!;
    expect(first).toHaveFocus();
    expect(screen.queryByText(/Zimbabwe/)).not.toBeInTheDocument();
    fireEvent.scroll(viewport, { target: { scrollTop: 3200 } });
    expect(first).toHaveFocus();
    expect(screen.getAllByRole('listitem').length).toBeLessThan(20);
    await session.keyboard('{End}');
    expect(screen.getByRole('button', { name: /Zimbabwe/ })).toHaveFocus();
    await session.keyboard('{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('+263');
  });
});

describe('country and input transitions', () => {
  it('preserves edits across country reordering but accepts a new initial value', () => {
    const onChange = vi.fn();
    const { rerender } = render(<PhoneInput preferredCountries={['US', 'GB']} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '+14155552671' } });
    rerender(<PhoneInput preferredCountries={['GB', 'US']} onChange={onChange} />);
    expect(input).toHaveValue('+1 415 555 2671');
    expect(onChange).toHaveBeenCalledTimes(2);
    rerender(<PhoneInput initialValue="+442079460018" preferredCountries={['GB', 'US']} onChange={onChange} />);
    expect(input).toHaveValue('+44 20 7946 0018');
  });

  it('resolves a saved Canadian number when the fallback country is US', () => {
    const onChange = vi.fn();
    render(<PhoneInput initialValue="4165550123" defaultCountry="US" withCountryMeta onChange={onChange} />);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      phoneNumber: '+1 416 555 0123',
      country: expect.objectContaining({ iso2: 'CA' }),
    });
  });

  it('restores the national default after clearing a foreign number', () => {
    const onChange = vi.fn();
    render(<PhoneInput defaultCountry="US" format="NATIONAL" withCountryMeta onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '+442079460018' } });
    expect(input).toHaveValue('020 7946 0018');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.change(input, { target: { value: '4155552671' } });
    expect(onChange).toHaveBeenLastCalledWith({
      phoneNumber: '(415) 555-2671',
      country: expect.objectContaining({ iso2: 'US' }),
    });
  });

  it('keeps all pasted digits within the formatted length limit', async () => {
    const session = user.setup();
    const onChange = vi.fn();
    render(<PhoneInput maxLength={5} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.paste('+1415');
    expect(input).toHaveValue('+1415');
    expect(onChange).toHaveBeenLastCalledWith('+1415');
    await session.keyboard('{Backspace}');
    expect(input).toHaveValue('+141');
    await session.keyboard('5');
    expect(input).toHaveValue('+1415');
  });

  it('fits a saved number to the current limit without losing its formatting when the limit grows', () => {
    const { rerender } = render(<PhoneInput {...baseProps} initialValue="+1415" maxLength={5} />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('+1415');
    rerender(<PhoneInput {...baseProps} initialValue="+1415" maxLength={21} />);
    expect(input).toHaveValue('+1 415');
  });

  it('allows deletion when an existing number exceeds a lowered limit', async () => {
    const session = user.setup();
    const { rerender } = render(<PhoneInput {...baseProps} initialValue="+14155552671" />);
    rerender(<PhoneInput {...baseProps} initialValue="+14155552671" maxLength={5} />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.keyboard('{Backspace}');
    expect(input).toHaveValue('+1 415 555 267');
    await session.keyboard('{Backspace>15/}');
    expect(input).toHaveValue('');
  });

  it.each(['disabled', 'readOnly'])('stays closed after toggling %s', async (prop) => {
    const { rerender } = render(<PhoneInput {...baseProps} />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('list')).toBeInTheDocument();
    rerender(<PhoneInput {...baseProps} {...{ [prop]: true }} />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    rerender(<PhoneInput {...baseProps} />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveFocus();
  });
});

describe('pasting, replacing and reformatting numbers', () => {
  it.each(['+49 176 12345678', '0049 176 12345678'])('replaces a prefilled calling code with %s', async (number) => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} defaultCountry="DE" />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.paste(number);
    expect(input).toHaveValue('+49 176 12345678');
  });

  it('fits a formatted paste before the browser can truncate digits', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} maxLength={12} defaultCountry="DE" />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.paste('+1 415 555 2671');
    expect(input).toHaveValue('+14155552671');
  });

  it('rejects a paste that cannot fit without losing digits', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} maxLength={10} defaultCountry="DE" />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.paste('+1 415 555 2671');
    expect(input).toHaveValue('+49');
  });

  it('keeps the unselected suffix and caret when pasting into a formatted number', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} initialValue="+14155552671" maxLength={12} />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    await session.click(input);
    input.setSelectionRange(2, 5);
    await session.paste('(416)');
    expect(input).toHaveValue('+14165552671');
    expect(input.selectionStart).toBe(5);
  });

  it('respects a consumer cancelling paste', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} defaultCountry="DE" onPaste={(event) => event.preventDefault()} />);
    const input = screen.getByRole('textbox');
    await session.click(input);
    await session.paste('+14155552671');
    expect(input).toHaveValue('+49');
  });

  it('preserves edits when switching formats in either direction', () => {
    const { rerender } = render(<PhoneInput {...baseProps} defaultCountry="US" />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '+442079460018' } });
    rerender(<PhoneInput {...baseProps} defaultCountry="US" format="NATIONAL" />);
    expect(input).toHaveValue('020 7946 0018');
    fireEvent.change(input, { target: { value: '020 7946 0019' } });
    rerender(<PhoneInput {...baseProps} defaultCountry="US" />);
    expect(input).toHaveValue('+44 20 7946 0019');
  });

  it.each(['type', 'paste'])(
    'uses the default country when replacing the entire foreign number by %s',
    async (method) => {
      const session = user.setup();
      const onChange = vi.fn();
      render(<PhoneInput format="NATIONAL" defaultCountry="US" withCountryMeta onChange={onChange} />);
      const input = screen.getByRole<HTMLInputElement>('textbox');
      fireEvent.change(input, { target: { value: '+442079460018' } });
      await session.click(input);
      input.select();
      if (method === 'type') {
        await session.keyboard('4155552671');
      } else {
        await session.paste('4155552671');
      }
      expect(onChange).toHaveBeenLastCalledWith({
        phoneNumber: '(415) 555-2671',
        country: expect.objectContaining({ iso2: 'US' }),
      });
    },
  );

  it('detects Canadian area codes when typing locally with a US default', async () => {
    const session = user.setup();
    const onChange = vi.fn();
    render(<PhoneInput format="NATIONAL" defaultCountry="US" withCountryMeta onChange={onChange} />);
    await session.type(screen.getByRole('textbox'), '4165550123');
    expect(onChange).toHaveBeenLastCalledWith({
      phoneNumber: '(416) 555-0123',
      country: expect.objectContaining({ iso2: 'CA' }),
    });
  });

  it('keeps the international prefix when only the plus sign is deleted', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} initialValue="+14155552671" />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    await session.click(input);
    input.setSelectionRange(0, 1);
    await session.keyboard('{Backspace}');
    expect(input).toHaveValue('+1 415 555 2671');
    await session.clear(input);
    expect(input).toHaveValue('');
  });
});

describe('length limits and country context', () => {
  it('restores a partial local number without interpreting its area code as a calling code', () => {
    const onChange = vi.fn();
    render(
      <PhoneInput
        initialValue={{ phoneNumber: '(415)', country: { iso2: 'US', name: 'United States' } }}
        withCountryMeta
        onChange={onChange}
      />,
    );
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      phoneNumber: '+1 415',
      country: expect.objectContaining({ iso2: 'US' }),
    });
  });

  it('rejects a shorter oversized paste over a saved number but still allows deletion', async () => {
    const session = user.setup();
    render(<PhoneInput {...baseProps} initialValue="+14155552671" maxLength={5} />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    await session.click(input);
    input.select();
    await session.paste('+442079460018');
    expect(input).toHaveValue('+1 415 555 2671');
    input.setSelectionRange(15, 15);
    await session.keyboard('{Backspace}');
    expect(input).toHaveValue('+1 415 555 267');
  });

  it.each(['desktop', 'iPhone'])('offers only prefixes that fit the limit on %s', async (device) => {
    const agent = vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(device);
    try {
      render(<PhoneInput {...baseProps} preferredCountries={['ZW', 'DE']} maxLength={3} />);
      expect(screen.getByRole('textbox')).toHaveValue('+49');
      if (device === 'desktop') {
        await user.click(screen.getByRole('button'));
      }
      expect(screen.queryByText(/Zimbabwe/)).not.toBeInTheDocument();
      expect(screen.getByText(/Germany/)).toBeInTheDocument();
    } finally {
      agent.mockRestore();
    }
  });

  it('hides the selected prefix in national mode and keeps the selected country for new digits', async () => {
    const session = user.setup();
    const { rerender } = render(<PhoneInput {...baseProps} defaultCountry="US" />);
    await session.click(screen.getByRole('button'));
    await session.keyboard('{End}{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('+263');
    rerender(<PhoneInput {...baseProps} defaultCountry="US" format="NATIONAL" />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('');
    await session.type(input, '0712345678');
    expect(input).toHaveValue('071 234 5678');
    rerender(<PhoneInput {...baseProps} defaultCountry="US" />);
    expect(input).toHaveValue('+263 71 234 5678');
  });

  it('keeps untouched defaults responsive after ignored whitespace', async () => {
    const session = user.setup();
    const { rerender } = render(<PhoneInput {...baseProps} defaultCountry="DE" />);
    await session.type(screen.getByRole('textbox'), '   ');
    rerender(<PhoneInput {...baseProps} defaultCountry="GB" />);
    expect(screen.getByRole('textbox')).toHaveValue('+44');
  });
});
