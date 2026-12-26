import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                Urban Threads
            </Link>

            <ul className="navbar-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/products">Shop</Link></li>

                {user ? (
                    <>
                        <li><Link to="/orders">My Orders</Link></li>
                        {user.role === 'admin' && (
                            <li><Link to="/admin">Admin</Link></li>
                        )}
                        <li>
                            <button
                                onClick={handleLogout}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#fff',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    letterSpacing: '1px',
                                    textTransform: 'uppercase',
                                    fontFamily: 'inherit'
                                }}
                            >
                                Logout
                            </button>
                        </li>
                    </>
                ) : (
                    <>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/register">Register</Link></li>
                    </>
                )}

                <li>
                    <Link to="/cart" className="cart-icon">
                        <FiShoppingCart size={21} />
                        {cartCount > 0 && (
                            <span className="cart-badge">{cartCount}</span>
                        )}
                    </Link>
                </li>
            </ul>
        </nav>
    );
};

export default Navbar;