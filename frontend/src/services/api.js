import axios from 'axios';

const api = axios.create({
    baseURL: '/api'
});

// Automatically add token to every request if user is logged in
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// A login lasts seven days. When it runs out, sign the person out instead of showing empty pages.
api.interceptors.response.use(null, (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.assign('/login');
    }
    throw error;
});

// AUTH
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile')
};

// PRODUCTS
export const productsAPI = {
    getAll: (params) => api.get('/products', { params }),
    getById: (id) => api.get(`/products/${id}`),
    getCategories: () => api.get('/products/categories')
};

// CART
export const cartAPI = {
    getCart: () => api.get('/cart'),
    addToCart: (data) => api.post('/cart/add', data),
    updateItem: (id, data) => api.put(`/cart/update/${id}`, data),
    removeItem: (id) => api.delete(`/cart/remove/${id}`),
    clearCart: () => api.delete('/cart/clear')
};

// ORDERS
export const ordersAPI = {
    createOrder: (data) => api.post('/orders/create', data),
    getMyOrders: () => api.get('/orders/my-orders'),
    getOrderById: (id) => api.get(`/orders/${id}`)
};

// ADMIN
export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    getOrders: () => api.get('/admin/orders'),
    updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}/status`, data),
    addProduct: (data) => api.post('/admin/products', data),
    deleteProduct: (id) => api.delete(`/admin/products/${id}`)
};

export default api;