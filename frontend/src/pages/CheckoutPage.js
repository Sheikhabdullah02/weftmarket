import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../services/api';
import { toast } from 'react-toastify';

const CheckoutPage = () => {
    const { cart, loadCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        fullName: '', address: '', city: '', postcode: '', phone: ''
    });

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const shippingAddress =
            `${form.fullName}, ${form.address}, ${form.city}, ${form.postcode}. Tel: ${form.phone}`;
        try {
            await ordersAPI.createOrder({ shipping_address: shippingAddress });
            await loadCart();
            toast.success('Order placed successfully');
            navigate('/orders');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1050px', margin: '55px auto', padding: '0 20px' }}>
            <h1 style={{
                fontSize: '32px', marginBottom: '35px',
                letterSpacing: '4px', textTransform: 'uppercase'
            }}>
                Checkout
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '40px' }}>
                <form onSubmit={handleSubmit}>
                    <div style={{
                        background: '#fff', padding: '28px',
                        marginBottom: '20px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
                    }}>
                        <h3 style={{
                            marginBottom: '22px', fontSize: '14px',
                            letterSpacing: '2px', textTransform: 'uppercase'
                        }}>
                            Shipping Details
                        </h3>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input name="fullName" value={form.fullName}
                                onChange={handleChange} placeholder="John Smith" required />
                        </div>
                        <div className="form-group">
                            <label>Street Address</label>
                            <input name="address" value={form.address}
                                onChange={handleChange} placeholder="123 High Street" required />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div className="form-group">
                                <label>City</label>
                                <input name="city" value={form.city}
                                    onChange={handleChange} placeholder="London" required />
                            </div>
                            <div className="form-group">
                                <label>Postcode</label>
                                <input name="postcode" value={form.postcode}
                                    onChange={handleChange} placeholder="SW1A 1AA" required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input name="phone" value={form.phone}
                                onChange={handleChange} placeholder="+44 7700 000000" required />
                        </div>
                    </div>

                    <div style={{
                        background: '#fff', padding: '25px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                        textAlign: 'center'
                    }}>
                        <h3 style={{ marginBottom: '8px', fontSize: '14px', letterSpacing: '1px' }}>
                            SECURE PAYMENT - DEMO MODE
                        </h3>
                        <p style={{ color: '#888', fontSize: '13px' }}>
                            This is a prototype. No real payment is processed.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading || cart.items.length === 0}
                        style={{
                            width: '100%', padding: '17px',
                            marginTop: '20px', fontSize: '15px'
                        }}
                    >
                        {loading ? 'Placing Order...' : `Place Order - £${cart.total}`}
                    </button>
                </form>

                <div style={{
                    background: '#fff', padding: '25px',
                    height: 'fit-content',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
                }}>
                    <h3 style={{
                        marginBottom: '18px', fontSize: '13px',
                        letterSpacing: '2px', textTransform: 'uppercase',
                        paddingBottom: '14px', borderBottom: '1px solid #eee'
                    }}>
                        Your Order ({cart.items.length} items)
                    </h3>
                    {cart.items.map(item => (
                        <div key={item.id} style={{
                            display: 'flex', justifyContent: 'space-between',
                            marginBottom: '12px', fontSize: '13px'
                        }}>
                            <div>
                                <p style={{ fontWeight: '600' }}>
                                    {item.name} x {item.quantity}
                                </p>
                                <p style={{ color: '#888', fontSize: '11px', marginTop: '2px' }}>
                                    {item.size} | {item.color}
                                </p>
                            </div>
                            <span style={{ fontWeight: '700' }}>
                                £{(item.price * item.quantity).toFixed(2)}
                            </span>
                        </div>
                    ))}
                    <p style={{ color: '#888', fontSize: '12px' }}>
                        Includes £{cart.vat} VAT and £{cart.shipping} delivery
                    </p>
                    <div style={{
                        borderTop: '2px solid #000', paddingTop: '14px',
                        display: 'flex', justifyContent: 'space-between',
                        fontWeight: '800', fontSize: '17px', marginTop: '10px'
                    }}>
                        <span>Total</span>
                        <span>£{cart.total}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
