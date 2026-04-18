const pool = require('./connection');

const insertSampleData = async () => {
  const connection = await pool.getConnection();
  
  try {
    // Insert admin user
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    
    await connection.execute(`
      INSERT IGNORE INTO users 
      (email, password, firstname, lastname, role, is_active) 
      VALUES (?, ?, ?, ?, ?, ?)
    `, [process.env.ADMIN_EMAIL || 'admin@ecommerce.ph', hashedPassword, 'Admin', 'User', 'admin', true]);

    // Insert sample categories
    const categories = [
      { name: 'Electronics', slug: 'electronics' },
      { name: 'Fashion', slug: 'fashion' },
      { name: 'Home & Garden', slug: 'home-garden' },
      { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
      { name: 'Books & Media', slug: 'books-media' },
    ];

    for (const cat of categories) {
      await connection.execute(`
        INSERT IGNORE INTO categories (name, slug, is_active) 
        VALUES (?, ?, ?)
      `, [cat.name, cat.slug, true]);
    }

    // Insert sample products
    const products = [
      {
        name: 'Wireless Earbuds Pro',
        slug: 'wireless-earbuds-pro',
        description: 'High-quality wireless earbuds with noise cancellation',
        category_id: 1,
        price: 2499,
        cost: 1200,
        stock: 50,
        sku: 'WEB-001',
        is_active: true,
      },
      {
        name: 'Smart Watch Ultra',
        slug: 'smart-watch-ultra',
        description: 'Advanced smartwatch with fitness tracking',
        category_id: 1,
        price: 8999,
        cost: 4500,
        stock: 30,
        sku: 'SWU-001',
        is_active: true,
      },
      {
        name: 'Premium Cotton T-Shirt',
        slug: 'premium-cotton-tshirt',
        description: 'Comfortable and durable premium cotton shirt',
        category_id: 2,
        price: 599,
        cost: 250,
        stock: 100,
        sku: 'PCT-001',
        is_active: true,
      },
    ];

    for (const prod of products) {
      await connection.execute(`
        INSERT IGNORE INTO products 
        (name, slug, description, category_id, price, cost, stock, sku, is_active) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        prod.name, prod.slug, prod.description, prod.category_id,
        prod.price, prod.cost, prod.stock, prod.sku, prod.is_active,
      ]);
    }

    console.log('✓ Sample data inserted successfully');
  } catch (error) {
    console.error('✗ Error inserting sample data:', error);
  } finally {
    await connection.release();
  }
};

if (require.main === module) {
  insertSampleData().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = insertSampleData;
