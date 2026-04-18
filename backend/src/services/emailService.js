const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_PORT === '465',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const send = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Your Store PH" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error('Email send failed:', error);
  }
};

exports.sendVerificationEmail = async (user, token) => {
  const url = `${process.env.FRONTEND_URL}/auth/verify?token=${token}`;
  await send(
    user.email,
    'Verify your email - Your Store PH',
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #e11d48;">Welcome to Your Store PH!</h1>
      <p>Hi ${user.first_name},</p>
      <p>Please verify your email address by clicking the button below:</p>
      <a href="${url}" style="background: #e11d48; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin: 16px 0;">
        Verify Email
      </a>
      <p>This link expires in 24 hours.</p>
    </div>
    `
  );
};

exports.sendPasswordResetEmail = async (user, token) => {
  const url = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await send(
    user.email,
    'Reset your password - Your Store PH',
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #e11d48;">Password Reset</h1>
      <p>Hi ${user.first_name},</p>
      <p>Click the button below to reset your password:</p>
      <a href="${url}" style="background: #e11d48; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin: 16px 0;">
        Reset Password
      </a>
      <p>This link expires in 1 hour. If you did not request this, please ignore this email.</p>
    </div>
    `
  );
};

exports.sendOrderConfirmation = async (user, order, items) => {
  const itemRows = items.map((item) =>
    `<tr>
      <td>${item.product_name}${item.variant_name ? ` (${item.variant_name})` : ''}</td>
      <td>${item.quantity}</td>
      <td>₱${parseFloat(item.unit_price).toLocaleString('fil-PH', { minimumFractionDigits: 2 })}</td>
      <td>₱${parseFloat(item.total_price).toLocaleString('fil-PH', { minimumFractionDigits: 2 })}</td>
    </tr>`
  ).join('');

  await send(
    user.email,
    `Order Confirmed: ${order.order_number}`,
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #e11d48;">Order Confirmed!</h1>
      <p>Hi ${user.first_name}, your order <strong>${order.order_number}</strong> has been confirmed.</p>
      <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 8px; text-align: left;">Product</th>
            <th style="padding: 8px;">Qty</th>
            <th style="padding: 8px;">Price</th>
            <th style="padding: 8px;">Total</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
        <tfoot>
          <tr><td colspan="3" style="padding: 8px; text-align: right;"><strong>Total:</strong></td>
          <td style="padding: 8px;"><strong>₱${parseFloat(order.total_amount).toLocaleString('fil-PH', { minimumFractionDigits: 2 })}</strong></td></tr>
        </tfoot>
      </table>
      <p><a href="${process.env.FRONTEND_URL}/account/orders/${order.id}" style="color: #e11d48;">Track your order</a></p>
    </div>
    `
  );
};

exports.sendShippingNotification = async (user, order, trackingNumber) => {
  await send(
    user.email,
    `Your order ${order.order_number} has shipped!`,
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #e11d48;">Your order is on its way!</h1>
      <p>Hi ${user.first_name},</p>
      <p>Order <strong>${order.order_number}</strong> has been shipped via ${order.shipping_courier?.toUpperCase()}.</p>
      <p>Tracking number: <strong>${trackingNumber}</strong></p>
      <p><a href="${process.env.FRONTEND_URL}/account/orders/${order.id}" style="color: #e11d48;">Track your order</a></p>
    </div>
    `
  );
};
