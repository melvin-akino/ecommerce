# Quick Start Guide

## Prerequisites
- Node.js 18+
- MySQL 8.0
- Docker & Docker Compose (optional, for containerized setup)
- Git

## Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/melvin-akino/ecommerce.git
cd ecommerce
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Initialize database
npm run migrate

# Seed sample data
npm run seed

# Start backend server
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

## Docker Setup (Recommended for Production)

### 1. Setup Environment
```bash
# Copy docker environment file
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Edit configurations
nano backend/.env
nano frontend/.env.local
```

### 2. Build & Run
```bash
# Build and start all services
docker-compose up --build

# On first run, initialize database:
docker-compose exec backend npm run migrate
docker-compose exec backend npm run seed
```

Services:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MySQL: localhost:3306

### 3. Verify Installation
```bash
# Check all services are running
docker-compose ps

# View logs
docker-compose logs -f

# Test backend health
curl http://localhost:5000/health
```

## Features Implemented

### ✅ Core Features
- [x] Product catalog with search and filtering
- [x] Multiple product categories
- [x] Shopping cart system
- [x] User authentication (JWT)
- [x] Order management
- [x] Wishlist functionality

### ✅ Payment Methods
- [x] GCash integration
- [x] Maya integration
- [x] DragonPay integration
- [x] PayPal integration
- [x] COD (Cash on Delivery)

### ✅ Shipping
- [x] LBC Express API integration
- [x] J&T Express API integration
- [x] Ninja Van API integration
- [x] Shipping rate calculation
- [x] Tracking number support

### ✅ Admin Features
- [x] Dashboard with statistics
- [x] Product management (CRUD)
- [x] Order management
- [x] Customer management
- [x] Audit logging

### ✅ Security
- [x] JWT authentication
- [x] Role-based access control
- [x] Input validation
- [x] CSRF protection
- [x] Rate limiting
- [x] Security headers (Helmet)

### ✅ Localization
- [x] English language
- [x] Filipino language
- [x] Philippine Peso currency (₱)
- [x] Local date formatting

### ✅ DevOps
- [x] Docker containerization
- [x] Docker Compose orchestration
- [x] GitHub Actions CI/CD pipeline
- [x] Deployment guide for AWS Lightsail

## First Time Setup Checklist

- [ ] Create admin user in database
- [ ] Configure payment gateway API keys
- [ ] Set up shipping provider credentials
- [ ] Configure email (SMTP) settings
- [ ] Upload product images
- [ ] Test payment flows
- [ ] Enable SSL certificate
- [ ] Configure domain name
- [ ] Set up automated backups
- [ ] Enable monitoring and logging

## Testing Credentials

### Admin Login
- Email: `admin@ecommerce.ph`
- Password: `admin123` (set in .env: ADMIN_PASSWORD)

### Test Products
Sample products are auto-seeded:
1. Wireless Earbuds Pro - ₱2,499
2. Smart Watch Ultra - ₱8,999
3. Premium Cotton T-Shirt - ₱599

## Common Errors & Solutions

### "Cannot connect to database"
```bash
# Check MySQL is running
docker-compose ps mysql

# Verify credentials in .env
# Ensure DB_HOST is correct (mysql for Docker, localhost for local)
```

### "CORS errors"
```bash
# Check FRONTEND_URL in backend .env
# Should match your frontend domain
```

### "Port already in use"
```bash
# Find process using port (e.g., 3000)
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in .env
```

### "Module not found errors"
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm ci  # Use ci instead of install for production
```

## Next Steps

1. **Customize Branding**
   - Update logo in Header component
   - Modify color scheme in tailwind.config.js
   - Add company information in Footer

2. **Configure Payment Gateways**
   - Get API keys from GCash, Maya, DragonPay, PayPal
   - Update .env with credentials
   - Test payment flows

3. **Setup Shipping APIs**
   - Register with LBC, J&T Express, Ninja Van
   - Add API keys to .env
   - Update mock rates with real rates

4. **Deploy to Production**
   - Follow DEPLOYMENT.md guide
   - Set up AWS Lightsail instance
   - Configure domain and SSL
   - Enable GitHub Actions

5. **Add More Features**
   - Product reviews and ratings
   - User ratings and reviews management
   - Email notifications
   - SMS order updates
   - Analytics and reporting
   - Promotional codes and discounts
   - Product variants (size, color)
   - Inventory management

## Support & Documentation

- API Documentation: See ARCHITECTURE.md
- Deployment Guide: See DEPLOYMENT.md
- Project Structure: See ARCHITECTURE.md
- Backend Routes: backend/src/routes/
- Frontend Pages: frontend/src/app/

## License

MIT License - feel free to use this project for your e-commerce store.

---

**Ready to launch?** Follow the Deployment guide for AWS Lightsail setup!
