import React, { useState, useEffect, useContext } from 'react';
import { productApi } from '../services/api';
import { CartContext } from '../context/CartContext';

const Home = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const { addToCart } = useContext(CartContext);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await productApi.get('/categories');
            setCategories(res.data);
        } catch (error) {
            console.error('Failed to fetch categories', error);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await productApi.get('/products/available');
            setProducts(res.data);
        } catch (error) {
            console.error('Failed to fetch products', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        setSelectedCategory(null);
        
        if (!query.trim()) {
            fetchProducts();
            return;
        }

        try {
            const res = await productApi.get(`/products/search?query=${query}`);
            setProducts(res.data.filter(p => p.isAvailable));
        } catch (error) {
            console.error('Search failed', error);
        }
    };

    const filterByCategory = async (categoryId) => {
        setSelectedCategory(categoryId);
        setSearchQuery('');
        setLoading(true);
        try {
            if (categoryId === null) {
                fetchProducts();
            } else {
                const res = await productApi.get(`/products/category/${categoryId}`);
                setProducts(res.data.filter(p => p.isAvailable));
            }
        } catch (error) {
            console.error('Filter failed', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        addToCart(product);
        setToastMessage(`Added ${product.name} to cart`);
        setTimeout(() => setToastMessage(''), 3000);
    };

    return (
        <div className="page">
            {toastMessage && (
                <div className="toast-container">
                    <div className="toast success">
                        <span className="toast-message">{toastMessage}</span>
                    </div>
                </div>
            )}

            <div className="hero">
                <h1>Delicious Food, Delivered Fast</h1>
                <p>Order from our wide selection of pizzas, drinks, snacks and more. Freshly prepared just for you.</p>
            </div>

            <div className="page-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 className="page-title">Our Menu</h2>
                    <p className="page-subtitle">Explore our delicious offerings</p>
                </div>
                
                <div className="search-bar">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input 
                        type="text" 
                        placeholder="Search for food..." 
                        value={searchQuery}
                        onChange={handleSearch}
                    />
                </div>
            </div>

            <div className="categories-scroll" style={{ marginBottom: '2rem' }}>
                <button 
                    className={`category-chip ${selectedCategory === null ? 'active' : ''}`}
                    onClick={() => filterByCategory(null)}
                >
                    All Items
                </button>
                {categories.map(cat => (
                    <button 
                        key={cat.id}
                        className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                        onClick={() => filterByCategory(cat.id)}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <div className="loading-text">Loading menu...</div>
                </div>
            ) : products.length === 0 ? (
                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M8 15h8"></path>
                        <path d="M9 9h.01"></path>
                        <path d="M15 9h.01"></path>
                    </svg>
                    <h3>No items found</h3>
                    <p>We couldn't find any food items matching your criteria.</p>
                </div>
            ) : (
                <div className="products-grid">
                    {products.map(product => (
                        <div key={product.id} className="product-card">
                            <div className="product-card-img-wrapper">
                                <img src={product.imageUrl || 'https://via.placeholder.com/400x200?text=Food'} alt={product.name} className="product-card-img" />
                                <div className="product-card-badge">{product.categoryName}</div>
                            </div>
                            <div className="product-card-body">
                                <h3 className="product-card-name">{product.name}</h3>
                                <p className="product-card-desc">{product.description}</p>
                                <div className="product-card-footer">
                                    <div className="product-card-price">
                                        <span>₹</span>{product.price.toFixed(2)}
                                    </div>
                                    <button 
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleAddToCart(product)}
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="12" y1="5" x2="12" y2="19"></line>
                                            <line x1="5" y1="12" x2="19" y2="12"></line>
                                        </svg>
                                        Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
