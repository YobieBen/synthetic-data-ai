import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { generateCustomers } from '../generators/customer-generator.js';
import { generateProducts } from '../generators/product-generator.js';
import { generateAllOrders } from '../generators/order-generator.js';
import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/synthetic_ecommerce';

async function seedCustomerDocuments(db, customers) {
  console.log('Seeding customer documents to MongoDB...');
  const collection = db.collection('customers');
  
  const documents = customers.map(customer => ({
    _id: customer.customerId,
    personalInfo: customer.personalInfo,
    addresses: customer.address,
    account: customer.account,
    financial: customer.financial,
    networkInfo: customer.networkInfo,
    preferences: customer.preferences,
    metadata: customer.metadata,
    activityLog: generateActivityLog(),
    supportTickets: generateSupportTickets(),
    wishlist: generateWishlist(),
    reviews: generateCustomerReviews(),
    loyaltyProgram: generateLoyaltyProgram(customer),
    recommendations: generateRecommendations(),
    searchHistory: generateSearchHistory(),
    browsingHistory: generateBrowsingHistory(),
    notifications: generateNotifications(),
    createdAt: customer.account.createdAt,
    updatedAt: new Date()
  }));
  
  await collection.insertMany(documents);
  console.log(`Inserted ${documents.length} customer documents`);
}

async function seedProductDocuments(db, products) {
  console.log('Seeding product documents to MongoDB...');
  const collection = db.collection('products');
  
  const documents = products.map(product => ({
    _id: product.productId,
    ...product,
    specifications: generateSpecifications(product.category),
    variants: generateProductVariants(product),
    relatedProducts: faker.helpers.arrayElements(products.map(p => p.productId), { min: 3, max: 8 }),
    questions: generateProductQuestions(),
    supplierInfo: generateSupplierInfo(),
    warehouseLocations: generateWarehouseLocations(),
    priceHistory: generatePriceHistory(product.pricing.basePrice),
    stockHistory: generateStockHistory(),
    returnInfo: {
      returnRate: faker.number.float({ min: 0, max: 0.15, precision: 0.001 }),
      commonReasons: faker.helpers.arrayElements(['Defective', 'Not as described', 'Wrong item', 'Changed mind', 'Better price found'], { min: 1, max: 3 })
    }
  }));
  
  await collection.insertMany(documents);
  console.log(`Inserted ${documents.length} product documents`);
}

async function seedOrderDocuments(db, orders) {
  console.log('Seeding order documents to MongoDB...');
  const collection = db.collection('orders');
  
  const documents = orders.map(order => ({
    _id: order.orderId,
    ...order,
    fulfillment: generateFulfillmentDetails(order),
    customerService: generateCustomerServiceInteractions(),
    refunds: order.status === 'refunded' ? generateRefundDetails(order) : null,
    analytics: {
      acquisitionChannel: faker.helpers.arrayElement(['organic', 'paid_search', 'social', 'email', 'direct']),
      deviceInfo: {
        type: order.metadata.deviceType,
        browser: faker.internet.userAgent(),
        os: faker.helpers.arrayElement(['Windows', 'macOS', 'iOS', 'Android', 'Linux'])
      },
      sessionDuration: faker.number.int({ min: 60, max: 3600 }),
      pageViews: faker.number.int({ min: 3, max: 50 }),
      cartAbandoned: false
    }
  }));
  
  await collection.insertMany(documents);
  console.log(`Inserted ${documents.length} order documents`);
}

async function seedAnalyticsDocuments(db) {
  console.log('Seeding analytics documents to MongoDB...');
  const collection = db.collection('analytics');
  
  const documents = [];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 90);
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    documents.push({
      _id: uuidv4(),
      date: new Date(d),
      metrics: {
        visitors: faker.number.int({ min: 5000, max: 20000 }),
        uniqueVisitors: faker.number.int({ min: 3000, max: 15000 }),
        pageViews: faker.number.int({ min: 15000, max: 60000 }),
        bounceRate: faker.number.float({ min: 0.2, max: 0.6, precision: 0.01 }),
        avgSessionDuration: faker.number.int({ min: 120, max: 600 }),
        conversions: faker.number.int({ min: 50, max: 500 }),
        conversionRate: faker.number.float({ min: 0.01, max: 0.05, precision: 0.001 }),
        revenue: faker.number.float({ min: 5000, max: 50000, precision: 0.01 }),
        avgOrderValue: faker.number.float({ min: 50, max: 500, precision: 0.01 })
      },
      topProducts: faker.helpers.arrayElements(Array.from({length: 20}, () => ({
        productId: uuidv4(),
        views: faker.number.int({ min: 100, max: 1000 }),
        purchases: faker.number.int({ min: 10, max: 100 })
      })), 10),
      trafficSources: {
        organic: faker.number.float({ min: 0.2, max: 0.4, precision: 0.01 }),
        paid: faker.number.float({ min: 0.1, max: 0.3, precision: 0.01 }),
        social: faker.number.float({ min: 0.1, max: 0.2, precision: 0.01 }),
        email: faker.number.float({ min: 0.05, max: 0.15, precision: 0.01 }),
        direct: faker.number.float({ min: 0.15, max: 0.35, precision: 0.01 }),
        referral: faker.number.float({ min: 0.05, max: 0.15, precision: 0.01 })
      },
      deviceTypes: {
        desktop: faker.number.float({ min: 0.4, max: 0.6, precision: 0.01 }),
        mobile: faker.number.float({ min: 0.3, max: 0.5, precision: 0.01 }),
        tablet: faker.number.float({ min: 0.05, max: 0.15, precision: 0.01 })
      }
    });
  }
  
  await collection.insertMany(documents);
  console.log(`Inserted ${documents.length} analytics documents`);
}

function generateActivityLog() {
  const activities = [];
  const activityTypes = ['login', 'logout', 'view_product', 'add_to_cart', 'remove_from_cart', 'checkout', 'update_profile', 'change_password'];
  
  for (let i = 0; i < faker.number.int({ min: 10, max: 50 }); i++) {
    activities.push({
      timestamp: faker.date.recent({ days: 30 }),
      type: faker.helpers.arrayElement(activityTypes),
      details: faker.lorem.sentence(),
      ipAddress: faker.internet.ipv4()
    });
  }
  
  return activities;
}

function generateSupportTickets() {
  const tickets = [];
  const ticketCount = faker.number.int({ min: 0, max: 5 });
  
  for (let i = 0; i < ticketCount; i++) {
    tickets.push({
      ticketId: uuidv4(),
      subject: faker.lorem.sentence(),
      category: faker.helpers.arrayElement(['Order Issue', 'Product Question', 'Account', 'Shipping', 'Return', 'Technical']),
      priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'urgent']),
      status: faker.helpers.arrayElement(['open', 'in_progress', 'resolved', 'closed']),
      createdAt: faker.date.past({ years: 1 }),
      resolvedAt: faker.helpers.maybe(() => faker.date.recent({ days: 7 }), { probability: 0.7 }),
      messages: faker.number.int({ min: 1, max: 10 }),
      satisfactionRating: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 5 }), { probability: 0.6 })
    });
  }
  
  return tickets;
}

function generateWishlist() {
  const items = [];
  const itemCount = faker.number.int({ min: 0, max: 20 });
  
  for (let i = 0; i < itemCount; i++) {
    items.push({
      productId: uuidv4(),
      addedAt: faker.date.past({ years: 1 }),
      priority: faker.number.int({ min: 1, max: 5 }),
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 })
    });
  }
  
  return items;
}

function generateCustomerReviews() {
  const reviews = [];
  const reviewCount = faker.number.int({ min: 0, max: 15 });
  
  for (let i = 0; i < reviewCount; i++) {
    reviews.push({
      productId: uuidv4(),
      orderId: uuidv4(),
      rating: faker.number.int({ min: 1, max: 5 }),
      title: faker.lorem.sentence(5),
      comment: faker.lorem.paragraph(),
      helpful: faker.number.int({ min: 0, max: 50 }),
      notHelpful: faker.number.int({ min: 0, max: 10 }),
      verified: true,
      createdAt: faker.date.past({ years: 2 })
    });
  }
  
  return reviews;
}

function generateLoyaltyProgram(customer) {
  return {
    tier: customer.account.accountTier,
    points: faker.number.int({ min: 0, max: 10000 }),
    lifetimePoints: faker.number.int({ min: 0, max: 50000 }),
    memberSince: customer.account.createdAt,
    benefits: faker.helpers.arrayElements(['free_shipping', 'early_access', 'exclusive_discounts', 'birthday_bonus', 'double_points'], { min: 1, max: 4 }),
    nextTierProgress: faker.number.float({ min: 0, max: 1, precision: 0.01 })
  };
}

function generateRecommendations() {
  return {
    products: Array.from({length: faker.number.int({ min: 5, max: 15 })}, () => uuidv4()),
    categories: faker.helpers.arrayElements(['Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports'], { min: 2, max: 4 }),
    lastUpdated: faker.date.recent({ days: 7 })
  };
}

function generateSearchHistory() {
  const searches = [];
  const searchCount = faker.number.int({ min: 0, max: 30 });
  
  for (let i = 0; i < searchCount; i++) {
    searches.push({
      query: faker.commerce.product(),
      timestamp: faker.date.recent({ days: 30 }),
      resultsCount: faker.number.int({ min: 0, max: 100 }),
      clickedResult: faker.helpers.maybe(() => uuidv4(), { probability: 0.7 })
    });
  }
  
  return searches;
}

function generateBrowsingHistory() {
  const history = [];
  const historyCount = faker.number.int({ min: 10, max: 100 });
  
  for (let i = 0; i < historyCount; i++) {
    history.push({
      productId: uuidv4(),
      timestamp: faker.date.recent({ days: 30 }),
      duration: faker.number.int({ min: 5, max: 300 }),
      source: faker.helpers.arrayElement(['search', 'category', 'recommendation', 'direct', 'email'])
    });
  }
  
  return history;
}

function generateNotifications() {
  const notifications = [];
  const notificationCount = faker.number.int({ min: 0, max: 20 });
  
  for (let i = 0; i < notificationCount; i++) {
    notifications.push({
      id: uuidv4(),
      type: faker.helpers.arrayElement(['order_update', 'promotion', 'price_drop', 'back_in_stock', 'reminder']),
      title: faker.lorem.sentence(5),
      message: faker.lorem.sentence(),
      read: faker.datatype.boolean(0.7),
      createdAt: faker.date.recent({ days: 14 })
    });
  }
  
  return notifications;
}

function generateSpecifications(category) {
  const specs = {};
  
  if (category === 'Electronics') {
    specs.processor = faker.helpers.arrayElement(['Intel i5', 'Intel i7', 'AMD Ryzen 5', 'AMD Ryzen 7']);
    specs.memory = faker.helpers.arrayElement(['8GB', '16GB', '32GB']);
    specs.storage = faker.helpers.arrayElement(['256GB SSD', '512GB SSD', '1TB SSD']);
    specs.display = faker.helpers.arrayElement(['13.3"', '15.6"', '17.3"']);
  } else if (category === 'Clothing') {
    specs.fabric = faker.helpers.arrayElement(['Cotton', 'Polyester', 'Wool', 'Silk']);
    specs.care = faker.helpers.arrayElement(['Machine wash', 'Hand wash', 'Dry clean only']);
    specs.fit = faker.helpers.arrayElement(['Regular', 'Slim', 'Relaxed']);
  }
  
  return specs;
}

function generateProductVariants(product) {
  const variants = [];
  const variantCount = faker.number.int({ min: 0, max: 5 });
  
  for (let i = 0; i < variantCount; i++) {
    variants.push({
      variantId: uuidv4(),
      name: `${product.name} - Variant ${i + 1}`,
      sku: `${product.sku}-V${i + 1}`,
      price: product.pricing.basePrice * faker.number.float({ min: 0.9, max: 1.2, precision: 0.01 }),
      attributes: {
        color: faker.color.human(),
        size: faker.helpers.arrayElement(['S', 'M', 'L', 'XL'])
      },
      stock: faker.number.int({ min: 0, max: 100 })
    });
  }
  
  return variants;
}

function generateProductQuestions() {
  const questions = [];
  const questionCount = faker.number.int({ min: 0, max: 10 });
  
  for (let i = 0; i < questionCount; i++) {
    questions.push({
      questionId: uuidv4(),
      question: faker.lorem.sentence().replace('.', '?'),
      askedBy: faker.person.fullName(),
      askedAt: faker.date.past({ years: 1 }),
      answer: faker.helpers.maybe(() => ({
        text: faker.lorem.paragraph(),
        answeredBy: 'Customer Service',
        answeredAt: faker.date.recent({ days: 7 })
      }), { probability: 0.8 })
    });
  }
  
  return questions;
}

function generateSupplierInfo() {
  return {
    supplierId: uuidv4(),
    name: faker.company.name(),
    country: faker.location.countryCode(),
    leadTime: faker.number.int({ min: 7, max: 30 }),
    minOrderQuantity: faker.number.int({ min: 10, max: 1000 }),
    reliability: faker.number.float({ min: 0.8, max: 1, precision: 0.01 })
  };
}

function generateWarehouseLocations() {
  const locations = ['US-East', 'US-West', 'US-Central', 'UK-London', 'EU-Berlin', 'EU-Paris', 'Asia-Tokyo'];
  return faker.helpers.arrayElements(locations, { min: 1, max: 3 }).map(location => ({
    location,
    quantity: faker.number.int({ min: 0, max: 500 }),
    reserved: faker.number.int({ min: 0, max: 50 })
  }));
}

function generatePriceHistory(basePrice) {
  const history = [];
  const historyCount = faker.number.int({ min: 5, max: 20 });
  
  for (let i = 0; i < historyCount; i++) {
    history.push({
      price: basePrice * faker.number.float({ min: 0.8, max: 1.3, precision: 0.01 }),
      date: faker.date.past({ years: 1 }),
      reason: faker.helpers.arrayElement(['Regular update', 'Sale', 'Promotion', 'Cost increase', 'Competition'])
    });
  }
  
  return history.sort((a, b) => a.date - b.date);
}

function generateStockHistory() {
  const history = [];
  const historyCount = faker.number.int({ min: 5, max: 15 });
  
  for (let i = 0; i < historyCount; i++) {
    history.push({
      date: faker.date.past({ years: 1 }),
      quantity: faker.number.int({ min: 0, max: 1000 }),
      type: faker.helpers.arrayElement(['restock', 'sale', 'return', 'adjustment']),
      reason: faker.lorem.sentence()
    });
  }
  
  return history.sort((a, b) => a.date - b.date);
}

function generateFulfillmentDetails(order) {
  return {
    warehouse: faker.helpers.arrayElement(['US-East', 'US-West', 'US-Central', 'UK-London', 'EU-Berlin']),
    packager: faker.person.fullName(),
    packingSlip: uuidv4(),
    weight: faker.number.float({ min: 0.5, max: 20, precision: 0.1 }),
    dimensions: {
      length: faker.number.int({ min: 10, max: 50 }),
      width: faker.number.int({ min: 10, max: 40 }),
      height: faker.number.int({ min: 5, max: 30 })
    },
    shippingLabel: uuidv4()
  };
}

function generateCustomerServiceInteractions() {
  const interactions = [];
  const interactionCount = faker.number.int({ min: 0, max: 3 });
  
  for (let i = 0; i < interactionCount; i++) {
    interactions.push({
      date: faker.date.recent({ days: 30 }),
      type: faker.helpers.arrayElement(['email', 'phone', 'chat']),
      agent: faker.person.fullName(),
      subject: faker.lorem.sentence(),
      resolved: faker.datatype.boolean(0.9),
      satisfactionScore: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 5 }), { probability: 0.7 })
    });
  }
  
  return interactions;
}

function generateRefundDetails(order) {
  return {
    refundId: uuidv4(),
    amount: order.totals.total,
    reason: faker.helpers.arrayElement(['Defective product', 'Not as described', 'Changed mind', 'Damaged in shipping']),
    processedAt: faker.date.recent({ days: 7 }),
    method: faker.helpers.arrayElement(['Original payment method', 'Store credit'])
  };
}

async function main() {
  const client = new MongoClient(uri);
  
  try {
    console.log('Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('synthetic_ecommerce');
    
    console.log('Starting MongoDB data seeding...');
    
    // Generate data
    const customers = generateCustomers(5000, 2500, 2500);
    const products = generateProducts(1000);
    const orders = generateAllOrders(customers.slice(0, 2000), products);
    
    // Seed collections
    await seedCustomerDocuments(db, customers);
    await seedProductDocuments(db, products);
    await seedOrderDocuments(db, orders);
    await seedAnalyticsDocuments(db);
    
    // Create indexes
    console.log('Creating indexes...');
    await db.collection('customers').createIndex({ 'personalInfo.email': 1 });
    await db.collection('customers').createIndex({ 'account.username': 1 });
    await db.collection('products').createIndex({ sku: 1 });
    await db.collection('products').createIndex({ category: 1, subcategory: 1 });
    await db.collection('orders').createIndex({ customerId: 1 });
    await db.collection('orders').createIndex({ orderNumber: 1 });
    await db.collection('orders').createIndex({ status: 1 });
    await db.collection('analytics').createIndex({ date: 1 });
    
    console.log('MongoDB seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding MongoDB:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();