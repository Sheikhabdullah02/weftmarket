import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { productsAPI } from '../services/api';

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();

    const [filters, setFilters] = useState({
        category: searchParams.get('category') || '',
        search: '',
        sort: '',
        minPrice: '',
        maxPrice: ''
    });

    useEffect(() => {
        productsAPI.getCategories()
            .then(res => setCategories(res.data))
            .catch(err => console.error(err));
    }, []);

    // Follow the category links in the footer while this page is already open.
    useEffect(() => {
        setFilters(prev => ({ ...prev, category: searchParams.get('category') || '' }));
    }, [searchParams]);

    useEffect(() => {
        setLoading(true);
        productsAPI.getAll(filters)
            .then(res => {
                setProducts(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [filters]);

    const handleChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const clearFilters = () => {
        setFilters({ category: '', search: '', sort: '', minPrice: '', maxPrice: '' });
    };

    return (
        <div className="catalog-page">
            <div className="catalog-header">
                <h1>Our Collection</h1>
                <p>{loading ? 'Loading products...' : `${products.length} styles available`}</p>
            </div>

            <div className="catalog-layout">
                <aside className="catalog-sidebar">
                    <h3>Filters</h3>

                    <div className="form-group">
                        <label>Search</label>
                        <input
                            type="text"
                            name="search"
                            placeholder="Search products..."
                            value={filters.search}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <select name="category" value={filters.category} onChange={handleChange}>
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Min Price (£)</label>
                        <input
                            type="number"
                            name="minPrice"
                            placeholder="0"
                            value={filters.minPrice}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Max Price (£)</label>
                        <input
                            type="number"
                            name="maxPrice"
                            placeholder="500"
                            value={filters.maxPrice}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Sort By</label>
                        <select name="sort" value={filters.sort} onChange={handleChange}>
                            <option value="">Newest First</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>
                    </div>

                    <button
                        className="btn-secondary"
                        style={{ width: '100%', marginTop: '6px' }}
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </aside>

                <section className="catalog-content">
                    {loading ? (
                        <div className="catalog-state">Loading products...</div>
                    ) : products.length === 0 ? (
                        <div className="catalog-state">
                            <p style={{ fontSize: '18px', marginBottom: '15px' }}>No products found.</p>
                            <button className="btn-secondary" onClick={clearFilters}>
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="products-grid">
                            {products.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default ProductsPage;
