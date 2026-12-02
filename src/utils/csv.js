import { formatDateIST, formatTimeIST } from './format';

function escapeCell(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function ordersToCsv(orders = []) {
  const headers = [
    'Token',
    'Date (IST)',
    'Time (IST)',
    'Customer',
    'Phone',
    'Order type',
    'Source',
    'Status',
    'Payment mode',
    'Payment status',
    'Items',
    'Subtotal',
    'Tax',
    'Discount',
    'Tip',
    'Total',
    'Table / note',
  ];
  const rows = [...orders]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((order) => {
      const items = (order.items || [])
        .map((item) => `${item.qty}x ${item.name} @ ${item.price}`)
        .join('; ');
      return [
        order.token,
        formatDateIST(order.createdAt),
        formatTimeIST(order.createdAt),
        order.customerName,
        order.phone,
        order.orderType,
        order.source,
        order.status,
        order.paymentMode,
        order.paymentStatus,
        items,
        order.subtotal,
        order.tax,
        order.discount || 0,
        order.tip || 0,
        order.total,
        order.tableNote,
      ]
        .map(escapeCell)
        .join(',');
    });
  return [headers.map(escapeCell).join(','), ...rows].join('\r\n');
}

export function downloadCsv(filename, csvContent) {
  // A BOM makes Excel retain the ₹ symbol and UTF-8 names.
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportOrdersCsv(orders) {
  const day = new Date().toISOString().slice(0, 10);
  downloadCsv(`kashi-orders-${day}.csv`, ordersToCsv(orders));
}
