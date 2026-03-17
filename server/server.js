const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes

// Test route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Create Order
app.post('/api/orders', (req, res) => {
    const orderData = req.body;

    console.log('Order Received:', orderData);

    res.status(201).json({
        message: 'Order created successfully',
        data: orderData
    });
});

// Get Orders (dummy for now)
app.get('/api/orders', (req, res) => {
    res.json([
        {id: 1, product: 'Laptop', quantity: 2},
        {id: 2, product: 'Phone', quantity: 1}
    ]);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});