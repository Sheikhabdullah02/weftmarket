import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductImageSrc, showFallbackImage } from '../utils/productImages';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const imageSrc = getProductImageSrc(product);

    return (
        <div
            className="product-card"
            onClick={() => navigate(`/products/${product.id}`)}
        >
            <img
                src={imageSrc}
                alt={product.name}
                onError={showFallbackImage(product)}
            />
            <div className="product-card-info">
                <p className="product-card-category">
                    {product.category_name}
                </p>
                <h3>{product.name}</h3>
                <p className="price" style={{ marginTop: '8px' }}>
                    £{parseFloat(product.price).toFixed(2)}
                </p>
                {product.stock_quantity === 0 && (
                    <p className="stock-note">
                        Out of Stock
                    </p>
                )}
            </div>
        </div>
    );
};

export default ProductCard;
