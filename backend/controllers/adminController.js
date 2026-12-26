const db = require('../config/db');

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const getAllOrders = async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT o.*, u.full_name, u.email
             FROM orders o
             JOIN users u ON o.user_id = u.id
             ORDER BY o.created_at DESC`
        );
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!STATUSES.includes(status)) {
            return res.status(400).json({ message: 'Unknown order status' });
        }
        await db.query(
            'UPDATE orders SET status = ? WHERE id = ?',
            [status, req.params.id]
        );
        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const addProduct = async (req, res) => {
    try {
        const { category_id, name, description, price, 
                stock_quantity, sizes, colors } = req.body;

        if (!name || !(price > 0) || !(stock_quantity >= 0)) {
            return res.status(400).json({ message: 'A product needs a name, a price above 0 and a stock level.' });
        }

        await db.query(
            `INSERT INTO products 
             (category_id, name, description, price, stock_quantity, 
              sizes, colors) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [category_id, name, description, price, 
             stock_quantity, sizes, colors]
        );

        res.status(201).json({ message: 'Product added successfully' });

    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        await db.query(
            'DELETE FROM products WHERE id = ?', 
            [req.params.id]
        );
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ message: 'Customers have ordered this product, so it cannot be deleted.' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const [[{ totalOrders }]] = await db.query(
            'SELECT COUNT(*) as totalOrders FROM orders'
        );
        const [[{ totalRevenue }]] = await db.query(
            'SELECT SUM(total_amount) as totalRevenue FROM orders WHERE status <> "cancelled"'
        );
        const [[{ totalProducts }]] = await db.query(
            'SELECT COUNT(*) as totalProducts FROM products'
        );
        const [[{ totalUsers }]] = await db.query(
            'SELECT COUNT(*) as totalUsers FROM users WHERE role = "customer"'
        );

        res.json({
            totalOrders,
            totalRevenue: totalRevenue || 0,
            totalProducts,
            totalUsers
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { 
    getAllOrders, updateOrderStatus, addProduct, 
    deleteProduct, getDashboardStats 
};