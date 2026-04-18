USE `ecommerce_ph`;

-- Default admin user (password: Admin@123456)
-- Change this password immediately after first login!
INSERT IGNORE INTO `users` (
  `id`, `first_name`, `last_name`, `email`, `password`, `role`, `is_active`, `is_verified`
) VALUES (
  'adm-00000-0000-0000-000000000001',
  'Admin',
  'User',
  'admin@yourstore.ph',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6o9VcZ8YwO', -- Admin@123456
  'super_admin',
  1,
  1
);
