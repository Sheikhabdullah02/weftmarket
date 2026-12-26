import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([adminAPI.getDashboard(), adminAPI.getOrders()])
            .then(([statsRes, ordersRes]) => {
                setStats(statsRes.data);
                setOrders(ordersRes.data.slice(0, 8));
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const updateStatus = async (orderId, status) => {
        try {
            await adminAPI.updateOrderStatus(orderId, { status });
            toast.success('Order status updated');
            setOrders(prev => prev.map(o =>
                o.id === orderId ? { ...o, status } : o
            ));
        } catch {
            toast.error('Failed to update status.');
        }
    };

    const statusColors = {
        pending: '#f39c12', processing: '#3498db',
        shipped: '#9b59b6', delivered: '#27ae60', cancelled: '#e74c3c'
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
                <h1 style={{ fontSize: '24px', marginBottom: '25px', letterSpacing: '2px' }}>
                    Dashboard Overview
                </h1>

                <div className="stats-grid">
                    {[
                        ['Total Orders', stats.totalOrders || 0],
                        ['Revenue', `£${parseFloat(stats.totalRevenue || 0).toFixed(0)}`],
                        ['Products', stats.totalProducts || 0],
                        ['Customers', stats.totalUsers || 0]
                    ].map(([label, value]) => (
                        <div key={label} className="stat-card">
                            <h3>{value}</h3>
                            <p>{label}</p>
                        </div>
                    ))}
                </div>

                <div style={{
                    background: '#fff', padding: '25px', borderRadius: '6px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
                }}>
                    <h2 style={{
                        marginBottom: '20px', fontSize: '16px',
                        letterSpacing: '2px', textTransform: 'uppercase'
                    }}>
                        Recent Orders
                    </h2>
                    {loading ? (
                        <p style={{ color: '#888', textAlign: 'center', padding: '30px' }}>
                            Loading...
                        </p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #eee' }}>
                                    {['Order ID', 'Customer', 'Amount', 'Status', 'Update'].map(h => (
                                        <th key={h} style={{
                                            padding: '12px 8px', textAlign: 'left',
                                            fontSize: '11px', letterSpacing: '1px',
                                            color: '#888', textTransform: 'uppercase'
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => (
                                    <tr key={order.id}
                                        style={{ borderBottom: '1px solid #f8f8f8' }}>
                                        <td style={{ padding: '12px 8px', fontWeight: '700' }}>
                                            #{order.id}
                                        </td>
                                        <td style={{ padding: '12px 8px' }}>
                                            <p style={{ fontWeight: '600', fontSize: '13px' }}>
                                                {order.full_name}
                                            </p>
                                            <p style={{ color: '#888', fontSize: '11px' }}>
                                                {order.email}
                                            </p>
                                        </td>
                                        <td style={{
                                            padding: '12px 8px', fontWeight: '700',
                                            color: '#d4a017'
                                        }}>
                                            £{parseFloat(order.total_amount).toFixed(2)}
                                        </td>
                                        <td style={{ padding: '12px 8px' }}>
                                            <span style={{
                                                background: statusColors[order.status],
                                                color: '#fff', padding: '3px 10px',
                                                borderRadius: '15px', fontSize: '11px',
                                                fontWeight: '600', textTransform: 'uppercase'
                                            }}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 8px' }}>
                                            <select
                                                value={order.status}
                                                onChange={(e) =>
                                                    updateStatus(order.id, e.target.value)}
                                                style={{
                                                    padding: '5px 8px', fontSize: '12px',
                                                    border: '1px solid #ddd', borderRadius: '3px',
                                                    fontFamily: 'inherit'
                                                }}
                                            >
                                                {['pending', 'processing', 'shipped',
                                                    'delivered', 'cancelled'].map(s => (
                                                        <option key={s} value={s}>
                                                            {s.charAt(0).toUpperCase() + s.slice(1)}
                                                        </option>
                                                    ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
