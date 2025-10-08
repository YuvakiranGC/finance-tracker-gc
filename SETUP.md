# Finance Tracker App - Setup Instructions

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Environment Setup

**Backend (.env):**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your configuration:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=mongodb://localhost:27017/finance-tracker
JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
OPENAI_API_KEY=your-openai-api-key-here-optional
ENCRYPTION_KEY=your-32-character-encryption-key-here
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env):**
```bash
cd frontend
cp .env.example .env
```

The frontend .env should contain:
```env
REACT_APP_API_URL=http://localhost:3001/api
```

### 3. Database Setup

Make sure MongoDB is running. You can:
- Install MongoDB locally, or
- Use MongoDB Atlas (cloud), or  
- Use Docker: `docker run -d -p 27017:27017 --name mongodb mongo`

### 4. Start the Applications

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### 5. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/health

## Features Available

✅ **User Authentication**
- Secure registration and login
- JWT token-based authentication
- Account lockout protection

✅ **Dashboard**
- Financial overview with charts
- Recent transactions
- Budget progress indicators

✅ **Security Features**
- Password hashing with bcrypt
- Rate limiting
- Input validation and sanitization
- CORS protection
- Security headers

✅ **AI Insights** (requires OpenAI API key)
- Spending pattern analysis
- Budget recommendations
- Savings opportunities

📝 **Coming Soon**
- Full transaction management pages
- Budget creation and editing
- Advanced reporting
- Mobile responsive improvements

## Default Test User

You can register a new user through the application, or use the API directly to create test data.

## Troubleshooting

**MongoDB Connection Issues:**
- Ensure MongoDB is running on port 27017
- Check the DATABASE_URL in your .env file

**Port Already in Use:**
- Change PORT in backend/.env if 3001 is taken
- Change REACT_APP_API_URL in frontend/.env accordingly

**OpenAI Features Not Working:**
- Add your OpenAI API key to OPENAI_API_KEY in backend/.env
- AI insights will show fallback recommendations without API key

## Production Deployment

For production deployment:

1. Set NODE_ENV=production
2. Use strong JWT_SECRET (minimum 512 bits)
3. Use MongoDB Atlas or secure MongoDB instance
4. Set proper CORS_ORIGIN
5. Enable HTTPS
6. Run security audit: `npm run security:audit`

## Security Notes

This application implements enterprise-grade security:
- All passwords are hashed with bcrypt
- Sensitive data is encrypted at rest
- API endpoints have rate limiting
- Input validation prevents XSS and SQL injection
- Security headers protect against common attacks
- JWT tokens have expiration
- Account lockout prevents brute force attacks

The app is production-ready with comprehensive security measures!