const express = require('express');
const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/orders', require('./src/routes/orders'));
app.use('/api/inventory', require('./src/routes/inventory'));
app.use('/api/chat', require('./src/routes/chat'));
app.use('/api/rfq', require('./src/routes/rfq'));
app.use('/api/dashboard', require('./src/routes/dashboard'));
app.use('/api/whatsapp', require('./src/routes/whatsapp'));
app.use('/api/payment-delay', require('./src/routes/payment-delay'));

module.exports = app;