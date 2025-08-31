import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

const ORDER_STATUSES = [
  { status: 'pending', weight: 10 },
  { status: 'processing', weight: 15 },
  { status: 'confirmed', weight: 20 },
  { status: 'shipped', weight: 30 },
  { status: 'delivered', weight: 20 },
  { status: 'cancelled', weight: 3 },
  { status: 'refunded', weight: 2 }
];

const SHIPPING_METHODS = [
  { name: 'Standard Shipping', days: '5-7', cost: 5.99 },
  { name: 'Express Shipping', days: '2-3', cost: 15.99 },
  { name: 'Next Day Delivery', days: '1', cost: 29.99 },
  { name: 'Economy Shipping', days: '7-14', cost: 3.99 }
];

const PAYMENT_STATUSES = ['pending', 'authorized', 'captured', 'failed', 'refunded'];

function generateOrderItems(products, minItems = 1, maxItems = 5) {
  const itemCount = faker.number.int({ min: minItems, max: maxItems });
  const selectedProducts = faker.helpers.arrayElements(products, itemCount);
  
  return selectedProducts.map(product => {
    const quantity = faker.number.int({ min: 1, max: 5 });
    const unitPrice = product.pricing.salePrice;
    const subtotal = unitPrice * quantity;
    
    return {
      orderItemId: uuidv4(),
      productId: product.productId,
      productName: product.name,
      sku: product.sku,
      quantity,
      unitPrice,
      subtotal: Number(subtotal.toFixed(2)),
      discount: product.pricing.discount || 0,
      tax: Number((subtotal * 0.08).toFixed(2)),
      total: Number((subtotal * 1.08).toFixed(2))
    };
  });
}

function generateShippingTracking(status) {
  if (!['shipped', 'delivered'].includes(status)) return null;
  
  const carriers = ['UPS', 'FedEx', 'USPS', 'DHL', 'Amazon Logistics'];
  const events = [];
  
  if (status === 'shipped' || status === 'delivered') {
    events.push({
      status: 'Order Placed',
      timestamp: faker.date.past({ days: 7 }),
      location: 'Online'
    });
    events.push({
      status: 'Package Picked Up',
      timestamp: faker.date.past({ days: 5 }),
      location: faker.location.city()
    });
    events.push({
      status: 'In Transit',
      timestamp: faker.date.past({ days: 3 }),
      location: faker.location.city()
    });
  }
  
  if (status === 'delivered') {
    events.push({
      status: 'Out for Delivery',
      timestamp: faker.date.past({ days: 1 }),
      location: faker.location.city()
    });
    events.push({
      status: 'Delivered',
      timestamp: faker.date.recent({ days: 1 }),
      location: 'Customer Address'
    });
  }
  
  return {
    carrier: faker.helpers.arrayElement(carriers),
    trackingNumber: faker.string.alphanumeric(20).toUpperCase(),
    estimatedDelivery: faker.date.future({ days: 7 }),
    events: events.sort((a, b) => a.timestamp - b.timestamp)
  };
}

function calculateOrderTotals(items, shippingCost) {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = items.reduce((sum, item) => sum + item.tax, 0);
  const discount = faker.helpers.maybe(() => faker.number.float({ min: 0, max: subtotal * 0.2, precision: 0.01 }), { probability: 0.3 }) || 0;
  const total = subtotal + tax + shippingCost - discount;
  
  return {
    subtotal: Number(subtotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    shipping: shippingCost,
    discount: Number(discount.toFixed(2)),
    total: Number(total.toFixed(2))
  };
}

export function generateOrder(customer, products, orderDate = null) {
  const status = faker.helpers.weightedArrayElement(ORDER_STATUSES);
  const shippingMethod = faker.helpers.arrayElement(SHIPPING_METHODS);
  const items = generateOrderItems(products);
  const totals = calculateOrderTotals(items, shippingMethod.cost);
  const createdDate = orderDate || faker.date.past({ years: 2 });
  
  return {
    orderId: uuidv4(),
    orderNumber: `ORD-${faker.string.numeric(8)}`,
    customerId: customer.customerId,
    customerEmail: customer.personalInfo.email,
    status,
    items,
    totals,
    payment: {
      method: faker.helpers.arrayElement(customer.financial.paymentMethods)?.type || 'credit_card',
      status: faker.helpers.arrayElement(PAYMENT_STATUSES),
      transactionId: uuidv4(),
      processorResponse: {
        code: faker.string.alphanumeric(6).toUpperCase(),
        message: 'Transaction approved'
      }
    },
    shipping: {
      method: shippingMethod.name,
      cost: shippingMethod.cost,
      estimatedDays: shippingMethod.days,
      address: customer.address.shipping,
      tracking: generateShippingTracking(status)
    },
    billing: {
      address: customer.address.billing
    },
    notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.2 }),
    metadata: {
      source: faker.helpers.arrayElement(['website', 'mobile_app', 'phone', 'in_store']),
      deviceType: faker.helpers.arrayElement(['desktop', 'mobile', 'tablet']),
      ipAddress: customer.networkInfo.currentIP,
      userAgent: faker.internet.userAgent(),
      sessionId: uuidv4(),
      affiliateCode: faker.helpers.maybe(() => faker.string.alphanumeric(8).toUpperCase(), { probability: 0.1 })
    },
    timestamps: {
      createdAt: createdDate,
      updatedAt: faker.date.between({ from: createdDate, to: new Date() }),
      confirmedAt: ['confirmed', 'shipped', 'delivered'].includes(status) ? faker.date.between({ from: createdDate, to: new Date() }) : null,
      shippedAt: ['shipped', 'delivered'].includes(status) ? faker.date.between({ from: createdDate, to: new Date() }) : null,
      deliveredAt: status === 'delivered' ? faker.date.recent({ days: 1 }) : null,
      cancelledAt: status === 'cancelled' ? faker.date.between({ from: createdDate, to: new Date() }) : null
    }
  };
}

export function generateOrderHistory(customer, products, minOrders = 0, maxOrders = 20) {
  const orderCount = faker.number.int({ min: minOrders, max: maxOrders });
  const orders = [];
  
  for (let i = 0; i < orderCount; i++) {
    const daysAgo = faker.number.int({ min: 1, max: 730 });
    const orderDate = new Date(Date.now() - (daysAgo * 24 * 60 * 60 * 1000));
    orders.push(generateOrder(customer, products, orderDate));
  }
  
  return orders.sort((a, b) => b.timestamps.createdAt - a.timestamps.createdAt);
}

export function generateAllOrders(customers, products) {
  const allOrders = [];
  console.log('Generating order history for customers...');
  
  customers.forEach((customer, index) => {
    const orders = generateOrderHistory(customer, products);
    allOrders.push(...orders);
    
    if (index % 1000 === 0) {
      console.log(`  Generated orders for ${index} customers (${allOrders.length} orders total)`);
    }
  });
  
  console.log(`Total orders generated: ${allOrders.length}`);
  return allOrders;
}