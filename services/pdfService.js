const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');

const FONT_REGULAR = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const FONT_BOLD = path.join(__dirname, '..', 'fonts', 'bold.ttf');

const MARGIN = 40;
const FOOTER_HEIGHT = 30;

const STATUS_LABELS = { new: 'Новый', paid: 'Оплачен', cancelled: 'Отменён' };

const COLS = [
  { key: 'num',   title: '№',            width: 30,  align: 'right' },
  { key: 'title', title: 'Наименование', width: 240, align: 'left'  },
  { key: 'qty',   title: 'Кол-во',       width: 50,  align: 'right' },
  { key: 'price', title: 'Цена',         width: 95,  align: 'right' },
  { key: 'total', title: 'Сумма',        width: 100, align: 'right' }
];
const TABLE_WIDTH = COLS.reduce((sum, c) => sum + c.width, 0);

function formatMoney(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' \u20BD';
}

function formatDate(iso) {
  const [y, m, d] = String(iso).split('-');
  return `${d}.${m}.${y}`;
}

function drawTableHeader(doc, y) {
  const headerHeight = 24;
  doc.rect(MARGIN, y, TABLE_WIDTH, headerHeight).fill('#1f1f1f');

  let x = MARGIN;
  doc.font('Bold').fontSize(10).fillColor('#ffffff');
  for (const col of COLS) {
    doc.text(col.title, x, y + 7, { width: col.width, align: col.align, lineBreak: false });
    x += col.width;
  }
  return y + headerHeight;
}

function drawRow(doc, y, cells, odd) {
  doc.font('Regular').fontSize(10);
  const textHeight = doc.heightOfString(cells.title, { width: COLS[1].width - 8 });
  const rowHeight = Math.max(textHeight + 10, 22);

  if (odd) {
    doc.rect(MARGIN, y, TABLE_WIDTH, rowHeight).fill('#f4f4f4');
  }
  doc.moveTo(MARGIN, y).lineTo(MARGIN + TABLE_WIDTH, y)
    .lineWidth(0.5).strokeColor('#cccccc').stroke();

  let x = MARGIN;
  doc.font('Regular').fontSize(10).fillColor('#111111');
  for (const col of COLS) {
    doc.text(cells[col.key], x, y + 5, {
      width: col.width,
      align: col.align,
      lineBreak: col.key === 'title'
    });
    x += col.width;
  }
  return y + rowHeight;
}

async function streamOrderPdf(order, verifyUrl, res) {

  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 140, margin: 1 });

  const doc = new PDFDocument({
    size: 'A4',
    margin: MARGIN,
    bufferPages: true,
    info: { Title: `Счёт ${order.number}`, Author: 'RPM Docs Service' }
  });
  doc.pipe(res);

  doc.registerFont('Regular', FONT_REGULAR);
  doc.registerFont('Bold', FONT_BOLD);

  const pageWidth = doc.page.width;

  const qrSize = 90;
  const qrX = pageWidth - MARGIN - qrSize;
  doc.image(qrBuffer, qrX, MARGIN, { width: qrSize });
  doc.font('Regular').fontSize(8).fillColor('#666666')
    .text('Проверить заказ', qrX, MARGIN + qrSize + 4, {
      width: qrSize, align: 'center', lineBreak: false
    });

  doc.font('Bold').fontSize(18).fillColor('#111111')
    .text(`Счёт ${order.number}`, MARGIN, MARGIN);
  doc.font('Regular').fontSize(10);
  doc.text(`Дата: ${formatDate(order.date)}`);
  doc.text(`Статус: ${STATUS_LABELS[order.status] || order.status}`);
  doc.moveDown(0.5);
  doc.text(`Клиент: ${order.customer.name}`);
  doc.text(`E-mail: ${order.customer.email}`);

  let y = Math.max(doc.y + 10, MARGIN + qrSize + 24);

  y = drawTableHeader(doc, y);
  const bottomLimit = doc.page.height - doc.page.margins.bottom - FOOTER_HEIGHT;

  order.items.forEach((item, index) => {
    const cells = {
      num: String(index + 1),
      title: item.title,
      qty: String(item.qty),
      price: formatMoney(item.price),
      total: formatMoney(item.qty * item.price)
    };

    doc.font('Regular').fontSize(10);
    const textHeight = doc.heightOfString(cells.title, { width: COLS[1].width - 8 });
    const rowHeight = Math.max(textHeight + 10, 22);

    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      y = drawTableHeader(doc, doc.page.margins.top);
    }

    y = drawRow(doc, y, cells, index % 2 === 1);
  });

  const totalSum = order.items.reduce((sum, it) => sum + it.qty * it.price, 0);
  if (y + 80 > bottomLimit) {
    doc.addPage();
    y = doc.page.margins.top;
  }
  y += 12;
  doc.moveTo(MARGIN, y).lineTo(MARGIN + TABLE_WIDTH, y)
    .lineWidth(1).strokeColor('#1f1f1f').stroke();
  y += 12;
  doc.font('Regular').fontSize(11).fillColor('#111111')
    .text(`Всего позиций: ${order.items.length}`, MARGIN, y, { lineBreak: false });
  y += 20;
  doc.font('Bold').fontSize(16).fillColor('#111111')
    .text(`Итого по счёту: ${formatMoney(totalSum)}`, MARGIN, y, { lineBreak: false });

  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    doc.font('Regular').fontSize(9).fillColor('#666666').text(
      `Страница ${i + 1} из ${count}`,
      MARGIN,
      doc.page.height - MARGIN - 18,
      { align: 'center', width: doc.page.width - MARGIN * 2, lineBreak: false }
    );
  }

  doc.end();
}

module.exports = { streamOrderPdf };
