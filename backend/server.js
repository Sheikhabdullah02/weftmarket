const path = require('path');
const express = require('express');
require('dotenv').config({ quiet: true });

if (!process.env.JWT_SECRET) {
    throw new Error('Set JWT_SECRET in backend/.env before starting the server.');
}

const app = express();
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Everything else is the built React site. Unknown addresses get its first page, which picks the right view.
const site = path.join(__dirname, '../frontend/build');
app.use(express.static(site));
app.get(/^\/(?!api\/)/, (req, res) => res.sendFile('index.html', { root: site }));

if (require.main === module) {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Open http://localhost:${port}`));
}

module.exports = app;
