import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getProductImageSrc, showFallbackImage } from '../utils/productImages';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    if (!user) {
        return (
            <div style={{ textAlign: 'center', padding: '100px' }}>
                <h2 style={{ marginBottom: '15px' }}>Please Login</h2>
                <p style={{ color: '#888', marginBottom: '25px' }}>
                    You need to be logged in to view your cart.
                </p>
                <button className="btn-primary" onClick={() => navigate('/login')}>
                    Login
                </button>
            </div>
        );
    }

    if (cart.items.length === 0) {
        return (
            <div style={{
                textAlign: 'center', padding: '100px', minHeight: '60vh'
            }}>
                <h2 style={{
                    fontSize: '26px', marginBottom: '12px',
                    letterSpacing: '3px', textTransform: 'uppercase'
                }}>
                    Your Cart is Empty
                </h2>
                <p style={{ color: '#888', marginBottom: '28px' }}>
                    Discover our latest collection and start shopping.
                </p>
                <button className="btn-primary" onClick={() => navigate('/products')}>
                    Continue Shopping
                </button>
            </div>
        );
    }


    return (
        <div style={{ maxWidth: '1200px', margin: '50px auto', padding: '0 25px' }}>
            <h1 style={{
                fontSize: '32px', marginBottom: '35px',
                letterSpacing: '4px', textTransform: 'uppercase'
            }}>
                Shopping Cart ({cart.items.length})
            </h1>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 330px), 1fr))',
                gap: '35px'
            }}>
                <div>
                    {cart.items.map(item => {
                        const imageSrc = getProductImageSrc(item);
                        return (
                            <div key={item.id} className="cart-item">
                                <img
                                    src={imageSrc}
                                    alt={item.name}
                                    onError={showFallbackImage(item)}
                                />
                                <div style={{ flex: 1, minWidth: '150px' }}>
                                    <h3 style={{
                                        fontSize: '14px', marginBottom: '5px',
                                        textTransform: 'uppercase', letterSpacing: '1px'
                                    }}>
                                        {item.name}
                                    </h3>
                                    <p style={{ color: '#888', fontSize: '12px', marginBottom: '8px' }}>
                                        Size: {item.size} | Colour: {item.color}
                                    </p>
                                    <p style={{
                                        fontSize: '17px', fontWeight: '800',
                                        color: '#d4a017', marginBottom: '12px'
                                    }}>
                                        £{parseFloat(item.price).toFixed(2)}
                                    </p>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '12px'
                                    }}>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            style={{
                                                width: '30px', height: '30px',
                                                border: '1px solid #ddd', background: '#fff',
                                                cursor: 'pointer', fontSize: '16px'
                                            }}
                                        >-</button>
                                        <span style={{ fontWeight: '700', fontSize: '15px' }}>
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            style={{
                                                width: '30px', height: '30px',
                                                border: '1px solid #ddd', background: '#fff',
                                                cursor: 'pointer', fontSize: '16px'
                                            }}
                                        >+</button>
                                        <button
                                            onClick={async () => {
                                                await removeFromCart(item.id);
                                                toast.success('Item removed');
                                            }}
                                            style={{
                                                marginLeft: '15px', background: 'none',
                                                border: 'none', color: '#e74c3c',
                                                cursor: 'pointer', fontSize: '12px',
                                                textDecoration: 'underline',
                                                fontFamily: 'inherit'
                                            }}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                                <div style={{
                                    fontWeight: '800', fontSize: '16px',
                                    textAlign: 'right', minWidth: '70px'
                                }}>
                                    £{(item.price * item.quantity).toFixed(2)}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div style={{
                    background: '#fff', padding: '28px',
                    height: 'fit-content',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.07)'
                }}>
                    <h3 style={{
                        marginBottom: '22px', letterSpacing: '2px',
                        textTransform: 'uppercase', fontSize: '14px',
                        paddingBottom: '15px', borderBottom: '1px solid #eee'
                    }}>
                        Order Summary
                    </h3>

                    {[
                        ['Subtotal', `£${cart.subtotal}`],
                        ['Shipping', cart.shipping === '0.00' ? 'FREE' : `£${cart.shipping}`],
                        ['VAT (20%)', `£${cart.vat}`]
                    ].map(([label, value]) => (
                        <div key={label} style={{
                            display: 'flex', justifyContent: 'space-between',
                            marginBottom: '12px', fontSize: '14px'
                        }}>
                            <span style={{ color: '#666' }}>{label}</span>
                            <span style={{
                                color: value === 'FREE' ? '#27ae60' : '#333',
                                fontWeight: value === 'FREE' ? '700' : '400'
                            }}>
                                {value}
                            </span>
                        </div>
                    ))}

                    <div style={{
                        borderTop: '2px solid #000', paddingTop: '14px',
                        display: 'flex', justifyContent: 'space-between',
                        fontWeight: '800', fontSize: '18px', marginBottom: '22px'
                    }}>
                        <span>Total</span>
                        <span>£{cart.total}</span>
                    </div>

                    {cart.toFreeShipping !== '0.00' && (
                        <p style={{
                            fontSize: '12px', color: '#888',
                            marginBottom: '18px', textAlign: 'center'
                        }}>
                            Add £{cart.toFreeShipping} more for free shipping.
                        </p>
                    )}

                    <button
                        className="btn-primary"
                        style={{ width: '100%', padding: '16px', marginBottom: '10px' }}
                        onClick={() => navigate('/checkout')}
                    >
                        Proceed to Checkout
                    </button>
                    <button
                        className="btn-secondary"
                        style={{ width: '100%', padding: '14px' }}
                        onClick={() => navigate('/products')}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
