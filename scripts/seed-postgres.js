import pg from 'pg';
import dotenv from 'dotenv';
import { generateCustomers } from '../generators/customer-generator.js';
import { generateProducts } from '../generators/product-generator.js';
import { generateAllOrders } from '../generators/order-generator.js';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB || 'synthetic_ecommerce',
  user: process.env.POSTGRES_USER || 'synthetic_user',
  password: process.env.POSTGRES_PASSWORD || 'synthetic_pass_123'
});

async function insertCustomers(customers) {
  console.log('Inserting customers into PostgreSQL...');
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    for (let i = 0; i < customers.length; i++) {
      const customer = customers[i];
      
      // Insert customer
      await client.query(`
        INSERT INTO customers (
          customer_id, first_name, last_name, email, phone_number,
          date_of_birth, gender, username, account_status, account_tier,
          created_at, last_login_at, email_verified, phone_verified, two_factor_enabled
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      `, [
        customer.customerId, customer.personalInfo.firstName, customer.personalInfo.lastName,
        customer.personalInfo.email, customer.personalInfo.phoneNumber,
        customer.personalInfo.dateOfBirth, customer.personalInfo.gender,
        customer.account.username, customer.account.accountStatus, customer.account.accountTier,
        customer.account.createdAt, customer.account.lastLoginAt,
        customer.account.emailVerified, customer.account.phoneVerified, customer.account.twoFactorEnabled
      ]);
      
      // Insert addresses
      for (const type of ['billing', 'shipping']) {
        const address = customer.address[type];
        await client.query(`
          INSERT INTO addresses (
            customer_id, address_type, street, city, state, postal_code,
            country, country_code, latitude, longitude, is_default
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          customer.customerId, type, address.street, address.city, address.state,
          address.postalCode, address.country, address.countryCode,
          address.coordinates.lat, address.coordinates.lng, true
        ]);
      }
      
      // Insert financial info
      await client.query(`
        INSERT INTO customer_financial (
          customer_id, credit_limit, current_balance, currency, credit_score, risk_level
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `, [
        customer.customerId, customer.financial.creditLimit, customer.financial.currentBalance,
        customer.financial.currency, customer.financial.creditScore, customer.financial.riskLevel
      ]);
      
      // Insert payment methods
      for (const method of customer.financial.paymentMethods) {
        if (method.type === 'credit_card') {
          await client.query(`
            INSERT INTO payment_methods (
              customer_id, payment_type, card_brand, last_four, expiry_month, expiry_year, is_default
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          `, [
            customer.customerId, method.type, method.brand, method.last4,
            method.expiryMonth, method.expiryYear, method.isDefault
          ]);
        }
      }
      
      // Insert IP history
      for (const ip of customer.networkInfo.ipHistory) {
        await client.query(`
          INSERT INTO customer_ip_history (
            customer_id, ip_address, timestamp, user_agent, location_city,
            location_country, latitude, longitude
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [
          customer.customerId, ip.ip, ip.timestamp, ip.userAgent,
          ip.location.city, ip.location.country,
          ip.location.coordinates.lat, ip.location.coordinates.lng
        ]);
      }
      
      if (i % 1000 === 0) console.log(`  Inserted ${i} customers`);
    }
    
    await client.query('COMMIT');
    console.log('Successfully inserted all customers');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function insertProducts(products) {
  console.log('Inserting products into PostgreSQL...');
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      
      await client.query(`
        INSERT INTO products (
          product_id, sku, name, description, category, subcategory, brand,
          base_price, sale_price, discount, currency, in_stock, quantity, warehouse,
          weight, length, width, height, color, size, material,
          average_rating, review_count, created_at, updated_at, last_restocked
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)
      `, [
        product.productId, product.sku, product.name, product.description,
        product.category, product.subcategory, product.brand,
        product.pricing.basePrice, product.pricing.salePrice, product.pricing.discount,
        product.pricing.currency, product.inventory.inStock, product.inventory.quantity,
        product.inventory.warehouse, parseFloat(product.attributes.weight),
        product.attributes.dimensions.length, product.attributes.dimensions.width,
        product.attributes.dimensions.height, product.attributes.color,
        product.attributes.size, product.attributes.material,
        product.reviews.averageRating, product.reviews.count,
        product.timestamps.createdAt, product.timestamps.updatedAt, product.timestamps.lastRestocked
      ]);
      
      if (i % 100 === 0) console.log(`  Inserted ${i} products`);
    }
    
    await client.query('COMMIT');
    console.log('Successfully inserted all products');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function insertOrders(orders) {
  console.log('Inserting orders into PostgreSQL...');
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    for (let i = 0; i < orders.length; i++) {
      const order = orders[i];
      
      // Insert order
      await client.query(`
        INSERT INTO orders (
          order_id, order_number, customer_id, status, subtotal, tax, shipping_cost,
          discount, total, payment_method, payment_status, transaction_id,
          shipping_method, tracking_number, carrier, source, device_type,
          ip_address, session_id, notes, created_at, updated_at,
          confirmed_at, shipped_at, delivered_at, cancelled_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)
      `, [
        order.orderId, order.orderNumber, order.customerId, order.status,
        order.totals.subtotal, order.totals.tax, order.totals.shipping,
        order.totals.discount, order.totals.total,
        order.payment.method, order.payment.status, order.payment.transactionId,
        order.shipping.method, order.shipping.tracking?.trackingNumber,
        order.shipping.tracking?.carrier, order.metadata.source,
        order.metadata.deviceType, order.metadata.ipAddress,
        order.metadata.sessionId, order.notes,
        order.timestamps.createdAt, order.timestamps.updatedAt,
        order.timestamps.confirmedAt, order.timestamps.shippedAt,
        order.timestamps.deliveredAt, order.timestamps.cancelledAt
      ]);
      
      // Insert order items
      for (const item of order.items) {
        await client.query(`
          INSERT INTO order_items (
            order_item_id, order_id, product_id, product_name, sku,
            quantity, unit_price, subtotal, discount, tax, total
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          item.orderItemId, order.orderId, item.productId, item.productName,
          item.sku, item.quantity, item.unitPrice, item.subtotal,
          item.discount, item.tax, item.total
        ]);
      }
      
      if (i % 1000 === 0) console.log(`  Inserted ${i} orders`);
    }
    
    await client.query('COMMIT');
    console.log('Successfully inserted all orders');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    console.log('Starting PostgreSQL data seeding...');
    
    // Generate data
    const customers = generateCustomers(
      parseInt(process.env.US_CUSTOMERS) || 10000,
      parseInt(process.env.UK_CUSTOMERS) || 5000,
      parseInt(process.env.EU_CUSTOMERS) || 5000
    );
    
    const products = generateProducts(2000);
    const orders = generateAllOrders(customers, products);
    
    // Insert data
    await insertCustomers(customers);
    await insertProducts(products);
    await insertOrders(orders);
    
    console.log('PostgreSQL seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding PostgreSQL:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();