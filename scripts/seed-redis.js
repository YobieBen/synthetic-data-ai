import { createClient } from 'redis';
import dotenv from 'dotenv';
import { generateCustomers } from '../generators/customer-generator.js';
import { v4 as uuidv4 } from 'uuid';
import { faker } from '@faker-js/faker';

dotenv.config();

const redis = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

async function seedSessionData(customers) {
  console.log('Seeding session data to Redis...');
  
  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i];
    const isActive = faker.datatype.boolean(0.3);
    
    if (isActive) {
      const sessionId = uuidv4();
      const sessionData = {
        customerId: customer.customerId,
        email: customer.personalInfo.email,
        username: customer.account.username,
        ipAddress: customer.networkInfo.currentIP,
        userAgent: faker.internet.userAgent(),
        loginTime: Date.now(),
        lastActivity: Date.now(),
        pageViews: faker.number.int({ min: 1, max: 50 }),
        cart: generateCartItems(),
        preferences: {
          theme: faker.helpers.arrayElement(['light', 'dark', 'auto']),
          language: customer.preferences.language,
          currency: customer.financial.currency
        }
      };
      
      // Store session with TTL of 24 hours
      await redis.setEx(
        `session:${sessionId}`,
        86400,
        JSON.stringify(sessionData)
      );
      
      // Store user-to-session mapping
      await redis.setEx(
        `user:session:${customer.customerId}`,
        86400,
        sessionId
      );
      
      // Add to active sessions set
      await redis.sAdd('active:sessions', sessionId);
    }
    
    if (i % 1000 === 0) console.log(`  Processed ${i} customers`);
  }
}

async function seedCacheData(customers) {
  console.log('Seeding cache data to Redis...');
  
  for (let i = 0; i < Math.min(1000, customers.length); i++) {
    const customer = customers[i];
    
    // Cache frequently accessed customer data
    const cacheKey = `cache:customer:${customer.customerId}`;
    const cacheData = {
      customerId: customer.customerId,
      name: customer.personalInfo.fullName,
      email: customer.personalInfo.email,
      tier: customer.account.accountTier,
      creditLimit: customer.financial.creditLimit,
      currentBalance: customer.financial.currentBalance,
      lastLogin: customer.account.lastLoginAt
    };
    
    await redis.setEx(cacheKey, 3600, JSON.stringify(cacheData));
    
    // Store customer preferences
    await redis.hSet(`preferences:${customer.customerId}`, {
      theme: faker.helpers.arrayElement(['light', 'dark']),
      notifications: faker.datatype.boolean().toString(),
      newsletter: customer.preferences.newsletterSubscribed.toString(),
      language: customer.preferences.language,
      timezone: customer.preferences.timezone
    });
  }
}

async function seedRateLimitData(customers) {
  console.log('Seeding rate limit data to Redis...');
  
  for (let i = 0; i < Math.min(500, customers.length); i++) {
    const customer = customers[i];
    const ip = customer.networkInfo.currentIP;
    
    // API rate limiting
    const apiCalls = faker.number.int({ min: 0, max: 95 });
    await redis.setEx(
      `ratelimit:api:${ip}`,
      3600,
      apiCalls.toString()
    );
    
    // Login attempt tracking
    if (faker.datatype.boolean(0.1)) {
      const attempts = faker.number.int({ min: 1, max: 5 });
      await redis.setEx(
        `login:attempts:${customer.personalInfo.email}`,
        900,
        attempts.toString()
      );
    }
    
    // Password reset tokens
    if (faker.datatype.boolean(0.05)) {
      const token = faker.string.alphanumeric(32);
      await redis.setEx(
        `reset:token:${token}`,
        3600,
        customer.customerId
      );
    }
  }
}

async function seedAnalyticsData() {
  console.log('Seeding analytics data to Redis...');
  
  // Real-time metrics
  const metrics = {
    activeUsers: faker.number.int({ min: 100, max: 1000 }),
    pageViews: faker.number.int({ min: 5000, max: 50000 }),
    conversions: faker.number.int({ min: 10, max: 100 }),
    revenue: faker.number.float({ min: 10000, max: 100000, precision: 0.01 }),
    avgResponseTime: faker.number.int({ min: 50, max: 500 }),
    errorRate: faker.number.float({ min: 0, max: 5, precision: 0.01 })
  };
  
  await redis.hSet('metrics:realtime', metrics);
  
  // Trending products (sorted set)
  for (let i = 0; i < 20; i++) {
    const productId = uuidv4();
    const score = faker.number.int({ min: 100, max: 10000 });
    await redis.zAdd('trending:products', { score, value: productId });
  }
  
  // Popular search terms
  const searchTerms = ['laptop', 'phone', 'shoes', 'watch', 'headphones', 'tablet', 'camera', 'book', 'game', 'toy'];
  for (const term of searchTerms) {
    const count = faker.number.int({ min: 100, max: 5000 });
    await redis.zAdd('search:popular', { score: count, value: term });
  }
  
  // Geographic distribution
  const countries = ['US', 'UK', 'DE', 'FR', 'IT', 'ES', 'NL', 'PL', 'SE', 'DK'];
  for (const country of countries) {
    const users = faker.number.int({ min: 500, max: 5000 });
    await redis.hSet('geo:distribution', country, users.toString());
  }
}

async function seedQueueData() {
  console.log('Seeding queue data to Redis...');
  
  // Email queue
  for (let i = 0; i < 50; i++) {
    const emailJob = {
      id: uuidv4(),
      type: faker.helpers.arrayElement(['welcome', 'order_confirmation', 'shipping', 'newsletter']),
      to: faker.internet.email(),
      subject: faker.lorem.sentence(),
      priority: faker.number.int({ min: 1, max: 10 }),
      createdAt: Date.now()
    };
    await redis.lPush('queue:email', JSON.stringify(emailJob));
  }
  
  // Processing queue
  for (let i = 0; i < 20; i++) {
    const job = {
      id: uuidv4(),
      type: faker.helpers.arrayElement(['image_resize', 'pdf_generation', 'data_export', 'report_generation']),
      status: 'pending',
      createdAt: Date.now()
    };
    await redis.lPush('queue:processing', JSON.stringify(job));
  }
}

function generateCartItems() {
  const itemCount = faker.number.int({ min: 0, max: 10 });
  const items = [];
  
  for (let i = 0; i < itemCount; i++) {
    items.push({
      productId: uuidv4(),
      quantity: faker.number.int({ min: 1, max: 5 }),
      price: faker.number.float({ min: 9.99, max: 999.99, precision: 0.01 }),
      addedAt: faker.date.recent({ days: 7 })
    });
  }
  
  return items;
}

async function main() {
  try {
    console.log('Connecting to Redis...');
    await redis.connect();
    
    console.log('Starting Redis data seeding...');
    
    // Generate customers for session data
    const customers = generateCustomers(5000, 2500, 2500);
    
    await seedSessionData(customers);
    await seedCacheData(customers);
    await seedRateLimitData(customers);
    await seedAnalyticsData();
    await seedQueueData();
    
    // Set some feature flags
    await redis.hSet('features', {
      'new_checkout': 'true',
      'beta_search': 'false',
      'ai_recommendations': 'true',
      'social_login': 'true',
      'two_factor_auth': 'true'
    });
    
    console.log('Redis seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding Redis:', error);
    process.exit(1);
  } finally {
    await redis.quit();
  }
}

main();