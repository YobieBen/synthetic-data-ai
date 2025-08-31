import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

const CREDIT_LIMITS = {
  US: [100, 500, 1000, 2000],
  UK: [80, 400, 800, 1600],
  EU: [90, 450, 900, 1800]
};

const EU_COUNTRIES = [
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'BE', name: 'Belgium' },
  { code: 'PL', name: 'Poland' },
  { code: 'SE', name: 'Sweden' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' }
];

function generateIPHistory(count = 5) {
  const history = [];
  const baseTime = Date.now();
  
  for (let i = 0; i < count; i++) {
    history.push({
      ip: faker.internet.ipv4(),
      timestamp: new Date(baseTime - (i * 86400000 * faker.number.int({ min: 1, max: 30 }))),
      userAgent: faker.internet.userAgent(),
      location: {
        city: faker.location.city(),
        country: faker.location.countryCode(),
        coordinates: {
          lat: faker.location.latitude(),
          lng: faker.location.longitude()
        }
      }
    });
  }
  
  return history;
}

function generateUSAddress() {
  faker.locale = 'en_US';
  return {
    street: faker.location.streetAddress(true),
    city: faker.location.city(),
    state: faker.location.state({ abbreviated: true }),
    postalCode: faker.location.zipCode(),
    country: 'United States',
    countryCode: 'US',
    coordinates: {
      lat: faker.location.latitude({ min: 24.5, max: 49.4 }),
      lng: faker.location.longitude({ min: -125, max: -66.9 })
    }
  };
}

function generateUKAddress() {
  faker.locale = 'en_GB';
  const ukCities = ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow', 'Liverpool', 'Bristol', 'Sheffield', 'Edinburgh', 'Cardiff'];
  const ukCounties = ['Greater London', 'West Midlands', 'Greater Manchester', 'West Yorkshire', 'Kent', 'Essex', 'Surrey', 'Hampshire', 'Lancashire', 'Norfolk'];
  
  return {
    street: faker.location.streetAddress(true),
    city: faker.helpers.arrayElement(ukCities),
    state: faker.helpers.arrayElement(ukCounties),
    postalCode: faker.location.zipCode('??# #??'),
    country: 'United Kingdom',
    countryCode: 'GB',
    coordinates: {
      lat: faker.location.latitude({ min: 50, max: 58 }),
      lng: faker.location.longitude({ min: -8, max: 2 })
    }
  };
}

function generateEUAddress() {
  const country = faker.helpers.arrayElement(EU_COUNTRIES);
  faker.locale = country.code === 'DE' ? 'de' : 
                  country.code === 'FR' ? 'fr' : 
                  country.code === 'IT' ? 'it' : 
                  country.code === 'ES' ? 'es' : 'en';
  
  return {
    street: faker.location.streetAddress(true),
    city: faker.location.city(),
    state: faker.location.state(),
    postalCode: faker.location.zipCode(),
    country: country.name,
    countryCode: country.code,
    coordinates: {
      lat: faker.location.latitude({ min: 36, max: 70 }),
      lng: faker.location.longitude({ min: -10, max: 40 })
    }
  };
}

function generatePaymentMethods(region) {
  const methods = [];
  const numCards = faker.number.int({ min: 1, max: 3 });
  
  for (let i = 0; i < numCards; i++) {
    methods.push({
      type: 'credit_card',
      brand: faker.helpers.arrayElement(['Visa', 'Mastercard', 'Amex', 'Discover']),
      last4: faker.finance.creditCardNumber('####'),
      expiryMonth: faker.number.int({ min: 1, max: 12 }),
      expiryYear: faker.number.int({ min: 2024, max: 2030 }),
      isDefault: i === 0
    });
  }
  
  if (faker.datatype.boolean(0.3)) {
    methods.push({
      type: 'paypal',
      email: faker.internet.email(),
      isDefault: methods.length === 0
    });
  }
  
  if (region === 'EU' && faker.datatype.boolean(0.4)) {
    methods.push({
      type: 'sepa',
      iban: faker.finance.iban(),
      bic: faker.finance.bic(),
      isDefault: methods.length === 0
    });
  }
  
  return methods;
}

export function generateCustomer(region = 'US', index = 0) {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const customerId = uuidv4();
  
  let address;
  let currency;
  let creditLimits;
  
  switch(region) {
    case 'UK':
      address = generateUKAddress();
      currency = 'GBP';
      creditLimits = CREDIT_LIMITS.UK;
      break;
    case 'EU':
      address = generateEUAddress();
      currency = 'EUR';
      creditLimits = CREDIT_LIMITS.EU;
      break;
    default:
      address = generateUSAddress();
      currency = 'USD';
      creditLimits = CREDIT_LIMITS.US;
  }
  
  const accountCreatedDate = faker.date.past({ years: 5 });
  const lastLoginDate = faker.date.recent({ days: 30 });
  
  return {
    customerId,
    personalInfo: {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      phoneNumber: faker.phone.number(),
      dateOfBirth: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      gender: faker.helpers.arrayElement(['Male', 'Female', 'Other', 'Prefer not to say'])
    },
    address: {
      billing: address,
      shipping: faker.datatype.boolean(0.8) ? address : (region === 'US' ? generateUSAddress() : region === 'UK' ? generateUKAddress() : generateEUAddress())
    },
    account: {
      username: faker.internet.userName({ firstName, lastName }).toLowerCase(),
      accountStatus: faker.helpers.weightedArrayElement([
        { value: 'active', weight: 85 },
        { value: 'inactive', weight: 10 },
        { value: 'suspended', weight: 3 },
        { value: 'pending_verification', weight: 2 }
      ]),
      accountTier: faker.helpers.weightedArrayElement([
        { value: 'basic', weight: 60 },
        { value: 'premium', weight: 30 },
        { value: 'vip', weight: 10 }
      ]),
      createdAt: accountCreatedDate,
      lastLoginAt: lastLoginDate,
      emailVerified: faker.datatype.boolean(0.95),
      phoneVerified: faker.datatype.boolean(0.7),
      twoFactorEnabled: faker.datatype.boolean(0.3)
    },
    financial: {
      creditLimit: faker.helpers.arrayElement(creditLimits),
      currentBalance: faker.number.float({ min: 0, max: 2000, precision: 0.01 }),
      currency,
      paymentMethods: generatePaymentMethods(region),
      creditScore: faker.number.int({ min: 300, max: 850 }),
      riskLevel: faker.helpers.weightedArrayElement([
        { value: 'low', weight: 70 },
        { value: 'medium', weight: 25 },
        { value: 'high', weight: 5 }
      ])
    },
    networkInfo: {
      currentIP: faker.internet.ipv4(),
      ipHistory: generateIPHistory(),
      deviceFingerprints: [
        {
          id: uuidv4(),
          type: faker.helpers.arrayElement(['desktop', 'mobile', 'tablet']),
          os: faker.helpers.arrayElement(['Windows', 'macOS', 'iOS', 'Android', 'Linux']),
          browser: faker.helpers.arrayElement(['Chrome', 'Firefox', 'Safari', 'Edge']),
          lastSeen: faker.date.recent({ days: 7 })
        }
      ]
    },
    preferences: {
      language: region === 'US' ? 'en-US' : region === 'UK' ? 'en-GB' : faker.helpers.arrayElement(['de-DE', 'fr-FR', 'it-IT', 'es-ES']),
      timezone: region === 'US' ? faker.helpers.arrayElement(['America/New_York', 'America/Chicago', 'America/Los_Angeles']) :
                region === 'UK' ? 'Europe/London' : 
                faker.helpers.arrayElement(['Europe/Berlin', 'Europe/Paris', 'Europe/Rome', 'Europe/Madrid']),
      newsletterSubscribed: faker.datatype.boolean(0.4),
      marketingConsent: faker.datatype.boolean(0.35),
      communicationChannels: {
        email: faker.datatype.boolean(0.8),
        sms: faker.datatype.boolean(0.3),
        push: faker.datatype.boolean(0.4)
      }
    },
    metadata: {
      source: faker.helpers.arrayElement(['organic', 'paid_search', 'social_media', 'referral', 'direct']),
      referralCode: faker.datatype.boolean(0.2) ? faker.string.alphanumeric(8).toUpperCase() : null,
      tags: faker.helpers.arrayElements(['frequent_buyer', 'high_value', 'new_customer', 'seasonal_shopper', 'bargain_hunter', 'brand_loyal'], { min: 0, max: 3 }),
      notes: [],
      customFields: {}
    }
  };
}

export function generateCustomers(usCount = 10000, ukCount = 5000, euCount = 5000) {
  const customers = [];
  
  console.log('Generating US customers...');
  for (let i = 0; i < usCount; i++) {
    customers.push(generateCustomer('US', i));
    if (i % 1000 === 0) console.log(`  Generated ${i} US customers`);
  }
  
  console.log('Generating UK customers...');
  for (let i = 0; i < ukCount; i++) {
    customers.push(generateCustomer('UK', i));
    if (i % 1000 === 0) console.log(`  Generated ${i} UK customers`);
  }
  
  console.log('Generating EU customers...');
  for (let i = 0; i < euCount; i++) {
    customers.push(generateCustomer('EU', i));
    if (i % 1000 === 0) console.log(`  Generated ${i} EU customers`);
  }
  
  return customers;
}