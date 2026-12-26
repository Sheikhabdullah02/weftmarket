import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getProductImageSrc, showFallbackImage } from '../utils/productImages';

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        productsAPI.getById(id)
            .then(res => {
                setProduct(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            toast.info('Please login to add items to cart');
            navigate('/login');
            return;
        }
        if (sizes.length && !selectedSize) { toast.warning('Please select a size'); return; }
        if (colors.length && !selectedColor) { toast.warning('Please select a colour'); return; }

        setAdding(true);
        try {
            await addToCart(product.id, quantity, selectedSize, selectedColor);
            toast.success('Item added to cart');
        } catch {
            toast.error('Failed to add item. Please try again.');
        } finally {
            setAdding(false);
        }
    };

    if (loading) return (
        <div style={{ textAlign: 'center', padding: '120px', color: '#888' }}>
            Loading product...
        </div>
    );

    if (!product) return (
        <div style={{ textAlign: 'center', padding: '120px', color: '#888' }}>
            Product not found.
        </div>
    );

    const sizes = product.sizes ? product.sizes.split(',').map(s => s.trim()) : [];
    const colors = product.colors ? product.colors.split(',').map(c => c.trim()) : [];
    const imageSrc = getProductImageSrc(product);

    return (
        <div style={{ maxWidth: '1150px', margin: '55px auto', padding: '0 30px' }}>
            <button
                onClick={() => navigate('/products')}
                style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '13px', color: '#888', marginBottom: '30px',
                    letterSpacing: '1px', textTransform: 'uppercase', padding: '0'
                }}
            >
                Back to Shop
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '60px' }}>
                <div>
                    <img
                        src={imageSrc}
                        alt={product.name}
                        onError={showFallbackImage(product)}
                        style={{
                            width: '100%', height: '550px',
                            objectFit: 'cover', display: 'block'
                        }}
                    />
                </div>

                <div>
                    <p style={{
                        color: '#999', fontSize: '11px',
                        letterSpacing: '2px', textTransform: 'uppercase'
                    }}>
                        {product.category_name}
                    </p>
                    <h1 style={{
                        fontSize: '32px', marginTop: '8px', marginBottom: '18px',
                        letterSpacing: '3px', textTransform: 'uppercase',
                        lineHeight: '1.2'
                    }}>
                        {product.name}
                    </h1>
                    <p style={{
                        fontSize: '30px', fontWeight: '800',
                        color: '#d4a017', marginBottom: '20px'
                    }}>
                        £{parseFloat(product.price).toFixed(2)}
                    </p>
                    <p style={{
                        color: '#666', lineHeight: '1.8',
                        marginBottom: '25px', fontSize: '14px'
                    }}>
                        {product.description}
                    </p>

                    <p style={{
                        marginBottom: '22px', fontWeight: '600', fontSize: '13px',
                        color: product.stock_quantity > 0 ? '#27ae60' : '#e74c3c'
                    }}>
                        {product.stock_quantity > 0
                            ? `In Stock (${product.stock_quantity} available)`
                            : 'Out of Stock'
                        }
                    </p>

                    {sizes.length > 0 && (
                        <div style={{ marginBottom: '22px' }}>
                            <p style={{
                                fontSize: '11px', fontWeight: '700',
                                letterSpacing: '2px', textTransform: 'uppercase',
                                marginBottom: '10px'
                            }}>
                                Size: <span style={{ color: '#d4a017' }}>{selectedSize}</span>
                            </p>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {sizes.map(size => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        style={{
                                            padding: '9px 16px',
                                            border: selectedSize === size
                                                ? '2px solid #000' : '1px solid #ddd',
                                            background: selectedSize === size ? '#000' : '#fff',
                                            color: selectedSize === size ? '#fff' : '#333',
                                            cursor: 'pointer', fontWeight: '600',
                                            fontSize: '13px', transition: 'all 0.2s',
                                            fontFamily: 'inherit'
                                        }}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {colors.length > 0 && (
                        <div style={{ marginBottom: '22px' }}>
                            <p style={{
                                fontSize: '11px', fontWeight: '700',
                                letterSpacing: '2px', textTransform: 'uppercase',
                                marginBottom: '10px'
                            }}>
                                Colour: <span style={{ color: '#d4a017' }}>{selectedColor}</span>
                            </p>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {colors.map(color => (
                                    <button
                                        key={color}
                                        onClick={() => setSelectedColor(color)}
                                        style={{
                                            padding: '9px 18px',
                                            border: selectedColor === color
                                                ? '2px solid #000' : '1px solid #ddd',
                                            background: selectedColor === color ? '#000' : '#fff',
                                            color: selectedColor === color ? '#fff' : '#333',
                                            cursor: 'pointer', fontSize: '13px',
                                            transition: 'all 0.2s', fontFamily: 'inherit'
                                        }}
                                    >
                                        {color}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ marginBottom: '28px' }}>
                        <p style={{
                            fontSize: '11px', fontWeight: '700',
                            letterSpacing: '2px', textTransform: 'uppercase',
                            marginBottom: '10px'
                        }}>
                            Quantity
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <button
                                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                style={{
                                    width: '38px', height: '38px',
                                    border: '1px solid #ddd', background: '#fff',
                                    fontSize: '18px', cursor: 'pointer'
                                }}
                            >-</button>
                            <span style={{ fontSize: '18px', fontWeight: '700', minWidth: '25px', textAlign: 'center' }}>
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity(q => Math.min(product.stock_quantity, q + 1))}
                                style={{
                                    width: '38px', height: '38px',
                                    border: '1px solid #ddd', background: '#fff',
                                    fontSize: '18px', cursor: 'pointer'
                                }}
                            >+</button>
                        </div>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={handleAddToCart}
                        disabled={product.stock_quantity === 0 || adding}
                        style={{
                            width: '100%', padding: '17px', fontSize: '15px',
                            opacity: product.stock_quantity === 0 ? 0.5 : 1
                        }}
                    >
                        {adding ? 'Adding...'
                            : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;
