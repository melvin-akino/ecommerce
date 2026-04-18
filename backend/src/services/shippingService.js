const axios = require('axios');
const crypto = require('crypto');

// ─── LBC Express ─────────────────────────────────────────────────────────────
exports.createLBCShipment = async (order) => {
  const { LBC_API_KEY, LBC_API_URL } = process.env;

  const payload = {
    api_key: LBC_API_KEY,
    sender: {
      name: 'Your Store PH',
      phone: process.env.STORE_PHONE || '09000000000',
      address: process.env.STORE_ADDRESS || 'Manila, Philippines',
    },
    recipient: {
      name: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
      phone: order.shipping_address.phone,
      address: `${order.shipping_address.address_line1} ${order.shipping_address.address_line2 || ''}`,
      city: order.shipping_address.city,
      province: order.shipping_address.province,
      postal_code: order.shipping_address.postal_code,
    },
    package: {
      weight: calculateTotalWeight(order),
      declared_value: order.total_amount,
      description: `Order ${order.order_number}`,
    },
    service_type: 'standard',
    payment_mode: order.payment_method === 'cod' ? 'COD' : 'PREPAID',
    cod_amount: order.payment_method === 'cod' ? order.total_amount : 0,
  };

  try {
    const { data } = await axios.post(`${LBC_API_URL}/shipments`, payload, {
      headers: { 'X-API-Key': LBC_API_KEY },
    });
    return { tracking_number: data.tracking_number, label_url: data.label_url };
  } catch (error) {
    throw new Error(`LBC shipment creation failed: ${error.message}`);
  }
};

exports.getLBCTracking = async (trackingNumber) => {
  try {
    const { data } = await axios.get(
      `${process.env.LBC_API_URL}/tracking/${trackingNumber}`,
      { headers: { 'X-API-Key': process.env.LBC_API_KEY } }
    );
    return data;
  } catch (error) {
    throw new Error(`LBC tracking failed: ${error.message}`);
  }
};

// ─── J&T Express ─────────────────────────────────────────────────────────────
exports.createJNTShipment = async (order) => {
  const { JNT_CUSTOMER_ID, JNT_KEY, JNT_API_URL } = process.env;
  const timestamp = Date.now();
  const sign = crypto.createMd5Like(`${JNT_CUSTOMER_ID}${timestamp}${JNT_KEY}`);

  const payload = {
    customerid: JNT_CUSTOMER_ID,
    timestamp,
    sign,
    orderid: order.order_number,
    sendaddr: process.env.STORE_ADDRESS,
    sendprovince: process.env.STORE_PROVINCE || 'Metro Manila',
    sendcity: process.env.STORE_CITY || 'Manila',
    receivename: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
    receivemobile: order.shipping_address.phone,
    receiveaddr: `${order.shipping_address.address_line1}, ${order.shipping_address.barangay}`,
    receiveprovince: order.shipping_address.province,
    receivecity: order.shipping_address.city,
    receivezip: order.shipping_address.postal_code,
    goodsname: `Order ${order.order_number}`,
    goodsquantity: order.items?.length || 1,
    goodsweight: calculateTotalWeight(order),
    goodsamount: order.total_amount,
    paytype: order.payment_method === 'cod' ? 'PP_PM' : 'PP_MP',
    codamount: order.payment_method === 'cod' ? order.total_amount : 0,
  };

  try {
    const { data } = await axios.post(`${JNT_API_URL}/order/create`, payload);
    return { tracking_number: data.waybillno, label_url: data.label };
  } catch (error) {
    throw new Error(`J&T shipment creation failed: ${error.message}`);
  }
};

// ─── Ninja Van ────────────────────────────────────────────────────────────────
let ninjaVanToken = null;
let ninjaVanTokenExpiry = 0;

const getNinjaVanToken = async () => {
  if (ninjaVanToken && Date.now() < ninjaVanTokenExpiry) return ninjaVanToken;

  const { data } = await axios.post(`${process.env.NINJAVAN_API_URL}/2.0/oauth/access_token`, {
    client_id: process.env.NINJAVAN_CLIENT_ID,
    client_secret: process.env.NINJAVAN_CLIENT_SECRET,
    grant_type: 'client_credentials',
  });

  ninjaVanToken = data.access_token;
  ninjaVanTokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return ninjaVanToken;
};

exports.createNinjaVanShipment = async (order) => {
  const token = await getNinjaVanToken();

  const payload = {
    service_type: 'Parcel',
    service_level: 'Standard',
    requested_tracking_number: order.order_number,
    reference: { merchant_order_number: order.order_number },
    from: {
      name: 'Your Store PH',
      phone_number: process.env.STORE_PHONE || '+63900000000',
      email: process.env.STORE_EMAIL || 'store@yourstore.ph',
      address: {
        address1: process.env.STORE_ADDRESS || '123 Main St',
        city: process.env.STORE_CITY || 'Manila',
        state: process.env.STORE_PROVINCE || 'Metro Manila',
        postcode: process.env.STORE_POSTAL || '1000',
        country: 'PH',
      },
    },
    to: {
      name: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
      phone_number: order.shipping_address.phone,
      email: order.user_email || '',
      address: {
        address1: order.shipping_address.address_line1,
        address2: order.shipping_address.address_line2 || '',
        city: order.shipping_address.city,
        state: order.shipping_address.province,
        postcode: order.shipping_address.postal_code,
        country: 'PH',
      },
    },
    parcel_job: {
      is_pickup_required: false,
      pickup_service_type: 'Scheduled',
      pickup_service_level: 'Standard',
      delivery_start_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      delivery_timeslot: { start_time: '09:00', end_time: '22:00', timezone: 'Asia/Manila' },
      allow_weekday_holiday: true,
      items: [{ item_description: `Order ${order.order_number}`, quantity: 1, is_dangerous_good: false }],
      dimensions: { weight: calculateTotalWeight(order) },
    },
    cash_on_delivery: order.payment_method === 'cod' ? { amount: order.total_amount } : undefined,
  };

  const { data } = await axios.post(`${process.env.NINJAVAN_API_URL}/2.0/orders`, payload, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });

  return { tracking_number: data.tracking_number, label_url: data.label_url };
};

exports.getNinjaVanTracking = async (trackingNumber) => {
  const token = await getNinjaVanToken();
  const { data } = await axios.get(`${process.env.NINJAVAN_API_URL}/2.0/orders/${trackingNumber}/tracking/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

function calculateTotalWeight(order) {
  if (!order.items) return 0.5;
  return order.items.reduce((sum, item) => {
    return sum + (item.product?.weight || 0.25) * item.quantity;
  }, 0) || 0.5;
}
