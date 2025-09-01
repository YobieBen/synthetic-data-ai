# Synthetic Database for AI Experiments

## 🚨 FAIR WARNING: THIS IS A SYNTHETIC DATABASE 🚨

**ALL DATA IN THIS SYSTEM IS 100% ARTIFICIALLY GENERATED**

This database contains **ZERO real personal information**. Every single record - every name, address, email, phone number, IP address, credit card detail, and transaction - is completely synthetic and generated using faker.js and custom algorithms.

### Use This For Your AI Experiments

This synthetic database is specifically designed for:
- **AI/ML Model Training**: Train recommendation engines, fraud detection, customer segmentation models
- **LLM Fine-tuning**: Use the diverse e-commerce data for language model training
- **RAG Systems**: Test retrieval-augmented generation with realistic e-commerce scenarios
- **Vector Search**: Experiment with embeddings and similarity search
- **Multi-Modal AI**: Combine structured, unstructured, and vector data
- **Database Testing**: Benchmark query performance across different database types
- **System Integration**: Test how AI systems interact with multiple data stores

---

## Database Architecture & Design Rationale

### Why Multiple Databases?

This project implements a polyglot persistence architecture, using four different database systems, each chosen for specific strengths that mirror real-world AI application needs:

### 1. PostgreSQL (Primary Relational Store)
**Purpose**: Core transactional data and ACID compliance

**Why PostgreSQL for AI experiments?**
- **Structured Relationships**: Customer → Orders → Products relationships essential for training recommendation systems
- **ACID Compliance**: Ensures data consistency when training models that require accurate historical data
- **Complex Queries**: JOIN operations for feature engineering and data aggregation
- **Time-Series Data**: Order history and temporal patterns for predictive models

**What's Stored**:
- Customers table with 20,000 synthetic individuals
- Orders and order_items for transactional history
- Products catalog with inventory
- IP tracking and session history
- Financial records with credit limits

**AI Use Cases**:
- Customer lifetime value prediction
- Churn prediction models
- Sales forecasting
- Fraud detection training

### 2. Redis (In-Memory Cache & Real-Time)
**Purpose**: High-speed data access and real-time analytics

**Why Redis for AI experiments?**
- **Low Latency**: Critical for real-time AI inference serving
- **Session Management**: User context for personalization models
- **Feature Store**: Fast access to pre-computed ML features
- **Rate Limiting**: Simulate API constraints for production AI systems

**What's Stored**:
- Active user sessions with cart data
- Real-time analytics metrics
- Trending products (sorted sets)
- Search query cache
- Feature flags for A/B testing
- Rate limiting counters

**AI Use Cases**:
- Real-time recommendation serving
- Online learning systems
- Feature caching for ML pipelines
- A/B test analysis
- Real-time anomaly detection

### 3. MongoDB (Document Store)
**Purpose**: Flexible schema for heterogeneous data

**Why MongoDB for AI experiments?**
- **Schema Flexibility**: Store varying product attributes without rigid structure
- **Nested Documents**: Complete customer profiles with all interactions
- **Aggregation Pipeline**: Complex data transformations for feature extraction
- **Horizontal Scaling**: Simulate distributed AI training scenarios

**What's Stored**:
- Complete customer documents with nested data:
  - Activity logs
  - Support tickets
  - Wishlists
  - Review history
  - Loyalty program data
- Product documents with variants and specifications
- Analytics events with flexible schemas
- Customer service interactions

**AI Use Cases**:
- Natural language processing on reviews
- Customer 360° view for personalization
- Unstructured data mining
- Event sequence modeling
- Document-based retrieval systems

### 4. Qdrant (Vector Database)
**Purpose**: Similarity search and embedding storage

**Why Qdrant for AI experiments?**
- **Vector Search**: Essential for modern AI applications
- **Semantic Search**: Find similar products/customers
- **Embedding Storage**: Store outputs from transformer models
- **Hybrid Search**: Combine vector and metadata filtering

**What's Stored**:
- Product embeddings (384 dimensions)
- Customer embeddings (384 dimensions)
- Search query embeddings
- Review sentiment embeddings (768 dimensions)

**AI Use Cases**:
- Semantic product search
- Customer similarity clustering
- Content-based recommendations
- Cross-modal retrieval
- Embedding-based fraud detection

---

## Data Generation Strategy

### Customer Distribution
- **10,000 US Customers**: Realistic ZIP codes, states, cities
- **5,000 UK Customers**: Proper UK postcodes and counties
- **5,000 EU Customers**: Distributed across 10 countries with local formats

### Why This Distribution?
- **Geographic Diversity**: Train models robust to regional differences
- **Currency Handling**: USD, GBP, EUR for internationalization
- **Regulatory Compliance**: Different data patterns for GDPR vs CCPA testing
- **Language Variations**: Multiple languages for NLP experiments

### E-Commerce Realism
- **Order Patterns**: Seasonal variations, cart abandonment, repeat purchases
- **Product Catalog**: 2,000 products across 8 categories
- **Reviews**: Sentiment distribution matching real e-commerce
- **Financial Data**: Credit limits, payment methods, risk scores

---

## Quick Start

### Prerequisites
- Node.js 18+ 
- Docker and Docker Compose
- 8GB+ RAM recommended
- 10GB+ free disk space

### Installation

1. Clone and setup:
```bash
git clone <repository-url>
cd synthetic-data-ai
npm install
cp .env.example .env
```

2. Start all databases:
```bash
npm run docker:up
```

3. Generate and seed synthetic data:
```bash
npm run seed:all
```

This will:
- Generate 20,000 synthetic customers
- Create 2,000 products
- Generate order history
- Populate all four databases
- Create vector embeddings

---

## AI Experiment Examples

### 1. Recommendation System
```javascript
// Use PostgreSQL for collaborative filtering
// Use Qdrant for content-based recommendations
// Combine both for hybrid recommendations
```

### 2. Customer Segmentation
```javascript
// Extract features from MongoDB customer documents
// Generate embeddings and cluster in Qdrant
// Store segment assignments in PostgreSQL
```

### 3. Real-time Personalization
```javascript
// Read session from Redis
// Query user history from PostgreSQL
// Find similar users in Qdrant
// Serve personalized content
```

### 4. Fraud Detection
```javascript
// Stream transactions from PostgreSQL
// Check velocity rules in Redis
// Compare with fraud patterns in MongoDB
// Use anomaly detection with Qdrant embeddings
```

---

## Database Access Points

### Direct Connections
```yaml
PostgreSQL: localhost:5432
MongoDB: localhost:27017
Redis: localhost:6379
Qdrant: localhost:6333
```

### Web Interfaces
```yaml
pgAdmin: http://localhost:8080
Mongo Express: http://localhost:8081
Redis Commander: http://localhost:8082
Qdrant Dashboard: http://localhost:6333/dashboard
```

### Default Credentials
```yaml
PostgreSQL: synthetic_user / synthetic_pass_123
pgAdmin: admin@synthetic.local / admin123
Mongo Express: admin / admin123
```

---

## Data Schema Highlights

### PostgreSQL Relations
```
customers → addresses (1:many)
customers → payment_methods (1:many)
customers → orders (1:many)
orders → order_items (1:many)
products → order_items (1:many)
```

### MongoDB Documents
```javascript
{
  customer: {
    personalInfo: {},
    addresses: {},
    activityLog: [],
    supportTickets: [],
    wishlist: [],
    reviews: [],
    loyaltyProgram: {},
    recommendations: []
  }
}
```

### Redis Keys Pattern
```
session:{sessionId} - User sessions
cache:customer:{customerId} - Customer cache
ratelimit:api:{ip} - Rate limiting
trending:products - Sorted set
metrics:realtime - Hash of metrics
```

### Qdrant Collections
```
products - 384d product embeddings
customers - 384d customer embeddings
search_queries - 384d query embeddings
reviews - 768d sentiment embeddings
```

---

## Important Reminders

### ✅ This Synthetic Database IS For:
- AI/ML experimentation
- Training recommendation systems
- Testing database architectures
- Learning polyglot persistence
- Benchmarking query performance
- Developing data pipelines
- RAG system development
- Vector search experiments

### ❌ This Synthetic Database is NOT For:
- Production use with real users
- Storing any real personal data
- Making business decisions
- Customer analytics on real people
- Any form of identity verification
- Financial transactions

---

## Synthetic Data Characteristics

All data is generated with realistic patterns:
- **Names**: Common first/last name combinations
- **Emails**: Properly formatted but non-existent
- **Addresses**: Real cities/states but fake street addresses
- **IP Addresses**: Valid format but randomly generated
- **Credit Cards**: Valid format but will not process
- **Phone Numbers**: Correct format but not real
- **Timestamps**: Realistic temporal patterns

---

## Contributing

When contributing:
1. **Never add real data** - Keep everything synthetic
2. **Document AI use cases** - Explain how your addition helps AI experiments
3. **Maintain the architecture** - Use the right database for the right purpose
4. **Add warnings** - Clearly mark all synthetic data
5. **Test at scale** - Ensure generators work with large datasets

---

## License

MIT License - See LICENSE file

---

## Final Notice

**THIS IS A SYNTHETIC DATABASE FOR AI EXPERIMENTS**

Every record is artificial. Use it to:
- Train your models
- Test your systems
- Learn database architectures
- Experiment freely

But remember: **No real data, no real people, just pure synthetic experimentation!**

For support or questions about AI experiments with this data, open an issue labeled "ai-experiments".

**Happy AI Experimenting! 🤖**
