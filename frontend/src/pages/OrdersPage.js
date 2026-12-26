import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';

const statusColors = {
    pending: '#f39c12',
    processing: '#3498db',
    shipped: '#9b59b6',
    delivered: '#27ae60',
    cancelled: '#e74c3c'
};

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        ordersAPI.getMyOrders()
            .then(res => { setOrders(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return (
        <div style={{ textAlign: 'center', padding: '100px', color: '#888' }}>
            Loading orders...
        </div>
    );

    return (
        <div style={{ maxWidth: '850px', margin: '55px auto', padding: '0 20px' }}>
            <h1 style={{
                fontSize: '32px', marginBottom: '35px',
                letterSpacing: '4px', textTransform: 'uppercase'
            }}>
                My Orders
            </h1>

            {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                    <p style={{ fontSize: '17px', color: '#888', marginBottom: '20px' }}>
                        No orders yet.
                    </p>
                    <button className="btn-primary" onClick={() => navigate('/products')}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                orders.map(order => (
                    <div key={order.id} style={{
                        background: '#fff', padding: '22px', marginBottom: '18px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
                    }}>
                        <div style={{
                            display: 'flex', justifyContent: 'space-between',
                            marginBottom: '12px', paddingBottom: '12px',
                            borderBottom: '1px solid #f0f0f0', alignItems: 'center'
                        }}>
                            <div>
                                <p style={{ fontWeight: '700', fontSize: '15px' }}>
                                    Order #{order.id}
                                </p>
                                <p style={{ color: '#888', fontSize: '12px', marginTop: '4px' }}>
                                    {new Date(order.created_at).toLocaleDateString('en-GB', {
                                        day: 'numeric', month: 'long', year: 'numeric'
                                    })}
                                </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{
                                    background: statusColors[order.status] || '#888',
                                    color: '#fff', padding: '4px 14px',
                                    borderRadius: '20px', fontSize: '11px',
                                    fontWeight: '700', textTransform: 'uppercase',
                                    letterSpacing: '1px'
                                }}>
                                    {order.status}
                                </span>
                                <p style={{
                                    fontWeight: '800', fontSize: '17px',
                                    color: '#d4a017', marginTop: '6px'
                                }}>
                                    £{parseFloat(order.total_amount).toFixed(2)}
                                </p>
                            </div>
                        </div>
                        <p style={{ color: '#666', fontSize: '13px' }}>
                            {order.item_count} item(s) · {order.shipping_address}
                        </p>
                    </div>
                ))
            )}
        </div>
    );
};

export default OrdersPage;
