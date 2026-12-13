import { fireEvent, render, screen } from '@testing-library/react';
import user from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vite-plus/test';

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
