require('dotenv').config();
const { sequelize } = require('../models');
const logger = require('../utils/logger');

(async () => {
  try {
    await sequelize.authenticate();
    logger.info('Connected to database.');
    await sequelize.sync({ force: false, alter: true });
    logger.info('Migrations completed successfully.');
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed:', error);
    process.exit(1);
  }
})();
