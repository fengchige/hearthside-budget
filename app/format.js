// Small formatting helpers, one job: turn numbers and dates into readable text.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const money = (n) => usd.format(n);

export const moneyWhole = (n) => usdWhole.format(n);

// Signed money for a transaction row: -$48.60 for spending, +$3,425.00 for income.
export const signedMoney = (n) => (n < 0 ? `−${usd.format(-n)}` : `+${usd.format(n)}`);

export const pct = (n) => `${Math.round(n)}%`;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// '2026-11-06' -> 'Nov 6, 2026'
export const prettyDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_SHORT[m - 1]} ${d}, ${y}`;
};

// '2026-11-06' -> 'Fri, Nov 6'
export const shortDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  return `${weekday}, ${MONTH_SHORT[m - 1]} ${d}`;
};

// '2026-11' -> 'November 2026'
export const prettyMonth = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};

export const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
