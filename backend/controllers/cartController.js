const db = require('../config/db');
const totals = require('../config/totals');

const isQuantity = (n) => Number.isInteger(n) && n > 0 && n <= 999;

const getCart = async (req, res) => {
    try {
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity
             FROM cart c
             JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ?`,
            [req.user.id]
        );

        res.json({ items: cartItems, ...totals(cartItems) });

    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const addToCart = async (req, res) => {
    try {
        const { product_id, quantity, size = '', color = '' } = req.body;
        const user_id = req.user.id;

        if (!isQuantity(quantity)) {
            return res.status(400).json({ message: 'Quantity must be a whole number of 1 or more.' });
        }

        const [existing] = await db.query(
            `SELECT * FROM cart 
             WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?`,
            [user_id, product_id, size, color]
        );

        if (existing.length > 0) {
            await db.query(
                'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
                [quantity, existing[0].id]
            );
        } else {
            await db.query(
                `INSERT INTO cart (user_id, product_id, quantity, size, color) 
                 VALUES (?, ?, ?, ?, ?)`,
                [user_id, product_id, quantity, size, color]
            );
        }

        res.json({ message: 'Item added to cart successfully' });

    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(404).json({ message: 'Product not found' });
        }
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;
        const { id } = req.params;

        if (quantity <= 0) {
            await db.query(
                'DELETE FROM cart WHERE id = ? AND user_id = ?', 
                [id, req.user.id]
            );
            return res.json({ message: 'Item removed from cart' });
        }

        if (!isQuantity(quantity)) {
            return res.status(400).json({ message: 'Quantity must be a whole number of 1 or more.' });
        }

        await db.query(
            'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
            [quantity, id, req.user.id]
        );

        res.json({ message: 'Cart updated successfully' });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const removeFromCart = async (req, res) => {
    try {
        await db.query(
            'DELETE FROM cart WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Item removed from cart' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const clearCart = async (req, res) => {
    try {
        await db.query(
            'DELETE FROM cart WHERE user_id = ?', 
            [req.user.id]
        );
        res.json({ message: 'Cart cleared successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };