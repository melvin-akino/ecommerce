const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ECommerce PH API',
      version: '1.0.0',
      description: 'Philippine e-commerce REST API — supports GCash, Maya, DragonPay, PayPal, COD payments and LBC, J&T, Ninja Van shipping.',
      contact: { name: 'API Support', email: 'support@yourstore.ph' },
    },
    servers: [
      { url: process.env.API_BASE_URL || 'http://localhost:5000/api', description: 'Development' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            first_name: { type: 'string' },
            last_name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['customer', 'admin', 'super_admin'] },
            is_active: { type: 'boolean' },
            is_verified: { type: 'boolean' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            slug: { type: 'string' },
            price: { type: 'number' },
            original_price: { type: 'number' },
            stock_quantity: { type: 'integer' },
            is_active: { type: 'boolean' },
            is_featured: { type: 'boolean' },
            rating_average: { type: 'number' },
            category: { $ref: '#/components/schemas/Category' },
            images: { type: 'array', items: { $ref: '#/components/schemas/ProductImage' } },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            slug: { type: 'string' },
            parent_id: { type: 'string', format: 'uuid', nullable: true },
          },
        },
        ProductImage: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            image_url: { type: 'string' },
            alt_text: { type: 'string' },
            sort_order: { type: 'integer' },
          },
        },
        CartItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            product_id: { type: 'string', format: 'uuid' },
            quantity: { type: 'integer' },
            price_at_time: { type: 'number' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            order_number: { type: 'string' },
            status: { type: 'string', enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] },
            payment_status: { type: 'string', enum: ['pending', 'paid', 'failed', 'refunded'] },
            payment_method: { type: 'string', enum: ['gcash', 'maya', 'dragonpay', 'paypal', 'cod', 'credit_card'] },
            total_amount: { type: 'number' },
          },
        },
        SiteSettings: {
          type: 'object',
          properties: {
            company_name: { type: 'string' },
            company_tagline: { type: 'string' },
            contact_email: { type: 'string' },
            contact_phone: { type: 'string' },
            contact_address: { type: 'string' },
            about_us: { type: 'string' },
            logo_url: { type: 'string' },
            theme: { type: 'string', enum: ['ocean', 'forest', 'crimson', 'violet'] },
            social_facebook: { type: 'string' },
            social_instagram: { type: 'string' },
            social_twitter: { type: 'string' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            pages: { type: 'integer' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Products', description: 'Product catalogue' },
      { name: 'Categories', description: 'Product categories' },
      { name: 'Cart', description: 'Shopping cart' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Reviews', description: 'Product reviews' },
      { name: 'Wishlist', description: 'Saved products' },
      { name: 'Payments', description: 'Payment processing' },
      { name: 'Shipping', description: 'Shipping estimates' },
      { name: 'Settings', description: 'Site configuration' },
      { name: 'Users', description: 'User account management' },
    ],
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new customer account',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['first_name', 'last_name', 'email', 'password'],
                  properties: {
                    first_name: { type: 'string', example: 'Maria' },
                    last_name: { type: 'string', example: 'Santos' },
                    email: { type: 'string', format: 'email', example: 'maria@example.com' },
                    password: { type: 'string', minLength: 8, example: 'Password@123' },
                    phone: { type: 'string', example: '+63 917 000 0000' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Registered successfully', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' }, token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } } } } } },
            409: { description: 'Email already registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            422: { description: 'Validation error' },
          },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Log in with email and password',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'admin@yourstore.ph' },
                    password: { type: 'string', example: 'Admin@123456' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } } } } } },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/auth/logout': {
        post: { tags: ['Auth'], summary: 'Log out (clears refresh token cookie)', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Logged out' } } },
      },
      '/auth/me': {
        get: { tags: ['Auth'], summary: 'Get current authenticated user', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Current user', content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/User' } } } } } }, 401: { description: 'Unauthorized' } } },
      },
      '/auth/refresh': {
        post: { tags: ['Auth'], summary: 'Refresh access token using cookie', responses: { 200: { description: 'New access token' }, 401: { description: 'Invalid or expired refresh token' } } },
      },
      '/auth/forgot-password': {
        post: { tags: ['Auth'], summary: 'Request password reset email', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } } }, responses: { 200: { description: 'Reset email sent (if account exists)' } } },
      },
      '/products': {
        get: {
          tags: ['Products'],
          summary: 'List products with filtering and pagination',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
            { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Category slug' },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['created_at', 'price', 'rating_average', 'sold_count'] } },
            { name: 'order', in: 'query', schema: { type: 'string', enum: ['ASC', 'DESC'] } },
            { name: 'min_price', in: 'query', schema: { type: 'number' } },
            { name: 'max_price', in: 'query', schema: { type: 'number' } },
            { name: 'featured', in: 'query', schema: { type: 'boolean' } },
          ],
          responses: { 200: { description: 'Product list', content: { 'application/json': { schema: { type: 'object', properties: { products: { type: 'array', items: { $ref: '#/components/schemas/Product' } }, pagination: { $ref: '#/components/schemas/Pagination' } } } } } } },
        },
        post: {
          tags: ['Products'],
          summary: 'Create a product (admin)',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'price', 'category_id', 'stock_quantity'], properties: { name: { type: 'string' }, price: { type: 'number' }, category_id: { type: 'string', format: 'uuid' }, stock_quantity: { type: 'integer' } } } } } },
          responses: { 201: { description: 'Product created' }, 403: { description: 'Admin only' } },
        },
      },
      '/products/featured': {
        get: { tags: ['Products'], summary: 'Get featured products', responses: { 200: { description: 'Featured products list' } } },
      },
      '/products/{slug}': {
        get: { tags: ['Products'], summary: 'Get product by slug', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Product detail' }, 404: { description: 'Not found' } } },
        put: { tags: ['Products'], summary: 'Update product (admin)', security: [{ BearerAuth: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
        delete: { tags: ['Products'], summary: 'Delete product (admin)', security: [{ BearerAuth: [] }], parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
      },
      '/categories': {
        get: { tags: ['Categories'], summary: 'List all active categories with subcategories', responses: { 200: { description: 'Categories', content: { 'application/json': { schema: { type: 'object', properties: { categories: { type: 'array', items: { $ref: '#/components/schemas/Category' } } } } } } } } },
        post: { tags: ['Categories'], summary: 'Create category (admin)', security: [{ BearerAuth: [] }], responses: { 201: { description: 'Category created' } } },
      },
      '/cart': {
        get: { tags: ['Cart'], summary: 'Get current cart (guest or authenticated)', responses: { 200: { description: 'Cart contents' } } },
        delete: { tags: ['Cart'], summary: 'Clear cart', responses: { 200: { description: 'Cart cleared' } } },
      },
      '/cart/items': {
        post: { tags: ['Cart'], summary: 'Add item to cart', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['product_id', 'quantity'], properties: { product_id: { type: 'string', format: 'uuid' }, variant_id: { type: 'string', format: 'uuid' }, quantity: { type: 'integer', minimum: 1 } } } } } }, responses: { 200: { description: 'Cart updated' }, 422: { description: 'Validation error' } } },
      },
      '/cart/coupon': {
        post: { tags: ['Cart'], summary: 'Apply coupon code', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['code'], properties: { code: { type: 'string' } } } } } }, responses: { 200: { description: 'Coupon applied' }, 400: { description: 'Invalid coupon' } } },
      },
      '/orders': {
        get: { tags: ['Orders'], summary: 'Get user orders', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Order list' } } },
        post: { tags: ['Orders'], summary: 'Create a new order', security: [{ BearerAuth: [] }], responses: { 201: { description: 'Order created' } } },
      },
      '/orders/{id}': {
        get: { tags: ['Orders'], summary: 'Get order by ID', security: [{ BearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Order detail' }, 404: { description: 'Not found' } } },
      },
      '/settings': {
        get: { tags: ['Settings'], summary: 'Get public site settings', responses: { 200: { description: 'Site settings', content: { 'application/json': { schema: { type: 'object', properties: { settings: { $ref: '#/components/schemas/SiteSettings' } } } } } } } },
        put: { tags: ['Settings'], summary: 'Update site settings (admin)', security: [{ BearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SiteSettings' } } } }, responses: { 200: { description: 'Settings updated' }, 403: { description: 'Admin only' } } },
      },
      '/settings/logo': {
        post: { tags: ['Settings'], summary: 'Upload company logo (admin)', security: [{ BearerAuth: [] }], requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { logo: { type: 'string', format: 'binary' } } } } } }, responses: { 200: { description: 'Logo uploaded', content: { 'application/json': { schema: { type: 'object', properties: { logo_url: { type: 'string' } } } } } } } },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
