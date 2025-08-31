-- SYNTHETIC DATA WARNING: This database contains entirely synthetic data for AI experiments only
-- No real personal information is stored here

CREATE DATABASE IF NOT EXISTS synthetic_ecommerce;

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    customer_id UUID PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(50),
    date_of_birth DATE,
    gender VARCHAR(50),
    username VARCHAR(100) UNIQUE,
    account_status VARCHAR(50),
    account_tier VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE
);

-- Customer addresses
CREATE TABLE IF NOT EXISTS addresses (
    address_id SERIAL PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id) ON DELETE CASCADE,
    address_type VARCHAR(20) CHECK (address_type IN ('billing', 'shipping')),
    street VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100),
    country_code VARCHAR(2),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Financial information
CREATE TABLE IF NOT EXISTS customer_financial (
    financial_id SERIAL PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id) ON DELETE CASCADE,
    credit_limit DECIMAL(10, 2),
    current_balance DECIMAL(10, 2),
    currency VARCHAR(3),
    credit_score INTEGER,
    risk_level VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payment methods
CREATE TABLE IF NOT EXISTS payment_methods (
    payment_method_id SERIAL PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id) ON DELETE CASCADE,
    payment_type VARCHAR(50),
    card_brand VARCHAR(50),
    last_four VARCHAR(4),
    expiry_month INTEGER,
    expiry_year INTEGER,
    paypal_email VARCHAR(255),
    iban VARCHAR(50),
    bic VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IP tracking
CREATE TABLE IF NOT EXISTS customer_ip_history (
    ip_history_id SERIAL PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id) ON DELETE CASCADE,
    ip_address INET,
    timestamp TIMESTAMP,
    user_agent TEXT,
    location_city VARCHAR(100),
    location_country VARCHAR(2),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products
CREATE TABLE IF NOT EXISTS products (
    product_id UUID PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    brand VARCHAR(100),
    base_price DECIMAL(10, 2),
    sale_price DECIMAL(10, 2),
    discount INTEGER,
    currency VARCHAR(3) DEFAULT 'USD',
    in_stock BOOLEAN DEFAULT TRUE,
    quantity INTEGER DEFAULT 0,
    warehouse VARCHAR(50),
    weight DECIMAL(10, 2),
    length INTEGER,
    width INTEGER,
    height INTEGER,
    color VARCHAR(50),
    size VARCHAR(20),
    material VARCHAR(100),
    average_rating DECIMAL(2, 1),
    review_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_restocked TIMESTAMP
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(customer_id),
    status VARCHAR(50),
    subtotal DECIMAL(10, 2),
    tax DECIMAL(10, 2),
    shipping_cost DECIMAL(10, 2),
    discount DECIMAL(10, 2),
    total DECIMAL(10, 2),
    payment_method VARCHAR(50),
    payment_status VARCHAR(50),
    transaction_id UUID,
    shipping_method VARCHAR(100),
    tracking_number VARCHAR(100),
    carrier VARCHAR(50),
    source VARCHAR(50),
    device_type VARCHAR(50),
    ip_address INET,
    session_id UUID,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    shipped_at TIMESTAMP,
    delivered_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id UUID PRIMARY KEY,
    order_id UUID REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(product_id),
    product_name VARCHAR(255),
    sku VARCHAR(50),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2),
    subtotal DECIMAL(10, 2),
    discount DECIMAL(10, 2),
    tax DECIMAL(10, 2),
    total DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer sessions
CREATE TABLE IF NOT EXISTS customer_sessions (
    session_id UUID PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id) ON DELETE CASCADE,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    os VARCHAR(50),
    browser VARCHAR(50),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    duration_seconds INTEGER,
    pages_viewed INTEGER,
    actions_performed JSONB
);

-- Analytics events
CREATE TABLE IF NOT EXISTS analytics_events (
    event_id SERIAL PRIMARY KEY,
    customer_id UUID REFERENCES customers(customer_id),
    session_id UUID REFERENCES customer_sessions(session_id),
    event_type VARCHAR(100),
    event_category VARCHAR(100),
    event_data JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_username ON customers(username);
CREATE INDEX idx_addresses_customer ON addresses(customer_id);
CREATE INDEX idx_financial_customer ON customer_financial(customer_id);
CREATE INDEX idx_payment_methods_customer ON payment_methods(customer_id);
CREATE INDEX idx_ip_history_customer ON customer_ip_history(customer_id);
CREATE INDEX idx_ip_history_timestamp ON customer_ip_history(timestamp);
CREATE INDEX idx_products_category ON products(category, subcategory);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_sessions_customer ON customer_sessions(customer_id);
CREATE INDEX idx_analytics_customer ON analytics_events(customer_id);
CREATE INDEX idx_analytics_session ON analytics_events(session_id);
CREATE INDEX idx_analytics_timestamp ON analytics_events(timestamp);