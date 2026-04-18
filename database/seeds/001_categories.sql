USE `ecommerce_ph`;

INSERT IGNORE INTO `categories` (`id`, `name`, `name_fil`, `slug`, `description`, `sort_order`, `is_active`) VALUES
('cat-001-0000-0000-000000000001', 'Electronics', 'Elektronik', 'electronics', 'Gadgets, devices, and tech accessories', 1, 1),
('cat-001-0000-0000-000000000002', 'Fashion', 'Fashion', 'fashion', 'Clothing, shoes, and accessories', 2, 1),
('cat-001-0000-0000-000000000003', 'Home & Living', 'Bahay at Pamumuhay', 'home-living', 'Furniture, decor, and household items', 3, 1),
('cat-001-0000-0000-000000000004', 'Food & Beverages', 'Pagkain at Inumin', 'food-beverages', 'Filipino food, snacks, and drinks', 4, 1),
('cat-001-0000-0000-000000000005', 'Beauty & Personal Care', 'Kagandahan at Pag-aalaga', 'beauty-personal-care', 'Skincare, cosmetics, and grooming', 5, 1),
('cat-001-0000-0000-000000000006', 'Sports & Outdoors', 'Palakasan at Outdoor', 'sports-outdoors', 'Sports equipment and outdoor gear', 6, 1),
('cat-001-0000-0000-000000000007', 'Babies & Kids', 'Sanggol at Bata', 'babies-kids', 'Toys, clothing, and essentials for children', 7, 1),
('cat-001-0000-0000-000000000008', 'Automotive', 'Sasakyan', 'automotive', 'Car accessories and parts', 8, 1),
-- Subcategories: Electronics
('cat-002-0000-0000-000000000001', 'Smartphones', 'Smartphones', 'smartphones', 'Mobile phones and accessories', 1, 1),
('cat-002-0000-0000-000000000002', 'Laptops', 'Laptops', 'laptops', 'Laptops and computing accessories', 2, 1),
('cat-002-0000-0000-000000000003', 'Audio', 'Audio', 'audio', 'Headphones, speakers, and earphones', 3, 1),
-- Subcategories: Fashion
('cat-003-0000-0000-000000000001', 'Men''s Clothing', 'Damit Panlalaki', 'mens-clothing', 'Shirts, pants, and more for men', 1, 1),
('cat-003-0000-0000-000000000002', 'Women''s Clothing', 'Damit Pambabae', 'womens-clothing', 'Dresses, tops, and more for women', 2, 1),
('cat-003-0000-0000-000000000003', 'Footwear', 'Sapatos', 'footwear', 'Shoes, sandals, and slippers', 3, 1);

-- Update parent_id for subcategories
UPDATE `categories` SET `parent_id` = 'cat-001-0000-0000-000000000001' WHERE `id` IN ('cat-002-0000-0000-000000000001', 'cat-002-0000-0000-000000000002', 'cat-002-0000-0000-000000000003');
UPDATE `categories` SET `parent_id` = 'cat-001-0000-0000-000000000002' WHERE `id` IN ('cat-003-0000-0000-000000000001', 'cat-003-0000-0000-000000000002', 'cat-003-0000-0000-000000000003');
