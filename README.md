# PH E-Commerce Platform

A full-stack e-commerce platform tailored for the Philippine market. Built with Next.js, Express.js, and MySQL.

## Features

- **Product Catalog**: Categories, filters, search with SEO optimization
- **Shopping Cart & Checkout**: Multiple payment methods (GCash, Maya, DragonPay, PayPal, COD)
- **Shipping Integration**: LBC, J&T Express, Ninja Van
- **User Accounts**: JWT authentication, order history, wishlist
- **Admin Dashboard**: Product, order, and customer management
- **Localization**: English/Filipino toggle, Philippine Peso (₱) currency
- **Security**: SSL, CSRF protection, input validation
- **Deployment-Ready**: Docker, CI/CD with GitHub Actions, AWS Lightsail compatible

## Tech Stack

- **Frontend**: Next.js 14, React 18, TailwindCSS, Zustand
- **Backend**: Express.js, Node.js 18+
- **Database**: MySQL 8.0
- **Authentication**: JWT, OAuth (Google/Facebook)
- **Payments**: GCash, Maya, DragonPay, PayPal, COD
- **Hosting**: AWS Lightsail / Docker Compose

## Project Structure

```
ecommerce/
├── backend/          # Express.js API
├── frontend/         # Next.js app
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── .github/workflows/
```

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8.0
- Docker & Docker Compose (optional)

### Local Development

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Visit http://localhost:3000

### Docker Deployment

```bash
docker-compose up --build
```

## Environment Variables

See `.env.example` files in backend and frontend directories.

## Deployment

See DEPLOYMENT.md for AWS Lightsail, GitHub Actions, and domain setup.

## License

MIT
