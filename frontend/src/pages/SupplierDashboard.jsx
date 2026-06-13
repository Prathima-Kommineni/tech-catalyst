import React, { useState, useEffect } from 'react';
import { productApi, inventoryApi } from '../services/api';

const SupplierDashboard = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        activeOffers: 4
    });
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        categoryId: '1',
        imageUrl: ''
    });
    const [addingProduct, setAddingProduct] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productsRes, inventoryRes] = await Promise.all([
                productApi.get('/products'),
                inventoryApi.get('')
            ]);
            
            const lowStockCount = inventoryRes.data.filter(item => item.lowStock).length;
            
            setStats({
                totalProducts: productsRes.data.length,
                lowStockItems: lowStockCount,
                activeOffers: 4 // Hardcoded for demo
            });
            
            // Map products with inventory
            const combined = productsRes.data.map(p => {
                const inv = inventoryRes.data.find(i => i.productId === p.id) || { stockQuantity: 0, threshold: 10, lowStock: true };
                return { ...p, ...inv };
            });
            
            setInventory(combined);
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStock = async (productId, quantity) => {
        try {
            await inventoryApi.put(`/${productId}/stock?quantity=${quantity}`);
            fetchData(); // Refresh
        } catch (error) {
            alert('Failed to update stock');
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setAddingProduct(true);
        try {
            // Price must be a number
            const payload = {
                ...newProduct,
                price: parseFloat(newProduct.price),
                categoryId: parseInt(newProduct.categoryId, 10)
            };
            // Note: In Spring Boot 3, no trailing slash
            await productApi.post('/products', payload);
            
            // Reset form and close modal
            setNewProduct({ name: '', description: '', price: '', categoryId: '1', imageUrl: '' });
            setShowAddModal(false);
            
            // Refresh data
            fetchData();
        } catch (error) {
            console.error('Failed to add product', error);
            alert(error.response?.data?.message || error.response?.data?.error || 'Failed to add product. Make sure all fields are correct.');
        } finally {
            setAddingProduct(false);
        }
    };

    if (loading) {
        return (
            <div className="page loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header">
                <h2 className="page-title">Supplier Dashboard</h2>
                <p className="page-subtitle">Manage your inventory and offers</p>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon">🍔</div>
                    <div>
                        <div className="stat-value">{stats.totalProducts}</div>
                        <div className="stat-label">Total Products</div>
                    </div>
                </div>
                <div className="stat-card" style={{ borderLeft: stats.lowStockItems > 0 ? '4px solid var(--red-600)' : '' }}>
                    <div className="stat-icon" style={{ background: stats.lowStockItems > 0 ? 'var(--red-100)' : 'var(--gray-100)' }}>⚠️</div>
                    <div>
                        <div className="stat-value">{stats.lowStockItems}</div>
                        <div className="stat-label">Low Stock Items</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">🏷️</div>
                    <div>
                        <div className="stat-value">{stats.activeOffers}</div>
                        <div className="stat-label">Active Offers</div>
                    </div>
                </div>
            </div>

            <div className="table-container">
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Inventory Management</h3>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>Add Product</button>
                </div>
                
                <div style={{ overflowX: 'auto' }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Current Stock</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inventory.map(item => (
                                <tr key={item.id}>
                                    <td style={{ fontWeight: '600' }}>{item.name}</td>
                                    <td>{item.categoryName || `Category ${item.categoryId}`}</td>
                                    <td>₹{item.price.toFixed(2)}</td>
                                    <td>
                                        <span style={{ 
                                            fontWeight: '700', 
                                            color: item.lowStock ? 'var(--red-600)' : 'var(--gray-800)' 
                                        }}>
                                            {item.stockQuantity}
                                        </span>
                                    </td>
                                    <td>
                                        {item.lowStock ? (
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--red-600)', background: 'var(--red-50)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                                LOW STOCK
                                            </span>
                                        ) : (
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#166534', background: '#DCFCE7', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                                IN STOCK
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button 
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => handleUpdateStock(item.id, 10)}
                                            >
                                                +10
                                            </button>
                                            <button 
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => handleUpdateStock(item.id, 50)}
                                            >
                                                +50
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginTop: '3rem', marginBottom: '1rem' }}>Active Promotions & Offers</h3>
            <div className="offers-grid">
                <div className="offer-card">
                    <div className="offer-code">WELCOME10</div>
                    <div className="offer-description">Discount for new users on their first order.</div>
                    <div className="offer-value">10% OFF</div>
                    <div className="offer-conditions">Min order: ₹100 | Always Active</div>
                </div>
                <div className="offer-card" style={{ background: 'linear-gradient(135deg, var(--gray-800) 0%, var(--gray-900) 100%)' }}>
                    <div className="offer-code">FLAT50</div>
                    <div className="offer-description">Flat discount on medium sized orders.</div>
                    <div className="offer-value">₹50 OFF</div>
                    <div className="offer-conditions">Min order: ₹300 | Always Active</div>
                </div>
                <div className="offer-card">
                    <div className="offer-code">WEEKEND20</div>
                    <div className="offer-description">Weekend special discount to boost sales.</div>
                    <div className="offer-value">20% OFF</div>
                    <div className="offer-conditions">Min order: ₹200 | Sat-Sun Only</div>
                </div>
            </div>

            {/* Add Product Modal */}
            {showAddModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="modal-content" style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', fontSize: '1.25rem' }}>Add New Product</h3>
                        <form onSubmit={handleAddProduct}>
                            <div className="form-group">
                                <label className="form-label">Product Name</label>
                                <input type="text" className="form-input" required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-input" rows="2" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Price (₹)</label>
                                    <input type="number" step="0.01" min="1" className="form-input" required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Category</label>
                                    <select className="form-select" required value={newProduct.categoryId} onChange={e => setNewProduct({...newProduct, categoryId: e.target.value})}>
                                        <option value="1">Pizzas</option>
                                        <option value="2">Burgers</option>
                                        <option value="3">Beverages</option>
                                        <option value="4">Desserts</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Image URL (Optional)</label>
                                <input type="url" className="form-input" placeholder="https://..." value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={addingProduct}>
                                    {addingProduct ? 'Adding...' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupplierDashboard;
