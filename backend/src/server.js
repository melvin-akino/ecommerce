require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');

const pool = require('./db/connection');

const app = express();

// Initialize database tables on startup
const initializeTables = async () => {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('🔌 Connected to MySQL');

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        firstname VARCHAR(100) NOT NULL,
        lastname VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        avatar VARCHAR(255),
        address TEXT,
        city VARCHAR(100),
        province VARCHAR(100),
        postal_code VARCHAR(10),
        google_id VARCHAR(255),
        facebook_id VARCHAR(255),
        role ENUM('user', 'admin') DEFAULT 'user',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      )
    `);

    // Create categories table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        image VARCHAR(255),
        parent_id INT,
        is_active BOOLEAN DEFAULT true,
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create products table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        description LONGTEXT,
        category_id INT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        cost DECIMAL(10, 2),
        stock INT NOT NULL DEFAULT 0,
        sku VARCHAR(100) UNIQUE,
        image VARCHAR(255),
        rating DECIMAL(3, 2) DEFAULT 0,
        review_count INT DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        is_featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        INDEX idx_category_id (category_id)
      )
    `);

    // Create product_images table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS product_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        image VARCHAR(255) NOT NULL,
        alt_text VARCHAR(255),
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE)
    `);

    // Create carts table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS carts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE KEY unique_cart_item (user_id, product_id),
        INDEX idx_user_id (user_id)
      )
    `);

    // Create orders table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_number VARCHAR(50) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        subtotal DECIMAL(10, 2) NOT NULL,
        shipping_fee DECIMAL(10, 2) DEFAULT 0,
        tax DECIMAL(10, 2) DEFAULT 0,
        discount DECIMAL(10, 2) DEFAULT 0,
        total DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50) NOT NULL,
        payment_status VARCHAR(50) DEFAULT 'pending',
        shipping_method VARCHAR(100),
        tracking_number VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      )
    `);

    // Create order_items table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // Create shipping_addresses table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shipping_addresses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        firstname VARCHAR(100) NOT NULL,
        lastname VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(255) NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        province VARCHAR(100) NOT NULL,
        postal_code VARCHAR(10) NOT NULL,
        country VARCHAR(100) DEFAULT 'Philippines',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE)
    `);

    // Create wishlists table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS wishlists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE KEY unique_wishlist_item (user_id, product_id))
    `);

    // Create reviews table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        user_id INT NOT NULL,
        rating INT NOT NULL,
        title VARCHAR(255),
        comment TEXT,
        is_verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)
    `);

    // Create payments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        user_id INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'PHP',
        payment_method VARCHAR(100) NOT NULL,
        reference_number VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)
    `);

    console.log('✅ Database tables created');

    // Seed admin user if not exists
    const bcrypt = require('bcryptjs');
    const [users] = await connection.execute('SELECT id FROM users WHERE email = ?', ['admin@ecommerce.ph']);
    
    if (!users || users.length === 0) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      await connection.execute(
        'INSERT INTO users (email, password, firstname, lastname, role, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        ['admin@ecommerce.ph', hashedPassword, 'Admin', 'User', 'admin', true]
      );
      console.log('✅ Admin user created');
    }

    // Seed sample categories
    const [cats] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    if (cats && cats[0] && cats[0].count === 0) {
      const categories = [
        ['Electronics', 'electronics'],
        ['Fashion', 'fashion'],
        ['Home & Garden', 'home-garden'],
      ];
      for (const [name, slug] of categories) {
        await connection.execute(
          'INSERT INTO categories (name, slug, is_active) VALUES (?, ?, ?)',
          [name, slug, true]
        );
      }
      console.log('✅ Sample categories created');
    }

    // Seed sample products
    const [prods] = await connection.execute('SELECT COUNT(*) as count FROM products');
    if (prods && prods[0] && prods[0].count === 0) {
      await connection.execute(
        'INSERT INTO products (name, slug, description, category_id, price, cost, stock, sku, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['Wireless Earbuds Pro', 'wireless-earbuds-pro', 'High-quality wireless earbuds', 1, 2499, 1200, 50, 'WEB-001', true]
      );
      await connection.execute(
        'INSERT INTO products (name, slug, description, category_id, price, cost, stock, sku, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['Smart Watch Ultra', 'smart-watch-ultra', 'Advanced smartwatch with fitness tracking', 1, 8999, 4500, 30, 'SWU-001', true]
      );
      await connection.execute(
        'INSERT INTO products (name, slug, description, category_id, price, cost, stock, sku, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['Premium Cotton T-Shirt', 'premium-cotton-tshirt', 'Comfortable premium cotton shirt', 2, 599, 250, 100, 'PCT-001', true]
      );
      console.log('✅ Sample products created');
    }

    console.log('✅ Database initialized successfully');
    await connection.release();
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    if (connection) await connection.release();
  }
};

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

initializeTables().then(() => {
  app.listen(PORT, () => {
    console.log('\n✅ Backend running on http://localhost:' + PORT);
    console.log('📝 Environment: ' + process.env.NODE_ENV);
    console.log('🔌 Database: ' + process.env.DB_HOST + ':' + process.env.DB_PORT);
    console.log('\n💡 Test: curl http://localhost:' + PORT + '/health\n');
  });
}).catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
