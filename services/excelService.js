const ExcelJS = require('exceljs');

const MONEY_FMT = '#,##0.00 "\u20BD"';
const STATUS_LABELS = { new: 'Новый', paid: 'Оплачен', cancelled: 'Отменён' };
const BORDER = {
  top: { style: 'thin', color: { argb: 'FFB0B0B0' } },
  left: { style: 'thin', color: { argb: 'FFB0B0B0' } },
  bottom: { style: 'thin', color: { argb: 'FFB0B0B0' } },
  right: { style: 'thin', color: { argb: 'FFB0B0B0' } }
};

function formatDate(iso) {
  const [y, m, d] = String(iso).split('-');
  return `${d}.${m}.${y}`;
}

function autoFitColumns(sheet, maxWidth = 50) {
  sheet.columns.forEach((col) => {
    let maxLen = (col.header || '').length + 2;
    col.eachCell({ includeEmpty: false }, (cell) => {
      let text;
      if (cell.value && typeof cell.value === 'object' && 'formula' in cell.value) {
        text = String(cell.value.result ?? '');
      } else {
        text = String(cell.value ?? '');
      }
      if (/0.00/.test(cell.numFmt || '')) text += ' 0.00'; 
      maxLen = Math.max(maxLen, text.length + 2);
    });
    col.width = Math.min(maxLen, maxWidth);
  });
}

function styleHeader(sheet) {
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 22;
}

function applyBorders(sheet, lastRow, lastCol) {
  for (let r = 1; r <= lastRow; r++) {
    for (let c = 1; c <= lastCol; c++) {
      sheet.getCell(r, c).border = BORDER;
    }
  }
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RPM Docs Service';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Сводка по заказам', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });
  summary.columns = [
    { header: 'Номер заказа', key: 'number', width: 16 },
    { header: 'Дата', key: 'date', width: 12 },
    { header: 'Клиент', key: 'customer', width: 32 },
    { header: 'Статус', key: 'status', width: 12 },
    { header: 'Позиций', key: 'itemsCount', width: 10 },
    { header: 'Итоговая сумма', key: 'total', width: 18 }
  ];
  styleHeader(summary);
  summary.autoFilter = 'A1:F1';

  orders.forEach((order) => {
    const total = order.items.reduce((sum, it) => sum + it.qty * it.price, 0);
    summary.addRow({
      number: order.number,
      date: formatDate(order.date),
      customer: order.customer.name,
      status: STATUS_LABELS[order.status] || order.status,
      itemsCount: order.items.length,
      total: Number(total)
    });
  });

  summary.getColumn('total').numFmt = MONEY_FMT;

  const lastSummaryRow = summary.rowCount;
  const totalRow = summary.addRow({
    number: 'Итого',
    itemsCount: { formula: `COUNTA(A2:A${lastSummaryRow})` },
    total: { formula: `SUM(F2:F${lastSummaryRow})` }
  });
  totalRow.font = { bold: true };
  totalRow.getCell(6).numFmt = MONEY_FMT;

  applyBorders(summary, lastSummaryRow + 1, 6);
  autoFitColumns(summary);

  const details = workbook.addWorksheet('Детализация позиций', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });
  details.columns = [
    { header: 'Номер заказа', key: 'number', width: 16 },
    { header: 'Наименование', key: 'title', width: 40 },
    { header: 'Кол-во', key: 'qty', width: 10 },
    { header: 'Цена', key: 'price', width: 14 },
    { header: 'Сумма', key: 'total', width: 16 }
  ];
  styleHeader(details);
  details.autoFilter = 'A1:E1';

  let rowIndex = 1;
  orders.forEach((order) => {
    order.items.forEach((item) => {
      rowIndex += 1;
      details.addRow({
        number: order.number,
        title: item.title,
        qty: Number(item.qty),
        price: Number(item.price),
        total: { formula: `C${rowIndex}*D${rowIndex}` }
      });
    });
  });

  details.getColumn('price').numFmt = MONEY_FMT;
  details.getColumn('total').numFmt = MONEY_FMT;

  const lastDetailRow = rowIndex;
  const detailTotalRow = details.addRow({
    number: 'Итого',
    total: { formula: `SUM(E2:E${lastDetailRow})` }
  });
  detailTotalRow.font = { bold: true };
  detailTotalRow.getCell(5).numFmt = MONEY_FMT;

  applyBorders(details, lastDetailRow + 1, 5);
  autoFitColumns(details);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="orders-report.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel };
