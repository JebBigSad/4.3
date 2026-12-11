const orders = [
  {
    id: '1',
    number: 'INV-2026-001',
    date: '2026-11-28',
    customer: { name: 'Иванов Иван Иванович', email: 'ivanov@example.com' },
    status: 'paid',
    items: [
      { title: 'Монитор Dell UltraSharp U2723QE 27" 4K IPS', qty: 2, price: 58990 },
      { title: 'Клавиатура Logitech MX Keys S Wireless', qty: 2, price: 12490 },
      { title: 'Мышь Logitech MX Master 3S', qty: 2, price: 9990 }
    ]
  },
  {
    id: '2',
    number: 'INV-2026-002',
    date: '2026-12-02',
    customer: { name: 'ООО «Северный Ветер» (Петров Пётр Петрович)', email: 'p.petrov@sevveter.ru' },
    status: 'new',
    items: [
      { title: 'Ноутбук Lenovo ThinkPad E16 Gen 5, Intel Core i7-1355U, 16 ГБ DDR5, SSD 512 ГБ, экран 16" WUXGA', qty: 1, price: 134900 },
      { title: 'Монитор бизнес-класса Dell UltraSharp U2723QE 27" 4K IPS Black с хабом USB-C и зарядкой 90 Вт', qty: 3, price: 58990 },
      { title: 'Клавиатура механическая Keychron K8 Pro, Bluetooth 5.0, подсветка RGB, алюминиевый корпус', qty: 3, price: 13450 },
      { title: 'Мышь беспроводная Logitech MX Master 3S, датчик 8000 DPI, тихие клики', qty: 3, price: 9990 },
      { title: 'Документ-камера IPEVO V4K Pro для видеоконференций и онлайн-обучения, микрофон с шумоподавлением', qty: 1, price: 16900 },
      { title: 'Веб-камера Logitech Brio Ultra 4K Pro с инфракрасной разблокировкой Windows Hello', qty: 2, price: 18990 },
      { title: 'Гарнитура Jabra Evolve2 65 UC Stereo, Bluetooth, микрофон с шумоподавлением', qty: 2, price: 22400 },
      { title: 'Док-станция Dell WD19TBS Thunderbolt 180 Вт с портами USB-C, DisplayPort, HDMI и Ethernet', qty: 1, price: 34500 },
      { title: 'SSD внешний Samsung T7 Shield 2 ТБ USB 3.2 Gen 2, скорость чтения до 1050 МБ/с', qty: 4, price: 16790 },
      { title: 'Накопитель SSD Samsung 990 PRO 2 ТБ M.2 NVMe PCIe 4.0 для апгрейда рабочих станций', qty: 2, price: 19990 },
      { title: 'Оперативная память Kingston Fury Impact 32 ГБ (2 x 16 ГБ) DDR4-3200 CL20 SO-DIMM', qty: 2, price: 11700 },
      { title: 'Кронштейн газлифт Ergotron LX для двух мониторов с креплением к столу и поворотом 360 градусов', qty: 2, price: 24800 },
      { title: 'Стол с электрической рамой FlexiSpot E7 Pro, регулируемый по высоте, нагрузка до 125 кг', qty: 1, price: 42900 },
      { title: 'Кресло офисное Ergohuman Plus Elite с сетчатой спинкой и поддержкой поясничного отдела', qty: 1, price: 56900 },
      { title: 'Микрофон конденсаторный Shure MV7 USB/XLR для подкастов и стримов', qty: 1, price: 26990 },
      { title: 'Звуковая панель Jabra Speak 750 UC для переговорных комнат, Bluetooth и USB', qty: 1, price: 24500 },
      { title: 'Маршрутизатор Keenetic Giga KN-1011, Wi-Fi 5, поддержка Mesh-сети, USB 3.0', qty: 1, price: 12490 },
      { title: 'Коммутатор управляемый TP-Link TL-SG3428, 24 порта Gigabit, 4 SFP, функции L2+', qty: 1, price: 18900 },
      { title: 'ИБП APC Smart-UPS SMT750IC с LCD-дисплеем, 750 ВА / 500 Вт, чистый синус', qty: 1, price: 38900 },
      { title: 'Кабель HDMI 2.1 Ultra High Speed, 3 м, сертифицированный, поддержка 8K@60 Гц и eARC', qty: 6, price: 1490 },
      { title: 'Кабель USB-C to USB-C 100 Вт, 2 м, силиконовая оплётка, DisplayPort Alt Mode', qty: 8, price: 890 },
      { title: 'Разветвитель UGREEN HDMI 1x4, распределение сигнала 4K на четыре экрана', qty: 1, price: 4990 },
      { title: 'Сетевой фильтр APC SurgeArrest Essential PM6U-RS, 6 розеток, 2 порта USB-A', qty: 4, price: 2190 },
      { title: 'Тонкий клиент HP t640, AMD Ryzen Embedded R1500, 8 ГБ RAM, 128 ГБ SSD', qty: 1, price: 31500 },
      { title: 'Принтер этикеток Zebra ZD421, термопечать, Bluetooth, USB, Ethernet, до 118 мм', qty: 1, price: 42900 },
      { title: 'Сканер штрихкодов Honeywell Voyager 1250g, 1D, USB-подключение', qty: 2, price: 9900 },
      { title: 'Термопринтер чеков EPSON TM-T88VII, USB + Ethernet, скорость 350 мм/с, автоотрезчик', qty: 1, price: 37800 },
      { title: 'Бумага термочувствительная для чеков 80x80 мм, рулон 80 м, комплект из 20 рулонов', qty: 10, price: 350 }
    ]
  },
  {
    id: '3',
    number: 'INV-2026-003',
    date: '2026-12-05',
    customer: { name: 'Сидорова Анна Сергеевна', email: 'a.sidorova@example.org' },
    status: 'cancelled',
    items: [
      { title: 'Веб-камера Logitech Brio 4K', qty: 1, price: 15990 },
      { title: 'Кронштейн для монитора Ergotron LX', qty: 1, price: 21500 }
    ]
  }
];

module.exports = { orders };
