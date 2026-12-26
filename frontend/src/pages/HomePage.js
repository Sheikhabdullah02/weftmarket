import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiTruck, FiShield, FiRefreshCcw } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { productsAPI } from '../services/api';

const HomePage = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [productsRes, categoriesRes] = await Promise.all([
                    productsAPI.getAll(),
                    productsAPI.getCategories()
                ]);
                setFeaturedProducts(productsRes.data.slice(0, 4));
                setCategories(categoriesRes.data);
            } catch (error) {
                console.error('Error loading homepage data:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <div>
            <section className="hero">
                <div className="hero-content">
                    <h1>New Collection</h1>
                    <p>Discover the latest in urban fashion</p>
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/products')}
                        style={{ fontSize: '14px', padding: '16px 55px' }}
                    >
                        Shop Now
                    </button>
                </div>
            </section>

            <section style={{ padding: '65px 40px', textAlign: 'center', background: '#fff' }}>
                <h2 className="section-title">Shop By Category</h2>
                <p className="section-subtitle">Find your perfect style</p>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                }}>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className="btn-secondary"
                            onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </section>

            <section style={{ backgroundColor: '#f8f8f8', padding: '60px 0' }}>
                <h2 className="section-title">Featured Products</h2>
                <p className="section-subtitle">Hand-picked just for you</p>

                {loading ? (
                    <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>
                        Loading products...
                    </p>
                ) : (
                    <div className="products-grid">
                        {featuredProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}

                <div style={{ textAlign: 'center', marginTop: '35px' }}>
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/products')}
                    >
                        View All Products
                    </button>
                </div>
            </section>

            <section className="benefits-section">
                <div className="benefit-item">
                    <FiTruck className="benefit-icon" />
                    <h3>Fast Delivery</h3>
                    <p>Complimentary shipping on all orders over £50.</p>
                </div>
                <div className="benefit-item">
                    <FiShield className="benefit-icon" />
                    <h3>Demo Checkout</h3>
                    <p>This is a prototype, so no payment is taken.</p>
                </div>
                <div className="benefit-item">
                    <FiRefreshCcw className="benefit-icon" />
                    <h3>Easy Returns</h3>
                    <p>Hassle-free returns within 30 days of delivery.</p>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
