# Finance Tracker App

A comprehensive, secure finance tracking application built with Node.js, Express, React, and TypeScript. Features AI-powered financial insights, budget management, and transaction tracking with enterprise-grade security measures.

**🤖 This project was built using [Gammacode](https://gammacode.io) - AI-powered development environment**

**🎉 Gammacode is launching on 16th of Oct 2025**

## 🚀 Features

### Core Functionality
- **User Authentication & Authorization**: Secure JWT-based authentication with rate limiting and account lockout
- **Transaction Management**: Add, edit, delete, and categorize income/expense transactions
- **Budget Tracking**: Set and monitor budgets by category with progress visualization
- **AI Financial Insights**: Get personalized recommendations and spending pattern analysis using OpenAI
- **Dashboard Analytics**: Comprehensive financial overview with charts and summaries

### Security Features
- **Password Security**: Bcrypt hashing with configurable salt rounds
- **Data Encryption**: Sensitive financial data encrypted at rest
- **Input Validation**: Comprehensive request validation and sanitization
- **Rate Limiting**: API rate limiting to prevent abuse
- **Security Headers**: Helmet.js for security headers (CSP, HSTS, etc.)
- **SQL Injection Prevention**: MongoDB with Mongoose ODM and input sanitization
- **XSS Protection**: Input sanitization and output encoding
- **CORS Protection**: Configurable CORS policies

### Production Ready Features
- **Comprehensive Logging**: Winston-based structured logging
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Health Checks**: API health endpoint for monitoring
- **Database Connection Management**: Proper connection pooling and error handling
- **Environment Configuration**: Secure environment variable management
- **TypeScript**: Full TypeScript support for type safety

## 🏗 Architecture

```
Finance Tracker App/
├── backend/                 # Node.js/Express API server
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── models/         # MongoDB/Mongoose models
│   │   ├── routes/         # API route definitions
│   │   ├── services/       # Business logic (AI insights)
│   │   ├── utils/          # Utilities (crypto, logger, validation)
│   │   └── types/          # TypeScript type definitions
│   ├── tests/              # Jest test suites
│   └── package.json
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts (Auth)
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Frontend utilities
│   └── package.json
└── README.md
```

## 🛠 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- OpenAI API key (optional, for AI features)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file:
   ```env
   NODE_ENV=development
   PORT=3001
   DATABASE_URL=mongodb://localhost:27017/finance-tracker
   JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   BCRYPT_ROUNDS=12
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   OPENAI_API_KEY=your-openai-api-key-here
   ENCRYPTION_KEY=your-32-character-encryption-key
   LOG_LEVEL=info
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file:
   ```env
   REACT_APP_API_URL=http://localhost:3001/api
   ```

4. **Start development server**:
   ```bash
   npm start
   ```

## 🔐 Security Implementation

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: Bcrypt with configurable salt rounds
- **Account Lockout**: Protection against brute force attacks
- **Rate Limiting**: API endpoint protection

### Data Protection
- **Encryption at Rest**: Sensitive data encrypted using AES-256
- **Input Validation**: Comprehensive validation using express-validator
- **SQL Injection Prevention**: Mongoose ODM with sanitization
- **XSS Protection**: Input sanitization and CSP headers

### API Security
- **HTTPS Enforcement**: Security headers via Helmet.js
- **CORS Configuration**: Strict CORS policies
- **Security Headers**: CSP, HSTS, X-Frame-Options, etc.
- **Request Size Limits**: Protection against large payload attacks

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test                    # Run all tests
npm run test:watch         # Run tests in watch mode
```

### Frontend Tests
```bash
cd frontend
npm test                   # Run React tests
```

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)

### Transaction Endpoints
- `GET /api/transactions` - Get user transactions (paginated)
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/summary` - Get transaction summary

### Budget Endpoints
- `GET /api/budgets` - Get user budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Calculator Endpoints
- `POST /api/calculator/calculate` - Perform calculation and track usage
- `GET /api/calculator/stats` - Get calculator usage statistics

### AI Insights Endpoints
- `POST /api/ai/generate` - Generate AI insights
- `GET /api/ai` - Get AI insights
- `PATCH /api/ai/:id/read` - Mark insight as read

## 🚀 Deployment

### Production Environment Variables

**Backend (.env.production)**:
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=mongodb+srv://user:password@cluster.mongodb.net/finance-tracker
JWT_SECRET=your-production-jwt-secret-512-bits-minimum
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
OPENAI_API_KEY=your-production-openai-api-key
ENCRYPTION_KEY=your-production-32-character-encryption-key
LOG_LEVEL=warn
CORS_ORIGIN=https://your-frontend-domain.com
```

### Build Commands

**Backend**:
```bash
npm run build
npm start
```

**Frontend**:
```bash
npm run build
```

## 🔧 Development Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run test suite
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run security:audit` - Run npm security audit
- `npm run security:check` - Run Snyk security check

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run test suite
- `npm run lint` - Run ESLint

## 📋 Security Checklist

- ✅ Secure password hashing (bcrypt)
- ✅ JWT token authentication
- ✅ Rate limiting on API endpoints
- ✅ Input validation and sanitization
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CORS configuration
- ✅ Security headers (Helmet.js)
- ✅ Data encryption at rest
- ✅ Account lockout protection
- ✅ Environment variable security
- ✅ Error handling without information leakage
- ✅ Audit logging
- ✅ HTTPS enforcement
- ✅ Dependency vulnerability scanning

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -am 'Add some feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, please check the documentation or create an issue in the GitHub repository.

## 🔄 Version History

- **v1.0.0** - Initial release with core features and security implementation