-- ABC Food Zone - Database Initialization Script
-- Database: food (already created in MySQL Workbench)
-- Username: user | Password: 1234

USE food;

-- ============================================
-- AUTH SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    role ENUM('CUSTOMER', 'SUPPLIER') NOT NULL DEFAULT 'CUSTOMER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PRODUCT SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category_id BIGINT NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- ============================================
-- INVENTORY SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS inventory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL UNIQUE,
    stock_quantity INT NOT NULL DEFAULT 0,
    threshold INT NOT NULL DEFAULT 10,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ============================================
-- ORDER SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    final_amount DECIMAL(10,2) NOT NULL,
    offer_code VARCHAR(50),
    status ENUM('PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED', 'PAYMENT_PENDING') NOT NULL DEFAULT 'PAYMENT_PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ============================================
-- PAYMENT SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    qr_data TEXT,
    payment_time TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- ============================================
-- NOTIFICATION SERVICE TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('ORDER_PLACED', 'ORDER_CONFIRMED', 'ORDER_CANCELLED', 'ORDER_READY', 'ORDER_DELIVERED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'LOW_STOCK', 'OFFER', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- OFFERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS offers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    discount_type ENUM('PERCENTAGE', 'FLAT') NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_order_amount DECIMAL(10,2) DEFAULT 0.00,
    max_discount DECIMAL(10,2) DEFAULT 999999.99,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    schedule_type VARCHAR(50) DEFAULT 'ALWAYS',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SEED DATA - Categories
-- ============================================

INSERT IGNORE INTO categories (id, name, description, image_url) VALUES
(1, 'Pizza', 'Delicious handcrafted pizzas with fresh toppings', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'),
(2, 'Cold Drinks', 'Refreshing cold beverages and soft drinks', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'),
(3, 'Bread', 'Freshly baked bread and bakery items', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400'),
(4, 'Snacks', 'Quick bites and savory snacks', 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400'),
(5, 'Desserts', 'Sweet treats and desserts', 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400');

-- ============================================
-- SEED DATA - Products
-- ============================================

INSERT IGNORE INTO products (id, name, description, price, category_id, image_url) VALUES
-- Pizzas
(1, 'Margherita Pizza', 'Classic pizza with mozzarella cheese and fresh basil', 199.00, 1, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400'),
(2, 'Pepperoni Pizza', 'Loaded with spicy pepperoni and melted cheese', 299.00, 1, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'),
(3, 'Veggie Supreme Pizza', 'Topped with bell peppers, olives, onions, and mushrooms', 249.00, 1, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400'),
(4, 'BBQ Chicken Pizza', 'Smoky BBQ sauce with grilled chicken and onions', 349.00, 1, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'),
-- Cold Drinks
(5, 'Coca Cola', 'Chilled Coca Cola 500ml', 40.00, 2, 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400'),
(6, 'Fresh Lime Soda', 'Refreshing lime soda with mint', 60.00, 2, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400'),
(7, 'Mango Shake', 'Thick and creamy mango milkshake', 120.00, 2, 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400'),
(8, 'Cold Coffee', 'Iced coffee with cream and chocolate', 100.00, 2, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400'),
-- Bread
(9, 'Garlic Bread', 'Crispy garlic bread with herbs and butter', 99.00, 3, 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400'),
(10, 'Cheese Bread Sticks', 'Golden baked bread sticks with cheese filling', 129.00, 3, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400'),
(11, 'Whole Wheat Bread', 'Healthy whole wheat sandwich bread', 45.00, 3, 'https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=400'),
-- Snacks
(12, 'French Fries', 'Crispy golden french fries with ketchup', 89.00, 4, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400'),
(13, 'Chicken Nuggets', '6 pieces of crispy chicken nuggets', 149.00, 4, 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400'),
(14, 'Onion Rings', 'Crunchy battered onion rings', 79.00, 4, 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400'),
-- Desserts
(15, 'Chocolate Brownie', 'Rich chocolate brownie with walnuts', 89.00, 5, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400'),
(16, 'Vanilla Ice Cream', 'Creamy vanilla ice cream scoop', 69.00, 5, 'https://images.unsplash.com/photo-1570197571499-166b36435e9f?w=400'),
(17, 'Cheesecake', 'New York style cheesecake slice', 159.00, 5, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400');

-- ============================================
-- SEED DATA - Inventory
-- ============================================

INSERT IGNORE INTO inventory (product_id, stock_quantity, threshold) VALUES
(1, 50, 10), (2, 40, 10), (3, 45, 10), (4, 35, 10),
(5, 100, 20), (6, 80, 20), (7, 60, 15), (8, 70, 15),
(9, 60, 15), (10, 50, 10), (11, 40, 10),
(12, 80, 20), (13, 50, 15), (14, 60, 15),
(15, 40, 10), (16, 50, 10), (17, 30, 10);

-- ============================================
-- SEED DATA - Offers
-- ============================================

INSERT IGNORE INTO offers (id, code, description, discount_type, discount_value, min_order_amount, max_discount, start_date, end_date, is_active, schedule_type) VALUES
(1, 'WELCOME10', 'Get 10% off on your first order!', 'PERCENTAGE', 10.00, 100.00, 50.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', TRUE, 'ALWAYS'),
(2, 'FLAT50', 'Flat ₹50 off on orders above ₹300', 'FLAT', 50.00, 300.00, 50.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', TRUE, 'ALWAYS'),
(3, 'WEEKEND20', 'Weekend Special - 20% off!', 'PERCENTAGE', 20.00, 200.00, 100.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', TRUE, 'WEEKEND'),
(4, 'HEALTHY15', 'Health Day Offer - 15% off', 'PERCENTAGE', 15.00, 150.00, 75.00, '2026-06-01 00:00:00', '2026-06-30 23:59:59', TRUE, 'HEALTH_DAY');

-- ============================================
-- SEED DATA - Default Supplier User
-- ============================================

-- Password: supplier123 (BCrypt hashed)
INSERT IGNORE INTO users (id, username, email, password, full_name, phone, role) VALUES
(1, 'admin', 'admin@abcfoodzone.com', '123456', 'Admin Supplier', '9999999999', 'SUPPLIER');
