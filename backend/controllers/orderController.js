const db = require('../config/db');
const totals = require('../config/totals');

const createOrder = async (req, res) => {
    const address = String(req.body.shipping_address || '').trim();
    if (!address) {
        return res.status(400).json({ message: 'Please give a delivery address.' });
    }

    const user_id = req.user.id;
    const connection = await db.getConnection();

    // One transaction: either the whole order is saved, or none of it is.
    try {
        await connection.beginTransaction();

        // FOR UPDATE locks these rows, so two orders cannot take the same last item.
        const [cartItems] = await connection.query(
            `SELECT c.*, p.price, p.name, p.stock_quantity
             FROM cart c
             JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ?
             ORDER BY p.id
             FOR UPDATE`,
            [user_id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Your cart is empty' });
        }

        const { total } = totals(cartItems);
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_amount, shipping_address) VALUES (?, ?, ?)',
            [user_id, total, address]
        );
        const orderId = orderResult.insertId;

        for (const item of cartItems) {
            const [stock] = await connection.query(
                `UPDATE products SET stock_quantity = stock_quantity - ?
                 WHERE id = ? AND stock_quantity >= ?`,
                [item.quantity, item.product_id, item.quantity]
            );
            if (stock.affectedRows === 0) {
                await connection.rollback();
                return res.status(409).json({ message: `Not enough stock for ${item.name}. Only ${item.stock_quantity} left.` });
            }

            await connection.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price, size, color)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.price, item.size, item.color]
            );
        }

        await connection.query('DELETE FROM cart WHERE user_id = ?', [user_id]);
        await connection.commit();

        res.status(201).json({ message: 'Order placed successfully!', orderId, total });
    } catch (error) {
        await connection.rollback();
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};

const getUserOrders = async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT o.*, COUNT(oi.id) as item_count
             FROM orders o
             LEFT JOIN order_items oi ON o.id = oi.order_id
             WHERE o.user_id = ?
             GROUP BY o.id
             ORDER BY o.created_at DESC`,
            [req.user.id]
        );

        res.json(orders);

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getOrderById = async (req, res) => {
    try {
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const [orderItems] = await db.query(
            `SELECT oi.*, p.name, p.image_url
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({ order: orders[0], items: orderItems });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createOrder, getUserOrders, getOrderById };