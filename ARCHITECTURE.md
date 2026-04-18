# Development Setup & Architecture

## Project Structure

```
ecommerce/
├── backend/
│   ├── src/
│   │   ├── server.js              # Express server entry point
│   │   ├── db/
│   │   │   ├── connection.js      # MySQL connection pool
│   │   │   ├── schema.js          # Database tables initialization
│   │   │   └── seed.js            # Sample data insertion
│   │   ├── middleware/
│   │   │   └── auth.js            # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.js            # Auth endpoints (login, register)
│   │   │   ├── products.js        # Product catalog (search, filter)
│   │   │   ├── cart.js            # Shopping cart operations
│   │   │   ├── orders.js          # Order processing & payment
│   │   │   ├── users.js           # User profiles & wishlist
│   │   │   └── admin.js           # Admin dashboard
│   │   └── services/
│   │       ├── paymentService.js  # Payment gateway integrations
│   │       └── shippingService.js # Shipping provider APIs
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.jsx         # Root layout
│   │   │   ├── page.jsx           # Home page
│   │   │   ├── login/page.jsx
│   │   │   ├── register/page.jsx
│   │   │   ├── shop/page.jsx
│   │   │   ├── cart/page.jsx
│   │   │   ├── checkout/page.jsx
│   │   │   ├── products/[id]/page.jsx
│   │   │   ├── profile/page.jsx
│   │   │   └── admin/
│   │   │       ├── page.jsx
│   │   │       ├── products/page.jsx
│   │   │       └── orders/page.jsx
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── ClientProvider.jsx
│   │   ├── store/
│   │   │   ├── authStore.js       # Zustand auth state
│   │   │   ├── cartStore.js       # Zustand cart state
│   │   │   └── localeStore.js     # i18n translations
│   │   ├── lib/
│   │   │   ├── api.js             # API client
│   │   │   └── utils.js           # Utility functions
│   │   └── app/
│   │       └── globals.css        # Tailwind CSS
│   ├── .env.example
│   ├── next.config.js
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml              # GitHub Actions pipeline
│
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── README.md
├── DEPLOYMENT.md
└── .gitignore
```

## Database Schema

### Users Table
- id, email, password, firstname, lastname
- phone, address, city, province, postal_code
- google_id, facebook_id (OAuth)
- role (user, admin), is_active

### Products Table
- id, name, slug, description
- category_id, price, cost, stock
- sku, image, rating, review_count
- is_active, is_featured
- Supports product variants and multiple images

### Orders Table
- id, order_number, user_id
- subtotal, shipping_fee, tax, discount, total
- status (pending, processing, shipped, delivered, cancelled, refunded)
- payment_method, payment_status
- shipping_method, tracking_number

### Categories Table
- id, name, slug, description, image
- parent_id (for subcategories)
- display_order, is_active

### Supporting Tables
- Carts: user shopping carts
- Order Items: items in orders
- Shipping Addresses: delivery information
- Wishlists: saved products
- Reviews: product ratings and reviews
- Payments: payment transaction records
- Audit Logs: admin activity tracking

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/google

### Products
- GET /api/products
- GET /api/products/:id
- GET /api/products/categories/list

### Cart
- GET /api/cart
- POST /api/cart/add
- PUT /api/cart/:cartId
- DELETE /api/cart/:cartId

### Orders
- POST /api/orders
- GET /api/orders
- GET /api/orders/:orderId
- POST /api/orders/shipping-options

### Users
- GET /api/users
- PUT /api/users
- GET /api/users/wishlist
- POST /api/users/wishlist/:productId
- DELETE /api/users/wishlist/:wishlistId

### Admin
- GET /api/admin/products
- POST /api/admin/products
- PUT /api/admin/products/:id
- DELETE /api/admin/products/:id
- GET /api/admin/orders
- PUT /api/admin/orders/:id
- GET /api/admin/users
- PUT /api/admin/users/:id
- GET /api/admin/stats

## Payment Gateway Integration

### GCash
- API Endpoint: https://api.gcash.com/v1/charges
- Requires: API Key
- Returns: checkout_url for payment

### Maya
- API Endpoint: https://api.paymaya.com/v1/checkout/sessions
- Requires: API Key
- Returns: redirectUrl for payment

### DragonPay
- API Endpoint: https://api.dragonpay.ph/services/pay.asp
- Requires: Merchant ID, Secret Key
- Uses SHA1 digest signing

### PayPal
- OAuth2 token endpoint
- Create orders via Checkout v2 API
- Sandbox and production modes

### COD
- No integration needed
- Payment marked as pending until delivery confirmation

## Shipping Integration

### Integrated Providers
- LBC Express
- J&T Express
- Ninja Van

Each integration:
- Calculates shipping rates based on origin, destination, weight
- Returns estimated delivery days
- Provides tracking URL

Current implementation uses mock rates (demo mode).

## Security Features

1. **Authentication**: JWT-based with 7-day expiration
2. **Authorization**: Role-based access control (user, admin)
3. **Input Validation**: express-validator on all endpoints
4. **CSRF Protection**: Token-based using csurf
5. **Rate Limiting**: Express rate-limit (100 req per 15min)
6. **HTTPS**: Required in production
7. **SQL Injection**: Parameterized queries via mysql2
8. **XSS Protection**: Helmet security headers
9. **CORS**: Configured to frontend domain only
10. **Audit Logging**: Track admin actions

## Localization (i18n)

Supported languages:
- English (en)
- Filipino (fil)

Implemented in store/localeStore.js with:
- Currency: Philippine Peso (₱)
- Date Format: MM/DD/YYYY (Philippine format)
- All UI text translated

## Performance Optimizations

1. **Database**:
   - Indexes on frequently queried columns
   - Connection pooling (10 connections)
   - Prepared statements

2. **Frontend**:
   - Image optimization with Next.js Image
   - CSS-in-JS with Tailwind (optimized)
   - Code splitting and lazy loading
   - Static generation where possible

3. **Caching**:
   - Browser caching headers
   - Session storage for auth tokens
   - LocalStorage for cart and locale

## Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## Environment Variables

### Backend (.env)
```
PORT, NODE_ENV, DB_*, JWT_*, Payment API keys, Shipping API keys, AWS credentials, SMTP settings
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL, NEXT_PUBLIC_DEFAULT_LOCALE, NEXT_PUBLIC_CURRENCY, OAuth client IDs
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/feature-name

# Make changes and commit
git add .
git commit -m "feat: description"

# Push to GitHub
git push origin feature/feature-name

# Create pull request
# After review and approval, merge to develop

# Merge to main for production
git checkout main
git merge develop
git push origin main
```

## Running Locally

```bash
# With Docker
docker-compose up --build

# Without Docker
# Terminal 1
cd backend && npm install && npm run dev

# Terminal 2
cd frontend && npm install && npm run dev

# Access
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# API: http://localhost:5000/api
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Database connection fails | Check DB credentials in .env, ensure MySQL is running |
| CORS errors | Verify FRONTEND_URL in backend .env |
| Payment gateway errors | Check API keys and test credentials |
| Build fails | Run `npm ci` instead of `npm install`, clear node_modules |
| Port already in use | Change PORT in .env or kill process using the port |

## Next Steps

1. Customize branding (logo, colors)
2. Set up actual payment gateway credentials
3. Connect to shipping provider APIs
4. Configure AWS S3 for images
5. Set up monitoring (DataDog, New Relic)
6. Implement analytics
7. Add more product variations
8. Create admin dashboard pages
9. Set up email notifications
10. Add SMS notifications for orders
