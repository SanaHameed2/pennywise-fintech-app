import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import i18n from '../../lib/i18n';
import { SpokenMoney, SpokenIban, UserText } from '../Spoken';

afterEach(async () => { await act(async () => { await i18n.changeLanguage('en'); }); });

describe('SpokenMoney', () => {
  it('hides "Rs. 2,000.00" from assistive tech and speaks a plain sentence instead', () => {
    const { container } = render(<SpokenMoney value={2000} />);
    const visual = container.querySelector('[aria-hidden="true"]')!;
    expect(visual).toHaveTextContent('Rs. 2,000.00');
    expect(container.querySelector('.sr-only')).toHaveTextContent('2,000 rupees');
  });

  it('speaks Urdu in an Urdu page (no Latin abbreviation for an Urdu voice to trip over)', async () => {
    await act(async () => { await i18n.changeLanguage('ur'); });
    const { container } = render(<SpokenMoney value={1500.5} />);
    expect(container.querySelector('.sr-only')).toHaveTextContent('1,500.50 روپے');
    expect(container.querySelector('.sr-only')!.textContent).not.toMatch(/Rs/);
  });

  it('the visual amount keeps its own left-to-right order and English tag', () => {
    const { container } = render(<SpokenMoney value={2000} />);
    const bdi = container.querySelector('bdi')!;
    expect(bdi).toHaveAttribute('dir', 'ltr');
    expect(bdi).toHaveAttribute('lang', 'en');
  });
});

describe('SpokenIban', () => {
  it('shows the masked IBAN but speaks only the last four digits', () => {
    const { container } = render(<SpokenIban iban="PK36SCBL0000001123456702" />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('PK36' + '•'.repeat(16) + '6702');
    expect(container.querySelector('.sr-only')).toHaveTextContent('ending in 6702');
    expect(screen.queryByText(/bullet/i)).toBeNull();
  });
});

describe('UserText', () => {
  it('tags Latin names as English and Urdu names as Urdu, whatever the page language', async () => {
    await act(async () => { await i18n.changeLanguage('ur'); });
    render(<><UserText text="SANA" /><UserText text="عائشہ خان" /></>);
    expect(screen.getByText('SANA')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('عائشہ خان')).toHaveAttribute('lang', 'ur');
  });
  it('lets the direction follow the content', () => {
    render(<UserText text="SANA" />);
    expect(screen.getByText('SANA')).toHaveAttribute('dir', 'auto');
  });
});
