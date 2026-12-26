import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        category_id: '', name: '', description: '',
        price: '', stock_quantity: '', sizes: '', colors: ''
    });

    const loadData = async () => {
        try {
            const [p, c] = await Promise.all([
                productsAPI.getAll(), productsAPI.getCategories()
            ]);
            setProducts(p.data);
            setCategories(c.data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await adminAPI.addProduct(form);
            toast.success('Product added');
            setShowForm(false);
            setForm({
                category_id: '', name: '', description: '',
                price: '', stock_quantity: '', sizes: '', colors: ''
            });
            loadData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add product.');
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
        try {
            await adminAPI.deleteProduct(id);
            toast.success('Product deleted');
            loadData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete product.');
        }
    };

    return (
        <div className="admin-container">
            <div className="admin-sidebar">
                <h2>Admin Panel</h2>
                <Link to="/admin">Dashboard</Link>
                <Link to="/admin/products">Products</Link>
                <Link to="/">View Site</Link>
            </div>

            <div className="admin-content">
                <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', marginBottom: '25px'
                }}>
                    <h1 style={{ fontSize: '24px', letterSpacing: '2px' }}>
                        Manage Products ({products.length})
                    </h1>
                    <button
                        className="btn-primary"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? 'Cancel' : 'Add Product'}
                    </button>
                </div>

                {showForm && (
                    <div style={{
                        background: '#fff', padding: '28px', marginBottom: '25px',
                        borderRadius: '6px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
                    }}>
                        <h3 style={{ marginBottom: '20px', letterSpacing: '1px' }}>
                            Add New Product
                        </h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '18px'
                            }}>
                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={form.category_id} required
                                        onChange={e => setForm({ ...form, category_id: e.target.value })}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Product Name</label>
                                    <input
                                        value={form.name} required placeholder="e.g. Classic Hoodie"
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Price (£)</label>
                                    <input
                                        type="number" step="0.01" value={form.price}
                                        required placeholder="29.99"
                                        onChange={e => setForm({ ...form, price: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Stock Quantity</label>
                                    <input
                                        type="number" value={form.stock_quantity}
                                        required placeholder="100"
                                        onChange={e => setForm({ ...form, stock_quantity: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Sizes (comma separated)</label>
                                    <input
                                        value={form.sizes} placeholder="XS,S,M,L,XL"
                                        onChange={e => setForm({ ...form, sizes: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Colours (comma separated)</label>
                                    <input
                                        value={form.colors} placeholder="Black,White,Grey"
                                        onChange={e => setForm({ ...form, colors: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={form.description} placeholder="Product description..."
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    style={{
                                        width: '100%', padding: '11px 14px',
                                        border: '1px solid #ddd', height: '90px',
                                        fontFamily: 'inherit', fontSize: '14px',
                                        resize: 'vertical', outline: 'none'
                                    }}
                                />
                            </div>
                            <button type="submit" className="btn-primary">
                                Add Product
                            </button>
                        </form>
                    </div>
                )}

                <div style={{
                    background: '#fff', borderRadius: '6px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)', overflow: 'hidden'
                }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#000', color: '#fff' }}>
                                {['Product Name', 'Category', 'Price', 'Stock', 'Action'].map(h => (
                                    <th key={h} style={{
                                        padding: '14px 15px', textAlign: 'left',
                                        fontSize: '11px', letterSpacing: '1px',
                                        textTransform: 'uppercase'
                                    }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                                    <td style={{ padding: '14px 15px', fontWeight: '600', fontSize: '14px' }}>
                                        {p.name}
                                    </td>
                                    <td style={{ padding: '14px 15px', color: '#888', fontSize: '13px' }}>
                                        {p.category_name}
                                    </td>
                                    <td style={{
                                        padding: '14px 15px', fontWeight: '700',
                                        color: '#d4a017', fontSize: '15px'
                                    }}>
                                        £{parseFloat(p.price).toFixed(2)}
                                    </td>
                                    <td style={{
                                        padding: '14px 15px', fontWeight: '600',
                                        color: p.stock_quantity < 10 ? '#e74c3c' : '#27ae60'
                                    }}>
                                        {p.stock_quantity}
                                        {p.stock_quantity < 10 && (
                                            <span style={{ fontSize: '11px', marginLeft: '5px' }}>
                                                Low Stock
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '14px 15px' }}>
                                        <button
                                            onClick={() => handleDelete(p.id, p.name)}
                                            style={{
                                                background: '#e74c3c', color: '#fff',
                                                border: 'none', padding: '7px 14px',
                                                cursor: 'pointer', borderRadius: '3px',
                                                fontSize: '12px', fontFamily: 'inherit'
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminProducts;
