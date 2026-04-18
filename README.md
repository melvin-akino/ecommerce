# Your Store PH — Philippine E-Commerce Platform

A fully functional, production-ready e-commerce platform built for the Philippine market.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, TailwindCSS |
| Backend | Node.js, Express.js |
| Database | MySQL 8.0 (Sequelize ORM) |
| Auth | JWT + Refresh Tokens, OAuth (Google, Facebook) |
| Payments | GCash, Maya (PayMongo), DragonPay, PayPal, COD |
| Shipping | LBC Express, J&T Express, Ninja Van |
| Hosting | AWS Lightsail / Docker |
| CI/CD | GitHub Actions |

## Features

- **Product Catalog** — Categories, filters, full-text search, product variants
- **Shopping Cart** — Guest + authenticated, coupon codes, shipping calculator
- **Checkout** — Multi-step flow with 5 payment methods
- **User Accounts** — JWT auth, OAuth, order history, wishlist, address book
- **Admin Dashboard** — Products, orders, customers, coupons, reviews
- **Localization** — English/Filipino toggle, ₱ Peso currency, PST timezone
- **Security** — SSL/TLS, CSRF, rate limiting, input sanitization, bcrypt passwords
- **Performance** — Redis caching, image optimization (WebP), gzip compression

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- MySQL 8.0+ (or use Docker)

### 1. Clone & Configure

```bash
git clone https://github.com/melvin-akino/ecommerce.git
cd ecommerce

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
# Edit both .env files with your credentials
```

### 2. Run with Docker

```bash
docker-compose up -d
```

### 3. Run Locally (Development)

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### 4. Database Setup

```bash
# Run migrations
cd backend
npm run migrate

# Seed initial data (categories + admin user)
npm run seed
```

### Default Admin Account
- **Email:** admin@yourstore.ph
- **Password:** Admin@123456
- **⚠️ Change this immediately after first login!**

## Environment Configuration

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DB_*` | MySQL connection |
| `JWT_SECRET` | JWT signing secret |
| `PAYMONGO_SECRET_KEY` | PayMongo (GCash/Maya) |
| `DRAGONPAY_*` | DragonPay credentials |
| `PAYPAL_*` | PayPal credentials |
| `LBC_API_KEY` | LBC Express API |
| `JNT_*` | J&T Express credentials |
| `NINJAVAN_*` | Ninja Van credentials |
| `SMTP_*` | Email (SMTP) settings |
| `GOOGLE_*` | Google OAuth |
| `FACEBOOK_*` | Facebook OAuth |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY` | PayMongo public key |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | PayPal client ID |

## API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/products?category=&search=&min_price=&max_price=
GET    /api/products/:slug
GET    /api/categories
POST   /api/cart/items
POST   /api/orders
GET    /api/orders
POST   /api/payments/gcash/:orderId
POST   /api/payments/maya/:orderId
POST   /api/payments/dragonpay/:orderId
POST   /api/payments/paypal/:orderId
GET    /api/admin/stats          (admin)
GET    /api/admin/customers      (admin)
```

## Deployment — AWS Lightsail

### Required GitHub Secrets

```
LIGHTSAIL_HOST       # Server IP address
LIGHTSAIL_USER       # SSH username (ec2-user or ubuntu)
LIGHTSAIL_SSH_KEY    # Private SSH key
```

### SSL Setup (Let's Encrypt)

```bash
# On your Lightsail instance
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourstore.ph -d www.yourstore.ph
sudo cp /etc/letsencrypt/live/yourstore.ph/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/yourstore.ph/privkey.pem nginx/ssl/
```

### CI/CD Pipeline

The GitHub Actions workflow automatically:
1. Runs linting and tests on every push/PR
2. Builds and pushes Docker images to GitHub Container Registry
3. SSH deploys to Lightsail on push to `main`
4. Performs zero-downtime rolling deployment
5. Validates deployment with health check

## Project Structure

```
ecommerce/
├── frontend/           # Next.js 14 App
│   ├── src/app/        # Pages (App Router)
│   ├── src/components/ # Reusable components
│   ├── src/store/      # Zustand state management
│   ├── src/lib/        # API client, utilities
│   ├── src/i18n/       # EN/Filipino translations
│   └── src/types/      # TypeScript types
├── backend/            # Express.js API
│   ├── src/controllers/
│   ├── src/models/     # Sequelize models
│   ├── src/routes/
│   ├── src/middleware/
│   └── src/services/   # Payment & shipping integrations
├── database/
│   ├── migrations/     # SQL schema
│   └── seeds/          # Initial data
├── nginx/              # Nginx reverse proxy config
├── .github/workflows/  # GitHub Actions CI/CD
├── docker-compose.yml  # Development
└── docker-compose.prod.yml  # Production
```

## Payment Gateway Setup

### PayMongo (GCash + Maya)
1. Register at [paymongo.com](https://paymongo.com)
2. Get test keys from dashboard
3. Set `PAYMONGO_SECRET_KEY` and `PAYMONGO_PUBLIC_KEY`
4. Configure webhook URL: `https://yourstore.ph/api/payments/webhooks/paymongo`

### DragonPay
1. Register at [dragonpay.ph](https://dragonpay.ph)
2. Get merchant credentials
3. Set `DRAGONPAY_MERCHANT_ID`, `DRAGONPAY_PASSWORD`

### PayPal
1. Create app at [developer.paypal.com](https://developer.paypal.com)
2. Set `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`
3. Change `PAYPAL_MODE` to `live` for production

## License

MIT License — Built with ❤️ in the Philippines 🇵🇭
