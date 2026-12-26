import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-grid">
                <div>
                    <h4>Urban Threads</h4>
                    <p style={{ color: '#777', fontSize: '13px', lineHeight: '1.9' }}>
                        Premium clothing brand for the modern generation. 
                        Quality meets style, every single day.
                    </p>
                </div>
                <div>
                    <h4>Shop</h4>
                    <Link to="/products">All Products</Link>
                    <Link to="/products?category=T-Shirts">T-Shirts</Link>
                    <Link to="/products?category=Hoodies">Hoodies</Link>
                    <Link to="/products?category=Jackets">Jackets</Link>
                    <Link to="/products?category=Trousers">Trousers</Link>
                </div>
            </div>
            <div className="footer-bottom">
                <p>Urban Threads is a demo shop. Nothing is for sale.</p>
            </div>
        </footer>
    );
};

export default Footer;