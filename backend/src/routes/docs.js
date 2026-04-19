const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../config/swagger');

const router = express.Router();

const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { background: #1e40af; padding: 8px 0; }
    .swagger-ui .topbar .download-url-wrapper { display: none; }
    .swagger-ui .info .title { color: #1e40af; }
    .swagger-ui .btn.authorize { background: #2563eb; border-color: #2563eb; }
  `,
  customSiteTitle: 'ECommerce PH API Docs',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tagsSorter: 'alpha',
  },
};

router.get('/spec.json', (req, res) => res.json(swaggerSpec));
router.use('/', swaggerUi.serve);
router.get('/', swaggerUi.setup(swaggerSpec, swaggerUiOptions));

module.exports = router;
