export function formatPercent(value) {
  const number = Number(value || 0);
  return `${number.toFixed(2)}%`;
}

export function formatDateTime(value) {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleString();
}

export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}
