import fs from 'fs/promises';
import path from 'path';
import { generateCustomers } from '../generators/customer-generator.js';
import { generateProducts } from '../generators/product-generator.js';
import { generateAllOrders } from '../generators/order-generator.js';
import dotenv from 'dotenv';

dotenv.config();

async function ensureDataDirectory() {
  const dataDir = path.join(process.cwd(), 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

async function main() {
  try {
    console.log('='.repeat(60));
    console.log('SYNTHETIC DATA GENERATION FOR AI EXPERIMENTS');
    console.log('='.repeat(60));
    console.log('\n⚠️  WARNING: Generating 100% SYNTHETIC data');
    console.log('This data is for AI/ML experiments ONLY\n');
    
    await ensureDataDirectory();
    
    // Generate customers
    console.log('Phase 1: Generating synthetic customers...');
    const customers = generateCustomers(
      parseInt(process.env.US_CUSTOMERS) || 10000,
      parseInt(process.env.UK_CUSTOMERS) || 5000,
      parseInt(process.env.EU_CUSTOMERS) || 5000
    );
    
    // Save customers to JSON
    console.log('Saving customer data...');
    await fs.writeFile(
      path.join('data', 'customers.json'),
      JSON.stringify(customers, null, 2)
    );
    console.log(`✓ Saved ${customers.length} synthetic customers to data/customers.json`);
    
    // Generate products
    console.log('\nPhase 2: Generating synthetic products...');
    const products = generateProducts(2000);
    
    // Save products to JSON
    console.log('Saving product data...');
    await fs.writeFile(
      path.join('data', 'products.json'),
      JSON.stringify(products, null, 2)
    );
    console.log(`✓ Saved ${products.length} synthetic products to data/products.json`);
    
    // Generate orders
    console.log('\nPhase 3: Generating synthetic order history...');
    const orders = generateAllOrders(customers, products);
    
    // Save orders to JSON
    console.log('Saving order data...');
    await fs.writeFile(
      path.join('data', 'orders.json'),
      JSON.stringify(orders, null, 2)
    );
    console.log(`✓ Saved ${orders.length} synthetic orders to data/orders.json`);
    
    // Generate summary statistics
    const stats = {
      generated_at: new Date().toISOString(),
      warning: 'ALL DATA IS 100% SYNTHETIC - FOR AI EXPERIMENTS ONLY',
      totals: {
        customers: customers.length,
        products: products.length,
        orders: orders.length,
        us_customers: customers.filter(c => c.address.billing.countryCode === 'US').length,
        uk_customers: customers.filter(c => c.address.billing.countryCode === 'GB').length,
        eu_customers: customers.filter(c => !['US', 'GB'].includes(c.address.billing.countryCode)).length
      },
      data_characteristics: {
        customer_tiers: {
          basic: customers.filter(c => c.account.accountTier === 'basic').length,
          premium: customers.filter(c => c.account.accountTier === 'premium').length,
          vip: customers.filter(c => c.account.accountTier === 'vip').length
        },
        order_statuses: {
          pending: orders.filter(o => o.status === 'pending').length,
          processing: orders.filter(o => o.status === 'processing').length,
          confirmed: orders.filter(o => o.status === 'confirmed').length,
          shipped: orders.filter(o => o.status === 'shipped').length,
          delivered: orders.filter(o => o.status === 'delivered').length,
          cancelled: orders.filter(o => o.status === 'cancelled').length,
          refunded: orders.filter(o => o.status === 'refunded').length
        },
        product_categories: products.reduce((acc, p) => {
          acc[p.category] = (acc[p.category] || 0) + 1;
          return acc;
        }, {})
      }
    };
    
    await fs.writeFile(
      path.join('data', 'generation-stats.json'),
      JSON.stringify(stats, null, 2)
    );
    
    console.log('\n' + '='.repeat(60));
    console.log('SYNTHETIC DATA GENERATION COMPLETE');
    console.log('='.repeat(60));
    console.log('\nSummary:');
    console.log(`  • Total Customers: ${stats.totals.customers.toLocaleString()}`);
    console.log(`    - US: ${stats.totals.us_customers.toLocaleString()}`);
    console.log(`    - UK: ${stats.totals.uk_customers.toLocaleString()}`);
    console.log(`    - EU: ${stats.totals.eu_customers.toLocaleString()}`);
    console.log(`  • Total Products: ${stats.totals.products.toLocaleString()}`);
    console.log(`  • Total Orders: ${stats.totals.orders.toLocaleString()}`);
    console.log('\nFiles created in ./data directory:');
    console.log('  • customers.json');
    console.log('  • products.json');
    console.log('  • orders.json');
    console.log('  • generation-stats.json');
    console.log('\n🚨 Remember: This is 100% synthetic data for AI experiments only!');
    
  } catch (error) {
    console.error('Error generating synthetic data:', error);
    process.exit(1);
  }
}

main();