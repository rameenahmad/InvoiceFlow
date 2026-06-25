require('dotenv').config();
const express = require('express');
const cors = require('cors');
const clientRoutes = require('./src/routes/clients');
const invoiceRoutes = require('./src/routes/invoices');
const dashboardRoutes = require('./src/routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Mount API Routes
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Server Test Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'InvoiceFlow backend is up and running!' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running smoothly on port ${PORT}`);
});