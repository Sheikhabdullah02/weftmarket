const express = require('express');
const router = express.Router();
const isAdmin = require('../middleware/adminAuth');
const {
    getAllOrders, updateOrderStatus, addProduct,
    deleteProduct, getDashboardStats
} = require('../controllers/adminController');

router.use(isAdmin);
router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/products', addProduct);
router.delete('/products/:id', deleteProduct);

module.exports = router;
