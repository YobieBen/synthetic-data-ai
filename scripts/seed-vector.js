import { QdrantClient } from '@qdrant/js-client-rest';
import dotenv from 'dotenv';
import { generateCustomers } from '../generators/customer-generator.js';
import { generateProducts } from '../generators/product-generator.js';
import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const client = new QdrantClient({
  host: process.env.QDRANT_HOST || 'localhost',
  port: process.env.QDRANT_PORT || 6333
});

// Generate mock embeddings (in production, use real embedding models)
function generateEmbedding(dimension = 384) {
  const embedding = [];
  for (let i = 0; i < dimension; i++) {
    embedding.push(faker.number.float({ min: -1, max: 1, precision: 0.0001 }));
  }
  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / magnitude);
}

async function createCollections() {
  console.log('Creating vector collections...');
  
  // Product embeddings collection
  try {
    await client.createCollection('products', {
      vectors: {
        size: 384,
        distance: 'Cosine'
      }
    });
    console.log('Created products collection');
  } catch (error) {
    console.log('Products collection might already exist');
  }
  
  // Customer embeddings collection
  try {
    await client.createCollection('customers', {
      vectors: {
        size: 384,
        distance: 'Cosine'
      }
    });
    console.log('Created customers collection');
  } catch (error) {
    console.log('Customers collection might already exist');
  }
  
  // Search queries collection
  try {
    await client.createCollection('search_queries', {
      vectors: {
        size: 384,
        distance: 'Cosine'
      }
    });
    console.log('Created search_queries collection');
  } catch (error) {
    console.log('Search queries collection might already exist');
  }
  
  // Reviews embeddings collection
  try {
    await client.createCollection('reviews', {
      vectors: {
        size: 768,
        distance: 'Cosine'
      }
    });
    console.log('Created reviews collection');
  } catch (error) {
    console.log('Reviews collection might already exist');
  }
}

async function seedProductEmbeddings(products) {
  console.log('Seeding product embeddings...');
  
  const points = products.map((product, index) => ({
    id: index,
    vector: generateEmbedding(384),
    payload: {
      productId: product.productId,
      name: product.name,
      category: product.category,
      subcategory: product.subcategory,
      brand: product.brand,
      price: product.pricing.salePrice,
      description: product.description,
      tags: product.tags,
      averageRating: product.reviews.averageRating,
      inStock: product.inventory.inStock,
      attributes: {
        color: product.attributes.color,
        size: product.attributes.size,
        material: product.attributes.material
      }
    }
  }));
  
  // Upload in batches
  const batchSize = 100;
  for (let i = 0; i < points.length; i += batchSize) {
    const batch = points.slice(i, i + batchSize);
    await client.upsert('products', {
      wait: true,
      points: batch
    });
    console.log(`  Uploaded ${Math.min(i + batchSize, points.length)} product embeddings`);
  }
}

async function seedCustomerEmbeddings(customers) {
  console.log('Seeding customer embeddings...');
  
  const points = customers.slice(0, 5000).map((customer, index) => ({
    id: index,
    vector: generateEmbedding(384),
    payload: {
      customerId: customer.customerId,
      segment: determineCustomerSegment(customer),
      accountTier: customer.account.accountTier,
      country: customer.address.billing.countryCode,
      creditLimit: customer.financial.creditLimit,
      riskLevel: customer.financial.riskLevel,
      preferences: {
        language: customer.preferences.language,
        newsletter: customer.preferences.newsletterSubscribed,
        marketingConsent: customer.preferences.marketingConsent
      },
      behavior: {
        lastLogin: customer.account.lastLoginAt,
        accountAge: Math.floor((Date.now() - new Date(customer.account.createdAt)) / (1000 * 60 * 60 * 24)),
        tags: customer.metadata.tags
      }
    }
  }));
  
  // Upload in batches
  const batchSize = 100;
  for (let i = 0; i < points.length; i += batchSize) {
    const batch = points.slice(i, i + batchSize);
    await client.upsert('customers', {
      wait: true,
      points: batch
    });
    console.log(`  Uploaded ${Math.min(i + batchSize, points.length)} customer embeddings`);
  }
}

async function seedSearchQueryEmbeddings() {
  console.log('Seeding search query embeddings...');
  
  const searchQueries = [
    'laptop computer fast processor',
    'running shoes comfortable',
    'organic food healthy',
    'smartphone camera quality',
    'winter jacket warm waterproof',
    'yoga mat non-slip',
    'coffee maker espresso',
    'gaming chair ergonomic',
    'bluetooth headphones noise cancelling',
    'electric toothbrush',
    'air purifier hepa filter',
    'standing desk adjustable',
    'smart watch fitness tracker',
    'protein powder whey',
    'hiking boots waterproof',
    'mechanical keyboard rgb',
    'wireless mouse gaming',
    'portable charger fast charging',
    'home security camera',
    'robot vacuum cleaner'
  ];
  
  const expandedQueries = [];
  
  // Generate variations of each query
  searchQueries.forEach(query => {
    for (let i = 0; i < 10; i++) {
      const variation = faker.helpers.arrayElements(query.split(' '), { min: 2, max: query.split(' ').length }).join(' ');
      expandedQueries.push({
        original: query,
        variation: variation,
        frequency: faker.number.int({ min: 10, max: 1000 })
      });
    }
  });
  
  const points = expandedQueries.map((query, index) => ({
    id: index,
    vector: generateEmbedding(384),
    payload: {
      queryId: uuidv4(),
      originalQuery: query.original,
      queryText: query.variation,
      frequency: query.frequency,
      clickThroughRate: faker.number.float({ min: 0.01, max: 0.5, precision: 0.001 }),
      conversionRate: faker.number.float({ min: 0.001, max: 0.1, precision: 0.0001 }),
      averagePosition: faker.number.float({ min: 1, max: 10, precision: 0.1 }),
      timestamp: faker.date.recent({ days: 30 })
    }
  }));
  
  await client.upsert('search_queries', {
    wait: true,
    points
  });
  
  console.log(`  Uploaded ${points.length} search query embeddings`);
}

async function seedReviewEmbeddings() {
  console.log('Seeding review embeddings...');
  
  const reviewTexts = [
    'Excellent product, highly recommend! Works exactly as described.',
    'Poor quality, broke after a week. Very disappointed.',
    'Good value for money. Some minor issues but overall satisfied.',
    'Amazing! Best purchase I have made this year.',
    'Average product. Nothing special but does the job.',
    'Terrible customer service. Product was fine but support was awful.',
    'Outstanding quality! Worth every penny.',
    'Not as described. Misleading product information.',
    'Fantastic! Exceeded all my expectations.',
    'Decent product but overpriced for what you get.'
  ];
  
  const reviews = [];
  
  for (let i = 0; i < 500; i++) {
    const baseReview = faker.helpers.arrayElement(reviewTexts);
    const sentiment = baseReview.includes('Excellent') || baseReview.includes('Amazing') || baseReview.includes('Outstanding') || baseReview.includes('Fantastic') ? 'positive' :
                     baseReview.includes('Poor') || baseReview.includes('Terrible') || baseReview.includes('Not as described') ? 'negative' : 'neutral';
    
    reviews.push({
      reviewId: uuidv4(),
      productId: uuidv4(),
      customerId: uuidv4(),
      text: baseReview + ' ' + faker.lorem.sentence(),
      rating: sentiment === 'positive' ? faker.number.int({ min: 4, max: 5 }) :
              sentiment === 'negative' ? faker.number.int({ min: 1, max: 2 }) :
              faker.number.int({ min: 3, max: 3 }),
      sentiment,
      helpful: faker.number.int({ min: 0, max: 100 }),
      verified: faker.datatype.boolean(0.8),
      date: faker.date.past({ years: 2 })
    });
  }
  
  const points = reviews.map((review, index) => ({
    id: index,
    vector: generateEmbedding(768),
    payload: review
  }));
  
  // Upload in batches
  const batchSize = 100;
  for (let i = 0; i < points.length; i += batchSize) {
    const batch = points.slice(i, i + batchSize);
    await client.upsert('reviews', {
      wait: true,
      points: batch
    });
    console.log(`  Uploaded ${Math.min(i + batchSize, points.length)} review embeddings`);
  }
}

function determineCustomerSegment(customer) {
  if (customer.account.accountTier === 'vip') return 'high_value';
  if (customer.financial.creditLimit >= 1500) return 'premium';
  if (customer.metadata.tags.includes('frequent_buyer')) return 'loyal';
  if (customer.metadata.tags.includes('bargain_hunter')) return 'price_sensitive';
  if (customer.metadata.tags.includes('new_customer')) return 'new';
  return 'regular';
}

async function createIndexes() {
  console.log('Creating vector indexes...');
  
  // Create payload indexes for filtering
  try {
    await client.createPayloadIndex('products', {
      field_name: 'category',
      field_schema: 'keyword'
    });
    
    await client.createPayloadIndex('products', {
      field_name: 'price',
      field_schema: 'float'
    });
    
    await client.createPayloadIndex('customers', {
      field_name: 'segment',
      field_schema: 'keyword'
    });
    
    await client.createPayloadIndex('customers', {
      field_name: 'country',
      field_schema: 'keyword'
    });
    
    await client.createPayloadIndex('reviews', {
      field_name: 'sentiment',
      field_schema: 'keyword'
    });
    
    await client.createPayloadIndex('reviews', {
      field_name: 'rating',
      field_schema: 'integer'
    });
    
    console.log('Created payload indexes');
  } catch (error) {
    console.log('Some indexes might already exist');
  }
}

async function main() {
  try {
    console.log('Starting Qdrant vector database seeding...');
    
    // Create collections
    await createCollections();
    
    // Generate data
    const products = generateProducts(1000);
    const customers = generateCustomers(5000, 2500, 2500);
    
    // Seed embeddings
    await seedProductEmbeddings(products);
    await seedCustomerEmbeddings(customers);
    await seedSearchQueryEmbeddings();
    await seedReviewEmbeddings();
    
    // Create indexes
    await createIndexes();
    
    // Print collection info
    const collections = await client.getCollections();
    console.log('\nVector collections created:');
    for (const collection of collections.collections) {
      const info = await client.getCollection(collection.name);
      console.log(`  - ${collection.name}: ${info.points_count} vectors`);
    }
    
    console.log('\nQdrant seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding Qdrant:', error);
    process.exit(1);
  }
}

main();