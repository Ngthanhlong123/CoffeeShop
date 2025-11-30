export const formatMoney = (value, currency = 'VND', locale = 'vi-VN') => {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (Number.isNaN(n)) return '—';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n);
};
