const axios = require('axios');
const crypto = require('crypto');
const qs = require('qs');

// ─── PayMongo (GCash + Maya) ────────────────────────────────────────────────
const payMongoClient = axios.create({
  baseURL: 'https://api.paymongo.com/v1',
  headers: {
    Authorization: `Basic ${Buffer.from(process.env.PAYMONGO_SECRET_KEY + ':').toString('base64')}`,
    'Content-Type': 'application/json',
  },
});

exports.createGCashPayment = async (order) => {
  const { data } = await payMongoClient.post('/sources', {
    data: {
      attributes: {
        amount: Math.round(order.total_amount * 100),
        redirect: {
          success: `${process.env.FRONTEND_URL}/checkout/success?order=${order.order_number}`,
          failed: `${process.env.FRONTEND_URL}/checkout/failed?order=${order.order_number}`,
        },
        type: 'gcash',
        currency: 'PHP',
        billing: {
          name: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
          phone: order.shipping_address.phone,
        },
      },
    },
  });
  return data.data;
};

exports.createMayaPayment = async (order) => {
  const { data } = await payMongoClient.post('/sources', {
    data: {
      attributes: {
        amount: Math.round(order.total_amount * 100),
        redirect: {
          success: `${process.env.FRONTEND_URL}/checkout/success?order=${order.order_number}`,
          failed: `${process.env.FRONTEND_URL}/checkout/failed?order=${order.order_number}`,
        },
        type: 'paymaya',
        currency: 'PHP',
      },
    },
  });
  return data.data;
};

exports.createPayMongoPaymentIntent = async (order, sourceId) => {
  const { data } = await payMongoClient.post('/payments', {
    data: {
      attributes: {
        amount: Math.round(order.total_amount * 100),
        currency: 'PHP',
        description: `Order ${order.order_number}`,
        source: { id: sourceId, type: 'source' },
      },
    },
  });
  return data.data;
};

exports.verifyPayMongoWebhook = (payload, signature) => {
  const hmac = crypto
    .createHmac('sha256', process.env.PAYMONGO_WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
  return hmac === signature;
};

// ─── DragonPay ───────────────────────────────────────────────────────────────
exports.createDragonPayTransaction = async (order) => {
  const { DRAGONPAY_MERCHANT_ID, DRAGONPAY_PASSWORD, DRAGONPAY_API_URL } = process.env;

  const digest = crypto
    .createHash('sha1')
    .update(`${order.order_number}:${order.total_amount.toFixed(2)}:PHP:${DRAGONPAY_PASSWORD}`)
    .digest('hex');

  const params = {
    merchantid: DRAGONPAY_MERCHANT_ID,
    txnid: order.order_number,
    amount: order.total_amount.toFixed(2),
    ccy: 'PHP',
    description: `Order ${order.order_number}`,
    email: order.user_email,
    digest,
    param1: order.id,
  };

  return {
    url: `${DRAGONPAY_API_URL}/pay?${qs.stringify(params)}`,
    txnid: order.order_number,
  };
};

exports.verifyDragonPayCallback = (params) => {
  const { txnid, refno, status, message, digest } = params;
  const { DRAGONPAY_PASSWORD } = process.env;

  const expected = crypto
    .createHash('sha1')
    .update(`${txnid}:${refno}:${status}:${message}:${DRAGONPAY_PASSWORD}`)
    .digest('hex');

  return expected === digest;
};

// ─── PayPal ──────────────────────────────────────────────────────────────────
let paypalToken = null;
let paypalTokenExpiry = 0;

const getPayPalToken = async () => {
  if (paypalToken && Date.now() < paypalTokenExpiry) return paypalToken;

  const base = process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

  const { data } = await axios.post(`${base}/v1/oauth2/token`, 'grant_type=client_credentials', {
    auth: { username: process.env.PAYPAL_CLIENT_ID, password: process.env.PAYPAL_CLIENT_SECRET },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  paypalToken = data.access_token;
  paypalTokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return paypalToken;
};

exports.createPayPalOrder = async (order) => {
  const base = process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
  const token = await getPayPalToken();

  const { data } = await axios.post(`${base}/v2/checkout/orders`, {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: order.order_number,
      amount: { currency_code: 'PHP', value: order.total_amount.toFixed(2) },
      description: `Order ${order.order_number}`,
    }],
    application_context: {
      return_url: `${process.env.FRONTEND_URL}/checkout/success?order=${order.order_number}`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel?order=${order.order_number}`,
    },
  }, { headers: { Authorization: `Bearer ${token}` } });

  return data;
};

exports.capturePayPalOrder = async (paypalOrderId) => {
  const base = process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
  const token = await getPayPalToken();

  const { data } = await axios.post(
    `${base}/v2/checkout/orders/${paypalOrderId}/capture`,
    {},
    { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
  );

  return data;
};
