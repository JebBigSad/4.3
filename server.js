const express = require('express');
const path = require('path');
const { orders } = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/orders', (req, res) => {
  const { status } = req.query;
  if (status) {
    const list = orders.filter((o) => o.status === status);
    if (list.length === 0) {
      return res.status(404).json({ error: `Заказы со статусом "${status}" не найдены` });
    }
    return res.json(list);
  }
  res.json(orders);
});

app.get('/api/orders/export/xlsx', async (req, res, next) => {
  try {
    const { status } = req.query;
    const list = status ? orders.filter((o) => o.status === status) : orders;
    if (list.length === 0) {
      return res.status(404).json({ error: 'Нет заказов для экспорта' });
    }
    await streamOrdersExcel(list, res);
  } catch (err) {
    next(err);
  }
});

app.get('/api/orders/:id/pdf', async (req, res, next) => {
  try {
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const verifyUrl = `http://localhost:${PORT}/api/orders/${order.id}`;
    res.setHeader('Content-Type', 'application/pdf');
    const filename = `order-${order.number}.pdf`; 
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    }
    await streamOrderPdf(order, verifyUrl, res);
  } catch (err) {
    next(err);
  }
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  res.json(order);
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
