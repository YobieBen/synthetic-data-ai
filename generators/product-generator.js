import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

const PRODUCT_CATEGORIES = [
  { name: 'Electronics', subcategories: ['Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Smart Home', 'Cameras'] },
  { name: 'Clothing', subcategories: ['Men\'s', 'Women\'s', 'Kids', 'Shoes', 'Accessories', 'Sportswear'] },
  { name: 'Home & Garden', subcategories: ['Furniture', 'Kitchen', 'Bedding', 'Decor', 'Garden Tools', 'Lighting'] },
  { name: 'Books', subcategories: ['Fiction', 'Non-Fiction', 'Educational', 'Comics', 'E-books', 'Audiobooks'] },
  { name: 'Sports & Outdoors', subcategories: ['Fitness', 'Camping', 'Cycling', 'Water Sports', 'Team Sports', 'Winter Sports'] },
  { name: 'Beauty & Health', subcategories: ['Skincare', 'Makeup', 'Hair Care', 'Supplements', 'Personal Care', 'Medical'] },
  { name: 'Toys & Games', subcategories: ['Board Games', 'Video Games', 'Puzzles', 'Action Figures', 'Educational Toys', 'Outdoor Toys'] },
  { name: 'Food & Beverages', subcategories: ['Snacks', 'Beverages', 'Organic', 'International', 'Specialty', 'Pet Food'] }
];

const BRANDS = [
  'TechPro', 'StyleMax', 'HomeComfort', 'SportElite', 'BeautyGlow', 'KidsFun', 'GourmetChoice',
  'EcoFriendly', 'LuxuryLine', 'BudgetSmart', 'ProGrade', 'UrbanTrend', 'NaturePlus', 'InnovateTech',
  'ClassicStyle', 'ModernLiving', 'ActiveLife', 'PureBeauty', 'SmartKids', 'TasteWorld'
];

function generateProductName(category, subcategory) {
  const adjectives = ['Premium', 'Professional', 'Ultra', 'Smart', 'Eco', 'Deluxe', 'Essential', 'Advanced', 'Classic', 'Modern'];
  const materials = ['Carbon Fiber', 'Stainless Steel', 'Organic Cotton', 'Bamboo', 'Leather', 'Ceramic', 'Glass', 'Aluminum'];
  
  const adjective = faker.helpers.arrayElement(adjectives);
  const material = faker.helpers.maybe(() => faker.helpers.arrayElement(materials), { probability: 0.3 });
  const productType = faker.commerce.product();
  
  return material ? `${adjective} ${material} ${productType}` : `${adjective} ${productType}`;
}

function generateSKU(category, index) {
  const categoryCode = category.substring(0, 3).toUpperCase();
  const randomPart = faker.string.alphanumeric(5).toUpperCase();
  return `${categoryCode}-${randomPart}-${index.toString().padStart(4, '0')}`;
}

function generateProductImages(productName, count = 3) {
  const images = [];
  for (let i = 0; i < count; i++) {
    images.push({
      url: `https://picsum.photos/seed/${faker.string.alphanumeric(10)}/800/600`,
      alt: `${productName} - Image ${i + 1}`,
      isPrimary: i === 0
    });
  }
  return images;
}

function generateProductReviews(maxReviews = 10) {
  const reviewCount = faker.number.int({ min: 0, max: maxReviews });
  const reviews = [];
  let totalRating = 0;
  
  for (let i = 0; i < reviewCount; i++) {
    const rating = faker.number.int({ min: 1, max: 5 });
    totalRating += rating;
    reviews.push({
      reviewId: uuidv4(),
      rating,
      title: faker.lorem.sentence(5),
      comment: faker.lorem.paragraph(),
      author: faker.person.fullName(),
      date: faker.date.past({ years: 2 }),
      verified: faker.datatype.boolean(0.8),
      helpful: faker.number.int({ min: 0, max: 100 }),
      notHelpful: faker.number.int({ min: 0, max: 20 })
    });
  }
  
  return {
    count: reviewCount,
    averageRating: reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : 0,
    reviews: reviews.slice(0, 3)
  };
}

export function generateProduct(index = 0) {
  const category = faker.helpers.arrayElement(PRODUCT_CATEGORIES);
  const subcategory = faker.helpers.arrayElement(category.subcategories);
  const productName = generateProductName(category.name, subcategory);
  const basePrice = faker.number.float({ min: 9.99, max: 2999.99, precision: 0.01 });
  const discount = faker.helpers.maybe(() => faker.number.int({ min: 5, max: 50 }), { probability: 0.3 });
  const salePrice = discount ? basePrice * (1 - discount / 100) : basePrice;
  
  return {
    productId: uuidv4(),
    sku: generateSKU(category.name, index),
    name: productName,
    description: faker.commerce.productDescription(),
    category: category.name,
    subcategory,
    brand: faker.helpers.arrayElement(BRANDS),
    pricing: {
      basePrice,
      salePrice: Number(salePrice.toFixed(2)),
      discount,
      currency: 'USD'
    },
    inventory: {
      inStock: faker.datatype.boolean(0.85),
      quantity: faker.number.int({ min: 0, max: 500 }),
      warehouse: faker.helpers.arrayElement(['US-East', 'US-West', 'US-Central', 'UK-London', 'EU-Berlin']),
      reorderLevel: faker.number.int({ min: 10, max: 50 }),
      reorderQuantity: faker.number.int({ min: 100, max: 500 })
    },
    attributes: {
      weight: `${faker.number.float({ min: 0.1, max: 50, precision: 0.1 })} kg`,
      dimensions: {
        length: faker.number.int({ min: 5, max: 100 }),
        width: faker.number.int({ min: 5, max: 100 }),
        height: faker.number.int({ min: 5, max: 100 }),
        unit: 'cm'
      },
      color: faker.helpers.maybe(() => faker.color.human(), { probability: 0.7 }),
      size: faker.helpers.maybe(() => faker.helpers.arrayElement(['XS', 'S', 'M', 'L', 'XL', 'XXL']), { probability: 0.5 }),
      material: faker.helpers.maybe(() => faker.commerce.productMaterial(), { probability: 0.6 })
    },
    images: generateProductImages(productName),
    tags: faker.helpers.arrayElements(['bestseller', 'new-arrival', 'limited-edition', 'eco-friendly', 'premium', 'sale', 'trending'], { min: 0, max: 3 }),
    reviews: generateProductReviews(),
    seo: {
      metaTitle: `${productName} | Best ${subcategory} Online`,
      metaDescription: faker.lorem.sentence(15),
      keywords: faker.helpers.arrayElements([productName.toLowerCase(), category.name.toLowerCase(), subcategory.toLowerCase(), 'online', 'buy', 'best', 'cheap', 'quality'], { min: 3, max: 6 })
    },
    timestamps: {
      createdAt: faker.date.past({ years: 2 }),
      updatedAt: faker.date.recent({ days: 30 }),
      lastRestocked: faker.date.recent({ days: 60 })
    }
  };
}

export function generateProducts(count = 1000) {
  const products = [];
  console.log(`Generating ${count} products...`);
  
  for (let i = 0; i < count; i++) {
    products.push(generateProduct(i));
    if (i % 100 === 0) console.log(`  Generated ${i} products`);
  }
  
  return products;
}