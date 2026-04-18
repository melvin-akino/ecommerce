require('dotenv').config();
const { sequelize, Category, User } = require('../models');
const logger = require('../utils/logger');

const categories = [
  { name: 'Electronics', name_fil: 'Elektronik', slug: 'electronics', sort_order: 1 },
  { name: 'Fashion', name_fil: 'Fashion', slug: 'fashion', sort_order: 2 },
  { name: 'Home & Living', name_fil: 'Bahay at Pamumuhay', slug: 'home-living', sort_order: 3 },
  { name: 'Food & Beverages', name_fil: 'Pagkain at Inumin', slug: 'food-beverages', sort_order: 4 },
  { name: 'Beauty & Personal Care', name_fil: 'Kagandahan at Pag-aalaga', slug: 'beauty-personal-care', sort_order: 5 },
  { name: 'Sports & Outdoors', name_fil: 'Palakasan at Outdoor', slug: 'sports-outdoors', sort_order: 6 },
  { name: 'Babies & Kids', name_fil: 'Sanggol at Bata', slug: 'babies-kids', sort_order: 7 },
  { name: 'Automotive', name_fil: 'Sasakyan', slug: 'automotive', sort_order: 8 },
];

(async () => {
  try {
    await sequelize.authenticate();
    logger.info('Connected to database.');

    for (const cat of categories) {
      await Category.findOrCreate({ where: { slug: cat.slug }, defaults: cat });
    }
    logger.info(`Seeded ${categories.length} categories.`);

    await User.findOrCreate({
      where: { email: 'admin@yourstore.ph' },
      defaults: {
        first_name: 'Admin',
        last_name: 'User',
        email: 'admin@yourstore.ph',
        password: 'Admin@123456',
        role: 'super_admin',
        is_active: true,
        is_verified: true,
      },
    });
    logger.info('Admin user seeded. Email: admin@yourstore.ph | Password: Admin@123456');
    logger.info('⚠️  CHANGE THE ADMIN PASSWORD IMMEDIATELY!');

    process.exit(0);
  } catch (error) {
    logger.error('Seed failed:', error);
    process.exit(1);
  }
})();
