USE `ecommerce_ph`;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `product_images`;
TRUNCATE TABLE `product_variants`;
TRUNCATE TABLE `products`;
TRUNCATE TABLE `categories`;
SET FOREIGN_KEY_CHECKS = 1;

-- Give all timestamp columns a default so INSERTs without explicit timestamps work
ALTER TABLE `categories`    MODIFY `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, MODIFY `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
ALTER TABLE `products`      MODIFY `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, MODIFY `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
ALTER TABLE `product_images` MODIFY `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, MODIFY `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
ALTER TABLE `product_variants` MODIFY `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, MODIFY `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
ALTER TABLE `users`         MODIFY `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, MODIFY `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- ─── CATEGORIES ───────────────────────────────────────────────────────────────

INSERT INTO `categories` (`id`, `name`, `name_fil`, `slug`, `description`, `sort_order`, `is_active`, `parent_id`) VALUES
-- Parent categories
('a0000001-0000-0000-0000-000000000000', 'Smartphones & Tablets', 'Mga Smartphone at Tablet', 'smartphones-tablets', 'Latest smartphones and tablets from top brands', 1, 1, NULL),
('a0000002-0000-0000-0000-000000000000', 'Laptops & Computers', 'Mga Laptop at Kompyuter', 'laptops-computers', 'Laptops, desktops, and monitors for work and gaming', 2, 1, NULL),
('a0000003-0000-0000-0000-000000000000', 'Audio & Video', 'Audio at Video', 'audio-video', 'Headphones, speakers, and smart TVs', 3, 1, NULL),
('a0000004-0000-0000-0000-000000000000', 'Lighting & Electrical', 'Ilaw at Kuryente', 'lighting-electrical', 'LED bulbs, strip lights, desk lamps, and smart lighting solutions', 4, 1, NULL),
('a0000005-0000-0000-0000-000000000000', 'Smart Home', 'Smart Home', 'smart-home', 'Smart speakers, security cameras, and home automation devices', 5, 1, NULL),
('a0000006-0000-0000-0000-000000000000', 'Accessories & Peripherals', 'Mga Accessories at Peripherals', 'accessories-peripherals', 'Chargers, power banks, keyboards, and mice', 6, 1, NULL),
-- Subcategories: Smartphones & Tablets
('aa000001-0000-0000-0000-000000000000', 'Smartphones', 'Mga Smartphone', 'smartphones', 'Android and iOS smartphones', 1, 1, 'a0000001-0000-0000-0000-000000000000'),
('aa000002-0000-0000-0000-000000000000', 'Tablets', 'Mga Tablet', 'tablets', 'iPad, Android tablets, and more', 2, 1, 'a0000001-0000-0000-0000-000000000000'),
-- Subcategories: Laptops & Computers
('aa000003-0000-0000-0000-000000000000', 'Laptops', 'Mga Laptop', 'laptops', 'Ultrabooks, gaming laptops, and business notebooks', 1, 1, 'a0000002-0000-0000-0000-000000000000'),
('aa000004-0000-0000-0000-000000000000', 'Monitors & Displays', 'Mga Monitor at Display', 'monitors-displays', 'Gaming monitors, professional displays, and ultrawide screens', 2, 1, 'a0000002-0000-0000-0000-000000000000'),
-- Subcategories: Audio & Video
('aa000005-0000-0000-0000-000000000000', 'Headphones & Earphones', 'Mga Headphone at Earphone', 'headphones-earphones', 'Over-ear, on-ear, and in-ear audio solutions', 1, 1, 'a0000003-0000-0000-0000-000000000000'),
('aa000006-0000-0000-0000-000000000000', 'Speakers', 'Mga Speaker', 'speakers', 'Portable Bluetooth speakers and home audio', 2, 1, 'a0000003-0000-0000-0000-000000000000'),
('aa000007-0000-0000-0000-000000000000', 'Smart TVs', 'Mga Smart TV', 'smart-tvs', '4K QLED, OLED, and NanoCell smart televisions', 3, 1, 'a0000003-0000-0000-0000-000000000000'),
-- Subcategories: Lighting & Electrical
('aa000008-0000-0000-0000-000000000000', 'LED Bulbs & Tubes', 'Mga LED Bulb at Tubo', 'led-bulbs-tubes', 'Energy-efficient LED bulbs for every room', 1, 1, 'a0000004-0000-0000-0000-000000000000'),
('aa000009-0000-0000-0000-000000000000', 'LED Strip Lights', 'Mga LED Strip Light', 'led-strip-lights', 'RGBIC and white LED strips for ambiance lighting', 2, 1, 'a0000004-0000-0000-0000-000000000000'),
('aa000010-0000-0000-0000-000000000000', 'Desk & Floor Lamps', 'Mga Desk at Floor Lamp', 'desk-floor-lamps', 'Smart desk lamps and stylish floor lamps', 3, 1, 'a0000004-0000-0000-0000-000000000000'),
-- Subcategories: Smart Home
('aa000011-0000-0000-0000-000000000000', 'Smart Speakers', 'Mga Smart Speaker', 'smart-speakers', 'Voice-controlled smart speakers and displays', 1, 1, 'a0000005-0000-0000-0000-000000000000'),
('aa000012-0000-0000-0000-000000000000', 'Security Cameras', 'Mga Security Camera', 'security-cameras', 'Indoor and outdoor IP security cameras', 2, 1, 'a0000005-0000-0000-0000-000000000000'),
('aa000013-0000-0000-0000-000000000000', 'Smart Plugs & Switches', 'Mga Smart Plug at Switch', 'smart-plugs-switches', 'Wi-Fi smart plugs, switches, and outlets', 3, 1, 'a0000005-0000-0000-0000-000000000000'),
-- Subcategories: Accessories & Peripherals
('aa000014-0000-0000-0000-000000000000', 'Chargers & Cables', 'Mga Charger at Cable', 'chargers-cables', 'GaN chargers, USB-C cables, and wireless chargers', 1, 1, 'a0000006-0000-0000-0000-000000000000'),
('aa000015-0000-0000-0000-000000000000', 'Power Banks', 'Mga Power Bank', 'power-banks', 'High-capacity portable chargers for on the go', 2, 1, 'a0000006-0000-0000-0000-000000000000'),
('aa000016-0000-0000-0000-000000000000', 'Keyboards & Mice', 'Mga Keyboard at Mouse', 'keyboards-mice', 'Mechanical keyboards, ergonomic mice, and gaming peripherals', 3, 1, 'a0000006-0000-0000-0000-000000000000');

-- ─── PRODUCTS ─────────────────────────────────────────────────────────────────

INSERT INTO `products` (`id`, `name`, `name_fil`, `slug`, `description`, `description_fil`, `short_description`, `sku`, `price`, `original_price`, `category_id`, `stock_quantity`, `low_stock_threshold`, `weight`, `dimensions`, `is_active`, `is_featured`, `brand`, `tags`, `rating_average`, `rating_count`, `sold_count`) VALUES

-- ── Smartphones ──
('b0000001-0000-0000-0000-000000000000',
 'Apple iPhone 15 Pro Max 256GB Natural Titanium',
 'Apple iPhone 15 Pro Max 256GB Natural Titanium',
 'apple-iphone-15-pro-max-256gb',
 'The iPhone 15 Pro Max features a strong and lightweight titanium design with the A17 Pro chip, 48MP main camera system with 5x optical zoom, and USB 3 speeds with USB-C. The Super Retina XDR display with ProMotion technology delivers stunning visuals at up to 120Hz. All-day battery life keeps you connected throughout the day.',
 'Ang iPhone 15 Pro Max ay nagtatampok ng matibay at magaang na titanium na disenyo na may A17 Pro chip, 48MP na pangunahing sistema ng camera na may 5x optical zoom, at USB 3 speeds na may USB-C. Ang Super Retina XDR display na may ProMotion technology ay nagbibigay ng kahanga-hangang visuals sa hanggang 120Hz.',
 'A17 Pro chip, 48MP camera, 5x optical zoom, USB-C, titanium design. The most powerful iPhone ever.',
 'APL-IP15PM-256-NT', 74999.00, 79999.00, 'aa000001-0000-0000-0000-000000000000', 45, 5, 0.22, '{"length":16.0,"width":7.7,"height":0.83}', 1, 1, 'Apple',
 '["iphone","apple","smartphone","5g","ios","pro max","titanium"]', 4.90, 128, 312),

('b0000002-0000-0000-0000-000000000000',
 'Samsung Galaxy S24 Ultra 512GB Titanium Black',
 'Samsung Galaxy S24 Ultra 512GB Titanium Black',
 'samsung-galaxy-s24-ultra-512gb',
 'The Galaxy S24 Ultra is the ultimate Galaxy AI smartphone. Built with titanium and featuring the integrated S Pen, it delivers a 200MP camera with 100x Space Zoom. The 6.8" Dynamic AMOLED 2X display with 120Hz refresh rate ensures buttery-smooth scrolling. Powered by the Snapdragon 8 Gen 3 processor for blazing performance.',
 'Ang Galaxy S24 Ultra ang pinakamahusay na Galaxy AI smartphone. Gawa sa titanium at may integrated S Pen, nagbibigay ito ng 200MP camera na may 100x Space Zoom. Ang 6.8" Dynamic AMOLED 2X display na may 120Hz refresh rate ay nagbibigay ng maayos na pag-scroll.',
 '200MP camera, 100x Space Zoom, built-in S Pen, Snapdragon 8 Gen 3, 5000mAh battery.',
 'SAM-S24U-512-BLK', 68999.00, 74999.00, 'aa000001-0000-0000-0000-000000000000', 38, 5, 0.232, '{"length":16.28,"width":7.91,"height":0.86}', 1, 1, 'Samsung',
 '["samsung","galaxy","s24 ultra","android","5g","s pen","smartphone"]', 4.85, 96, 241),

('b0000003-0000-0000-0000-000000000000',
 'Xiaomi 14 5G 256GB Black',
 'Xiaomi 14 5G 256GB Black',
 'xiaomi-14-5g-256gb',
 'The Xiaomi 14 features the Snapdragon 8 Gen 3 processor and the world-renowned Leica-tuned triple camera system with a 50MP Light Fusion 900 sensor. The 6.36" AMOLED display with 1-120Hz LTPO adaptive refresh delivers exceptional clarity. 90W HyperCharge gets your phone from 0 to 100% in just 31 minutes.',
 'Ang Xiaomi 14 ay nagtatampok ng Snapdragon 8 Gen 3 processor at ang world-renowned na Leica-tuned triple camera system na may 50MP Light Fusion 900 sensor. Ang 6.36" AMOLED display na may 1-120Hz LTPO adaptive refresh ay nagbibigay ng pambihirang kalinawan.',
 'Leica Summilux optics, Snapdragon 8 Gen 3, 90W HyperCharge, IP68 rated.',
 'XMI-14-256-BLK', 32999.00, 36999.00, 'aa000001-0000-0000-0000-000000000000', 60, 8, 0.193, '{"length":15.24,"width":7.16,"height":0.81}', 1, 0, 'Xiaomi',
 '["xiaomi","leica","snapdragon","5g","android","smartphone"]', 4.75, 54, 187),

('b0000004-0000-0000-0000-000000000000',
 'OPPO Reno12 Pro 5G 256GB Space Brown',
 'OPPO Reno12 Pro 5G 256GB Space Brown',
 'oppo-reno12-pro-5g-256gb',
 'The OPPO Reno12 Pro 5G delivers a sleek AI-powered smartphone experience with the MediaTek Dimensity 9200+ chipset. Features a stunning 6.7" AMOLED curved display, a versatile 50MP triple camera array with AI portrait enhancements, and a 5000mAh battery with 80W SUPERVOOC Flash Charge. The ultra-slim 7.42mm body feels premium in hand.',
 'Ang OPPO Reno12 Pro 5G ay nagbibigay ng maayos na AI-powered smartphone experience na may MediaTek Dimensity 9200+ chipset. Nagtatampok ng kahanga-hangang 6.7" AMOLED curved display, 50MP triple camera, at 5000mAh battery na may 80W SUPERVOOC Flash Charge.',
 'Dimensity 9200+, 6.7" AMOLED curved display, 80W SUPERVOOC charge, AI portrait camera.',
 'OPP-RN12P-256-SB', 24999.00, 27999.00, 'aa000001-0000-0000-0000-000000000000', 72, 8, 0.195, '{"length":16.17,"width":7.4,"height":0.742}', 1, 0, 'OPPO',
 '["oppo","reno","5g","android","amoled","supervooc","smartphone"]', 4.60, 41, 123),

-- ── Tablets ──
('b0000005-0000-0000-0000-000000000000',
 'Apple iPad Air M2 11-inch Wi-Fi 256GB Blue',
 'Apple iPad Air M2 11-inch Wi-Fi 256GB Blue',
 'apple-ipad-air-m2-11-wifi-256gb',
 'The iPad Air with M2 chip delivers exceptional performance in a thin and light design. The stunning 11-inch Liquid Retina display with True Tone and P3 wide color brings photos and videos to life. M2 chip is up to 60% faster than the previous generation. Compatible with Apple Pencil Pro and Magic Keyboard Folio for creative and productive workflows.',
 'Ang iPad Air na may M2 chip ay nagbibigay ng pambihirang performance sa manipis at magaang na disenyo. Ang kahanga-hangang 11-inch Liquid Retina display na may True Tone at P3 wide color ay nagbibigay-buhay sa mga larawan at video. Ang M2 chip ay hanggang 60% mas mabilis kaysa sa nakaraang henerasyon.',
 'M2 chip, 11" Liquid Retina display, all-day battery, USB-C, compatible with Apple Pencil Pro.',
 'APL-IPAM2-11-256-BL', 42999.00, 46999.00, 'aa000002-0000-0000-0000-000000000000', 35, 5, 0.462, '{"length":24.76,"width":17.85,"height":0.61}', 1, 1, 'Apple',
 '["ipad","apple","tablet","m2","ios","pencil","liquid retina"]', 4.88, 72, 198),

('b0000006-0000-0000-0000-000000000000',
 'Samsung Galaxy Tab S9 FE 128GB Gray',
 'Samsung Galaxy Tab S9 FE 128GB Gray',
 'samsung-galaxy-tab-s9-fe-128gb',
 'The Galaxy Tab S9 FE delivers the Galaxy Tab S9 experience at a more accessible price. Features a large 10.9" LCD display, IP68 water and dust resistance, and the included S Pen for note-taking and creative expression. Powered by the Exynos 1380 processor with up to 12 hours of video playback. Dolby Atmos quad-speaker system delivers rich, immersive audio.',
 'Ang Galaxy Tab S9 FE ay nagbibigay ng Galaxy Tab S9 na karanasan sa mas abot-kayang presyo. Nagtatampok ng malaking 10.9" LCD display, IP68 water at dust resistance, at ang kasama na S Pen para sa pagta-take ng notes at creative expression.',
 '10.9" LCD display, IP68 rated, S Pen included, 8000mAh battery, Dolby Atmos quad speakers.',
 'SAM-TS9FE-128-GRY', 22999.00, 25999.00, 'aa000002-0000-0000-0000-000000000000', 50, 8, 0.523, '{"length":25.4,"width":16.5,"height":0.634}', 1, 0, 'Samsung',
 '["samsung","galaxy tab","tablet","s pen","android","ip68"]', 4.55, 38, 94),

-- ── Laptops ──
('b0000007-0000-0000-0000-000000000000',
 'Apple MacBook Air 13-inch M3 8GB 256GB Midnight',
 'Apple MacBook Air 13-inch M3 8GB 256GB Midnight',
 'apple-macbook-air-13-m3-8gb-256gb',
 'MacBook Air with the M3 chip is an incredibly capable laptop that is up to 60% faster than the M1 model. The 13.6-inch Liquid Retina display delivers over a billion colors with incredible detail. The fanless design ensures silent operation. Up to 18 hours of battery life means you can work all day without reaching for a charger. MagSafe charging keeps your desk tidy.',
 'Ang MacBook Air na may M3 chip ay isang hindi kapani-paniwalang capable na laptop na hanggang 60% mas mabilis kaysa sa M1 model. Ang 13.6-inch Liquid Retina display ay nagbibigay ng higit sa isang bilyong kulay na may hindi kapani-paniwalang detalye. Ang fanless design ay nagtitigarantiya ng tahimik na operasyon.',
 'M3 chip, 13.6" Liquid Retina, 18-hr battery, fanless design, MagSafe 3 charging.',
 'APL-MBA-M3-8-256-MN', 74999.00, 79999.00, 'aa000003-0000-0000-0000-000000000000', 28, 5, 1.24, '{"length":30.41,"width":21.50,"height":1.13}', 1, 1, 'Apple',
 '["macbook","apple","laptop","m3","macos","ultrabook","silent"]', 4.92, 88, 156),

('b0000008-0000-0000-0000-000000000000',
 'ASUS ROG Zephyrus G14 Ryzen 9 RTX 4060 16GB 1TB',
 'ASUS ROG Zephyrus G14 Ryzen 9 RTX 4060 16GB 1TB',
 'asus-rog-zephyrus-g14-ryzen9-rtx4060',
 'The ROG Zephyrus G14 is the most powerful 14-inch gaming laptop ever made by ASUS. Powered by AMD Ryzen 9 8945HS and NVIDIA GeForce RTX 4060, this compact powerhouse delivers desktop-class gaming performance. The 14-inch ROG Nebula OLED display with 165Hz refresh rate makes every frame look incredible. Active aerodynamic system ensures optimal cooling under sustained loads.',
 'Ang ROG Zephyrus G14 ang pinaka-makapangyarihang 14-inch gaming laptop na ginawa ng ASUS. Pinapagana ng AMD Ryzen 9 8945HS at NVIDIA GeForce RTX 4060, ang compact powerhouse na ito ay nagbibigay ng desktop-class gaming performance.',
 'AMD Ryzen 9 8945HS, RTX 4060, 14" OLED 165Hz, 16GB DDR5, 1TB PCIe 4.0 SSD.',
 'ASU-ROGZG14-R9-4060', 84999.00, 92999.00, 'aa000003-0000-0000-0000-000000000000', 22, 5, 1.65, '{"length":31.2,"width":22.0,"height":1.79}', 1, 1, 'ASUS',
 '["asus","rog","gaming laptop","rtx 4060","ryzen 9","oled","gaming"]', 4.80, 62, 134),

('b0000009-0000-0000-0000-000000000000',
 'HP Pavilion 15 Core i7-13th Gen 16GB 512GB SSD',
 'HP Pavilion 15 Core i7-13th Gen 16GB 512GB SSD',
 'hp-pavilion-15-i7-13th-16gb-512gb',
 'The HP Pavilion 15 is a well-rounded laptop perfect for students, professionals, and content creators. Powered by the Intel Core i7-1355U 13th Gen processor with Intel Iris Xe Graphics. The 15.6" Full HD IPS display with anti-glare coating is easy on the eyes during long sessions. Includes a fast 512GB PCIe SSD for quick boot times and ample storage.',
 'Ang HP Pavilion 15 ay isang well-rounded laptop na perpekto para sa mga estudyante, propesyonal, at content creator. Pinapagana ng Intel Core i7-1355U 13th Gen processor na may Intel Iris Xe Graphics.',
 'Intel Core i7-13th Gen, 16GB RAM, 512GB SSD, 15.6" FHD IPS, Intel Iris Xe Graphics.',
 'HP-PAV15-I7-16-512', 49999.00, 55999.00, 'aa000003-0000-0000-0000-000000000000', 40, 5, 1.75, '{"length":35.85,"width":24.2,"height":1.79}', 1, 0, 'HP',
 '["hp","pavilion","laptop","intel","core i7","student","college"]', 4.55, 47, 98),

('b0000010-0000-0000-0000-000000000000',
 'Acer Aspire 5 Core i5-13th Gen 8GB 512GB SSD',
 'Acer Aspire 5 Core i5-13th Gen 8GB 512GB SSD',
 'acer-aspire-5-i5-13th-8gb-512gb',
 'The Acer Aspire 5 offers reliable everyday computing at an accessible price point. Featuring the Intel Core i5-1335U 13th Gen processor and a sharp 15.6" Full HD IPS display, it handles productivity tasks, web browsing, and multimedia with ease. The slim aluminum lid gives it a premium look. Wi-Fi 6E connectivity ensures blazing fast wireless speeds.',
 'Ang Acer Aspire 5 ay nag-aalok ng maaasahang pang-araw-araw na computing sa isang accessible na presyo. Nagtatampok ng Intel Core i5-1335U 13th Gen processor at isang malinaw na 15.6" Full HD IPS display.',
 'Intel Core i5-13th Gen, 8GB RAM, 512GB SSD, 15.6" FHD, Wi-Fi 6E, USB-C.',
 'ACR-ASP5-I5-8-512', 32999.00, 36999.00, 'aa000003-0000-0000-0000-000000000000', 55, 8, 1.69, '{"length":36.23,"width":24.0,"height":1.79}', 1, 0, 'Acer',
 '["acer","aspire","laptop","intel","core i5","budget","student"]', 4.40, 33, 76),

-- ── Monitors ──
('b0000011-0000-0000-0000-000000000000',
 'LG UltraGear 27GP850-B 27" QHD 165Hz Gaming Monitor',
 'LG UltraGear 27GP850-B 27" QHD 165Hz Gaming Monitor',
 'lg-ultragear-27gp850b-27-qhd-165hz',
 'The LG UltraGear 27GP850-B gaming monitor features a stunning 27-inch Nano IPS panel with QHD 2560x1440 resolution and a blazing 165Hz refresh rate. With 1ms GtG response time, G-Sync Compatible, and FreeSync Premium Pro, tearing and stuttering are eliminated. The 98% DCI-P3 wide color gamut delivers vibrant, true-to-life colors for both gaming and creative work.',
 'Ang LG UltraGear 27GP850-B gaming monitor ay nagtatampok ng kahanga-hangang 27-inch Nano IPS panel na may QHD 2560x1440 resolution at blazing 165Hz refresh rate. Sa 1ms GtG response time, G-Sync Compatible, at FreeSync Premium Pro, tinapon ang tearing at stuttering.',
 '27" Nano IPS QHD, 165Hz, 1ms GtG, G-Sync Compatible, HDR400, 98% DCI-P3.',
 'LG-27GP850B-27-QHD', 18999.00, 22999.00, 'aa000004-0000-0000-0000-000000000000', 30, 5, 6.4, '{"length":61.4,"width":36.4,"height":22.3}', 1, 0, 'LG',
 '["lg","ultragear","gaming monitor","qhd","165hz","g-sync","freesync"]', 4.78, 44, 87),

('b0000012-0000-0000-0000-000000000000',
 'Dell S2722DC 27" QHD USB-C Monitor',
 'Dell S2722DC 27" QHD USB-C Monitor',
 'dell-s2722dc-27-qhd-usbc',
 'The Dell S2722DC features a 27-inch QHD 2560x1440 IPS display with excellent color accuracy covering 99% sRGB. The built-in USB-C port with 65W power delivery lets you connect and charge your laptop with a single cable. ComfortView Plus technology reduces harmful blue light for comfortable all-day viewing. The slim profile and height-adjustable stand suit any workspace.',
 'Ang Dell S2722DC ay nagtatampok ng 27-inch QHD 2560x1440 IPS display na may mahusay na color accuracy na sumasaklaw sa 99% sRGB. Ang built-in USB-C port na may 65W power delivery ay nagpapahintulot sa iyong ikonekta at i-charge ang iyong laptop gamit ang isang cable.',
 '27" QHD IPS, 75Hz, USB-C 65W PD, 99% sRGB, ComfortView Plus, height-adjustable stand.',
 'DEL-S2722DC-27-QHD', 21999.00, 25999.00, 'aa000004-0000-0000-0000-000000000000', 25, 5, 5.2, '{"length":61.4,"width":36.0,"height":20.5}', 1, 0, 'Dell',
 '["dell","monitor","qhd","usb-c","work from home","ips","productivity"]', 4.65, 29, 61),

-- ── Headphones & Earphones ──
('b0000013-0000-0000-0000-000000000000',
 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
 'sony-wh-1000xm5-wireless-nc',
 'The Sony WH-1000XM5 sets the bar for premium noise-cancelling headphones. Industry-leading noise cancellation with 8 microphones and two processors delivers an unprecedented ANC experience. 30-hour battery life with quick charging gives you 3 hours of playback from just 3 minutes of charge. Multipoint connection lets you seamlessly switch between two Bluetooth devices.',
 'Ang Sony WH-1000XM5 ang nagtatakda ng pamantayan para sa premium noise-cancelling headphones. Industry-leading noise cancellation na may 8 microphones at dalawang processors ay nagbibigay ng walang kaparis na ANC experience. 30-oras na buhay ng baterya na may mabilis na pag-charge ay nagbibigay sa iyo ng 3 oras ng playback mula sa 3 minuto lamang ng pag-charge.',
 'Industry-leading ANC, 30hr battery, multipoint Bluetooth, Hi-Res Audio, foldable design.',
 'SNY-WH1000XM5-BLK', 22995.00, 25995.00, 'aa000005-0000-0000-0000-000000000000', 42, 5, 0.25, '{"length":19.5,"width":16.6,"height":7.4}', 1, 1, 'Sony',
 '["sony","wh-1000xm5","noise cancelling","wireless","bluetooth","audiophile","headphones"]', 4.87, 115, 287),

('b0000014-0000-0000-0000-000000000000',
 'Apple AirPods Pro 2nd Generation (USB-C)',
 'Apple AirPods Pro 2nd Generation (USB-C)',
 'apple-airpods-pro-2nd-gen-usb-c',
 'AirPods Pro deliver up to 2x more Active Noise Cancellation than the previous generation. Adaptive Audio dynamically blends Transparency mode and Active Noise Cancellation. Precision Finding in iOS 17 helps you find your AirPods case quickly. The updated H2 chip enables next-level audio performance and hearing health features including Hearing Protection and Clinical Grade Hearing Test.',
 'Ang AirPods Pro ay nagbibigay ng hanggang 2x na mas maraming Active Noise Cancellation kaysa sa nakaraang henerasyon. Ang Adaptive Audio ay dynamic na pinagsasama ang Transparency mode at Active Noise Cancellation.',
 '2x ANC, Adaptive Audio, Transparency mode, H2 chip, USB-C case, 30hr total battery.',
 'APL-APP2-USBC', 16495.00, 17990.00, 'aa000005-0000-0000-0000-000000000000', 55, 8, 0.051, '{"length":4.55,"width":2.14,"height":2.14}', 1, 1, 'Apple',
 '["airpods","apple","earbuds","anc","wireless","h2 chip","ios"]', 4.83, 92, 234),

('b0000015-0000-0000-0000-000000000000',
 'JBL Tune 770NC Wireless Over-Ear Headphones Black',
 'JBL Tune 770NC Wireless Over-Ear Headphones Black',
 'jbl-tune-770nc-wireless-black',
 'The JBL Tune 770NC features Adaptive Noise Cancelling that automatically adapts to your surrounding to block out unwanted noise. Up to 70 hours of battery life — the longest in its class — means you can listen for days. The foldable design makes it easy to carry anywhere. JBL Pure Bass sound delivers deep, powerful bass for an immersive listening experience.',
 'Ang JBL Tune 770NC ay nagtatampok ng Adaptive Noise Cancelling na awtomatikong umaangkop sa iyong kapaligiran upang harangan ang hindi gustong ingay. Hanggang 70 oras ng buhay ng baterya ang nangangahulugang makakakinig ka ng mga araw.',
 'Adaptive ANC, 70hr battery, JBL Pure Bass, foldable design, multipoint connection.',
 'JBL-T770NC-BLK', 4999.00, 5995.00, 'aa000005-0000-0000-0000-000000000000', 65, 10, 0.22, '{"length":18.0,"width":15.5,"height":7.0}', 1, 0, 'JBL',
 '["jbl","tune","headphones","anc","wireless","bass","affordable"]', 4.55, 48, 143),

-- ── Speakers ──
('b0000016-0000-0000-0000-000000000000',
 'JBL Charge 5 Portable Waterproof Bluetooth Speaker',
 'JBL Charge 5 Portable Waterproof Speaker',
 'jbl-charge-5-portable-waterproof',
 'The JBL Charge 5 delivers powerful JBL Pro Sound with a separate tweeter and racetrack-shaped woofer for crisp highs and thundering bass. IP67 waterproof and dustproof rating means you can take it to the beach, pool, or anywhere outdoors. The 7500mAh battery provides 20 hours of playtime and can also charge your USB devices. PartyBoost allows you to wirelessly connect multiple JBL speakers.',
 'Ang JBL Charge 5 ay nagbibigay ng makapangyarihang JBL Pro Sound na may hiwalay na tweeter at racetrack-shaped woofer para sa malinaw na highs at malakas na bass. Ang IP67 waterproof at dustproof rating ay nangangahulugang maaari mo itong dalhin sa beach, pool, o kahit saan sa labas.',
 'IP67 waterproof, 20hr playtime, 7500mAh battery, PartyBoost, JBL Pro Sound.',
 'JBL-CHG5-BLU', 7995.00, 8995.00, 'aa000006-0000-0000-0000-000000000000', 48, 8, 0.96, '{"length":22.3,"width":9.7,"height":9.7}', 1, 0, 'JBL',
 '["jbl","charge 5","bluetooth speaker","waterproof","portable","outdoor","bass"]', 4.82, 87, 219),

('b0000017-0000-0000-0000-000000000000',
 'Anker Soundcore Motion X600 Portable Speaker',
 'Anker Soundcore Motion X600 Portable Speaker',
 'anker-soundcore-motion-x600',
 'The Soundcore Motion X600 delivers a captivating Hi-Fi stereo sound with its 50W 5-driver soundbar system. The patented BassUp technology analyzes bass in real-time and doubles bass intensity. IPX7 waterproof for worry-free outdoor use. Spatial Audio delivers a wider, more immersive soundstage. The 12-hour playtime and LED spectrum display add to the experience.',
 'Ang Soundcore Motion X600 ay nagbibigay ng nakaka-engganyo na Hi-Fi stereo sound gamit ang 50W 5-driver soundbar system. Ang patented BassUp technology ay nag-aanalisa ng bass sa real-time at dino-doble ang bass intensity.',
 '50W Hi-Fi sound, BassUp technology, IPX7 waterproof, Spatial Audio, 12hr battery.',
 'ANK-SMX600-BLU', 5995.00, 6995.00, 'aa000006-0000-0000-0000-000000000000', 35, 5, 1.32, '{"length":30.6,"width":10.3,"height":10.3}', 1, 0, 'Anker',
 '["anker","soundcore","bluetooth speaker","hi-fi","bassup","waterproof","portable"]', 4.70, 53, 128),

-- ── Smart TVs ──
('b0000018-0000-0000-0000-000000000000',
 'Samsung 55" QLED 4K Smart TV QN55Q70C',
 'Samsung 55" QLED 4K Smart TV QN55Q70C',
 'samsung-55-qled-4k-smart-tv-q70c',
 'The Samsung Q70C QLED 4K TV features Quantum Dot technology for vivid, precise colors across a billion shades. The Quantum Processor 4K uses AI upscaling to transform every content source to near 4K. Object Tracking Sound follows the on-screen action for dynamic, immersive audio. The built-in Samsung Smart TV platform provides access to Netflix, YouTube, and thousands of apps.',
 'Ang Samsung Q70C QLED 4K TV ay nagtatampok ng Quantum Dot technology para sa maliwanag, tumpak na kulay sa isang bilyong kulay. Ang Quantum Processor 4K ay gumagamit ng AI upscaling upang baguhin ang bawat source ng nilalaman sa malapit sa 4K.',
 'QLED 4K, Quantum Processor 4K, OTS, Tizen OS, HDMI 2.1, Gaming Hub.',
 'SAM-QN55Q70C-QLED', 54999.00, 64999.00, 'aa000007-0000-0000-0000-000000000000', 18, 3, 18.4, '{"length":122.8,"width":70.8,"height":6.2}', 1, 1, 'Samsung',
 '["samsung","qled","4k","smart tv","quantum dot","netflix","gaming"]', 4.78, 69, 145),

('b0000019-0000-0000-0000-000000000000',
 'LG 43" NanoCell 4K Smart TV with Google TV',
 'LG 43" NanoCell 4K Smart TV with Google TV',
 'lg-43-nanocell-4k-google-tv',
 'The LG NanoCell 4K TV with Google TV delivers a rich, immersive viewing experience thanks to its α5 AI Processor 4K and NanoCell display technology that filters out impure colors. Google TV provides access to thousands of apps including Netflix, Disney+, and YouTube. The ThinQ AI and Google Assistant allow convenient voice control. HDMI 2.1 port supports 4K 120Hz for console gaming.',
 'Ang LG NanoCell 4K TV na may Google TV ay nagbibigay ng mayaman, immersive na karanasan sa panonood salamat sa α5 AI Processor 4K at NanoCell display technology na nag-aalis ng mga impurong kulay.',
 'NanoCell 4K, α5 AI Processor, Google TV, HDMI 2.1, ThinQ AI, Google Assistant.',
 'LG-43NANO-4K-GTV', 28999.00, 33999.00, 'aa000007-0000-0000-0000-000000000000', 24, 5, 8.6, '{"length":96.9,"width":56.0,"height":5.8}', 1, 0, 'LG',
 '["lg","nanocell","4k","google tv","smart tv","netflix","voice control"]', 4.60, 38, 89),

-- ── LED Bulbs ──
('b0000020-0000-0000-0000-000000000000',
 'Philips Hue White & Color Ambiance A19 Starter Kit',
 'Philips Hue White & Color Ambiance A19 Starter Kit',
 'philips-hue-white-color-a19-starter-kit',
 'Transform your home with the Philips Hue White & Color Ambiance A19 Starter Kit. Includes 3 smart bulbs and the Hue Bridge for controlling your lights from anywhere. Choose from 16 million colors and shades of white from warm to cool. Create automations, sync lights to your music and movies, and integrate with Amazon Alexa, Google Assistant, and Apple HomeKit.',
 'Baguhin ang iyong tahanan gamit ang Philips Hue White & Color Ambiance A19 Starter Kit. Kabilang ang 3 smart bulbs at ang Hue Bridge para sa pagkontrol ng iyong mga ilaw mula kahit saan. Pumili mula sa 16 milyong kulay at mga kulay ng puti mula mainit hanggang malamig.',
 '3 smart bulbs + Hue Bridge, 16M colors, Alexa/Google/HomeKit, app control, schedules.',
 'PHI-HUE-A19-SK-3B', 6999.00, 7999.00, 'aa000008-0000-0000-0000-000000000000', 40, 5, 0.82, '{"length":22.0,"width":14.0,"height":7.0}', 1, 0, 'Philips Hue',
 '["philips hue","smart bulb","led","rgb","alexa","google home","smart lighting"]', 4.72, 36, 94),

('b0000021-0000-0000-0000-000000000000',
 'Syska 15W LED Daylight Bulb Pack of 6',
 'Syska 15W LED Daylight Bulb Hanay ng 6',
 'syska-15w-led-daylight-6pack',
 'The Syska 15W LED bulb delivers 1350 lumens of bright daylight illumination while consuming only 15W of power — replacing a 90W incandescent bulb. The 6500K daylight color temperature is ideal for kitchens, offices, and study rooms where bright, focused light is needed. With a rated lifespan of 15,000 hours, these bulbs last over 13 years with 3 hours of daily use.',
 'Ang Syska 15W LED bulb ay nagbibigay ng 1350 lumens ng maliwanag na daylight na ilaw habang gumagamit lamang ng 15W ng kuryente — pinapalitan ang isang 90W incandescent bulb. Ang 6500K daylight color temperature ay perpekto para sa mga kusina, opisina, at silid-aralan.',
 '15W = 90W equivalent, 1350lm, 6500K daylight, 15,000hr lifespan, E27 base.',
 'SYS-15W-6500K-E27-6P', 699.00, 899.00, 'aa000008-0000-0000-0000-000000000000', 200, 20, 0.48, '{"length":20.0,"width":12.0,"height":8.0}', 1, 0, 'Syska',
 '["syska","led bulb","daylight","energy saving","e27","bright","affordable"]', 4.45, 62, 218),

-- ── LED Strip Lights ──
('b0000022-0000-0000-0000-000000000000',
 'Govee RGBIC LED Strip Light 5M Wi-Fi + Bluetooth',
 'Govee RGBIC LED Strip Light 5M Wi-Fi + Bluetooth',
 'govee-rgbic-led-strip-5m-wifi',
 'The Govee RGBIC LED Strip Light uses advanced RGBIC technology to display multiple colors simultaneously on the same strip — impossible with standard RGB strips. Control via the Govee Home app over Wi-Fi or Bluetooth. Compatible with Alexa and Google Assistant for voice control. Music mode syncs lights to your music beats. The adhesive backing makes installation simple.',
 'Ang Govee RGBIC LED Strip Light ay gumagamit ng advanced RGBIC technology upang magpakita ng maraming kulay nang sabay-sabay sa parehong strip — imposible sa mga karaniwang RGB strip. Kontrolin sa pamamagitan ng Govee Home app sa pamamagitan ng Wi-Fi o Bluetooth.',
 'RGBIC multi-color segments, Wi-Fi + Bluetooth, voice control, music sync, app control.',
 'GOV-RGBIC-5M-WIFI', 1799.00, 2199.00, 'aa000009-0000-0000-0000-000000000000', 80, 10, 0.35, '{"length":50.0,"width":1.2,"height":0.3}', 1, 1, 'Govee',
 '["govee","led strip","rgbic","wifi","alexa","google","music sync","bedroom"]', 4.68, 71, 203),

('b0000023-0000-0000-0000-000000000000',
 'TP-Link Tapo L930 RGBIC LED Smart Strip 5M',
 'TP-Link Tapo L930 RGBIC LED Smart Strip 5M',
 'tp-link-tapo-l930-rgbic-5m',
 'The Tapo L930 RGBIC LED Smart Strip brings vibrant, flowing multicolor effects to any room. Each segment lights up individually for stunning gradient and chasing effects. Control via the Tapo app or voice commands through Alexa and Google Assistant. Schedule automations, sync to music, or use preset scene modes. No hub required — connects directly via 2.4GHz Wi-Fi.',
 'Ang Tapo L930 RGBIC LED Smart Strip ay nagdadala ng makulay, nag-aapoy na multicolor effects sa anumang silid. Ang bawat segment ay nagliliwanag nang isa-isa para sa mga kamangha-manghang gradient at chasing effects.',
 'RGBIC per-segment control, no hub needed, Alexa/Google, music sync, 16M colors.',
 'TPL-TAPOL930-5M', 2499.00, 2999.00, 'aa000009-0000-0000-0000-000000000000', 65, 10, 0.38, '{"length":50.0,"width":1.2,"height":0.3}', 1, 0, 'TP-Link',
 '["tp-link","tapo","led strip","rgbic","smart lighting","wifi","alexa"]', 4.62, 44, 118),

-- ── Desk & Floor Lamps ──
('b0000024-0000-0000-0000-000000000000',
 'Xiaomi Mi Smart LED Desk Lamp Pro 1S',
 'Xiaomi Mi Smart LED Desk Lamp Pro 1S',
 'xiaomi-mi-smart-led-desk-lamp-pro-1s',
 'The Xiaomi Mi Smart LED Desk Lamp Pro 1S delivers precise, flicker-free illumination with a Color Rendering Index of 95, making it ideal for reading and studying. Adjust color temperature from warm 2700K to cool 6500K and brightness from 1% to 100% via the touch panel or the Mi Home app. Works with Apple HomeKit, Amazon Alexa, and Google Assistant. The elegant metal arm design folds flat for storage.',
 'Ang Xiaomi Mi Smart LED Desk Lamp Pro 1S ay nagbibigay ng tumpak, flicker-free na ilaw na may Color Rendering Index na 95, na ginagawa itong perpekto para sa pagbabasa at pag-aaral. I-adjust ang color temperature mula mainit na 2700K hanggang malamig na 6500K at brightness mula 1% hanggang 100% sa pamamagitan ng touch panel o Mi Home app.',
 'CRI 95, 2700-6500K tunable white, 400 lux, Mi Home/Alexa/HomeKit, touch control.',
 'XMI-MSDLP1S-WHT', 2499.00, 2999.00, 'aa000010-0000-0000-0000-000000000000', 45, 8, 0.78, '{"length":40.0,"width":15.0,"height":10.0}', 1, 0, 'Xiaomi',
 '["xiaomi","desk lamp","smart lamp","led","mi home","study lamp","alexa"]', 4.74, 58, 167),

('b0000025-0000-0000-0000-000000000000',
 'BenQ e-Reading LED Swing Arm Desk Lamp',
 'BenQ e-Reading LED Swing Arm Desk Lamp',
 'benq-ereading-led-swing-arm-lamp',
 'The BenQ e-Reading LED lamp is engineered for extensive reading and computer use. Its asymmetric optical design illuminates the entire desk surface while eliminating glare from your screen. The wide 90cm illumination zone covers an entire desk. Auto-dimming mode uses the ambient light sensor to adjust brightness automatically. The swing arm provides maximum flexibility for positioning.',
 'Ang BenQ e-Reading LED lamp ay dinisenyo para sa matagalang pagbabasa at paggamit ng computer. Ang asymmetric optical design nito ay nagliliwanag sa buong ibabaw ng mesa habang inaalis ang glare mula sa iyong screen.',
 'Asymmetric no-glare optics, 90cm coverage, auto-dimming, 8 color modes, swing arm.',
 'BNQ-ERED-LED-SWING', 6999.00, 7999.00, 'aa000010-0000-0000-0000-000000000000', 20, 3, 1.2, '{"length":55.0,"width":10.0,"height":45.0}', 1, 0, 'BenQ',
 '["benq","desk lamp","e-reading","study lamp","no glare","led","swing arm"]', 4.80, 31, 72),

-- ── Smart Speakers ──
('b0000026-0000-0000-0000-000000000000',
 'Amazon Echo Dot 5th Generation Smart Speaker',
 'Amazon Echo Dot 5th Generation Smart Speaker',
 'amazon-echo-dot-5th-gen',
 'The Echo Dot 5th Gen is our best-sounding Echo Dot ever, with a bigger vibrant speaker that delivers richer bass, clearer highs, and dynamic sound. Alexa is always ready to help — play music, answer questions, read the news, check the weather, control smart home devices, and more. The built-in Eero Wi-Fi extender extends your mesh network to eliminate dead zones.',
 'Ang Echo Dot 5th Gen ang aming pinakamahusay na tumutunog na Echo Dot kailanman, na may mas malaking maliwanag na speaker na nagbibigay ng mas mayamang bass, mas malinaw na highs, at dynamic na tunog. Lagi handang tumulong si Alexa — mag-play ng musika, sumagot sa mga tanong, magbasa ng balita, suriin ang panahon, kontrolin ang mga smart home device, at marami pa.',
 'Improved audio, Alexa built-in, Eero Wi-Fi extender, smart home hub, 3.5mm audio out.',
 'AMZ-ECHOD5-CHR', 2295.00, 2995.00, 'aa000011-0000-0000-0000-000000000000', 55, 10, 0.304, '{"length":10.0,"width":10.0,"height":9.0}', 1, 0, 'Amazon',
 '["amazon","echo dot","alexa","smart speaker","smart home","voice assistant"]', 4.65, 74, 189),

-- ── Security Cameras ──
('b0000027-0000-0000-0000-000000000000',
 'Xiaomi Smart Camera C400 360-Degree 2.5K',
 'Xiaomi Smart Camera C400 360-Degree 2.5K',
 'xiaomi-smart-camera-c400-2k5-360',
 'The Xiaomi Smart Camera C400 delivers crystal-clear 2.5K resolution with a full 360-degree pan-and-tilt view so no corner goes unmonitored. AI human detection sends instant alerts only when a person is detected, reducing false alarms. Two-way audio lets you communicate through the camera. Night vision with a full-color F1.4 aperture ensures clear footage even in low-light conditions.',
 'Ang Xiaomi Smart Camera C400 ay nagbibigay ng crystal-clear na 2.5K resolution na may buong 360-degree pan-at-tilt view upang walang sulok ang hindi namamasdan. Ang AI human detection ay nagpapadala ng agarang alerto kapag may natukoy na tao, binabawasan ang mga maling alarma.',
 '2.5K 360° pan-tilt, AI human detection, color night vision, two-way audio, Mi Home app.',
 'XMI-SMC400-WHT', 2495.00, 2995.00, 'aa000012-0000-0000-0000-000000000000', 60, 10, 0.32, '{"length":10.5,"width":10.5,"height":13.5}', 1, 0, 'Xiaomi',
 '["xiaomi","security camera","2k","360","ai detection","night vision","smart home"]', 4.70, 56, 163),

-- ── Smart Plugs ──
('b0000028-0000-0000-0000-000000000000',
 'TP-Link Kasa Smart Wi-Fi Plug Slim KP115 2-Pack',
 'TP-Link Kasa Smart Wi-Fi Plug Slim KP115 2-Pack',
 'tp-link-kasa-kp115-smart-plug-2pack',
 'The Kasa KP115 Smart Plug lets you control any device from anywhere using the Kasa Smart app. The built-in energy monitoring tracks your electricity usage and helps identify power-hungry appliances. The slim design ensures you do not block the other outlets on a power strip. Compatible with Alexa, Google Assistant, and SmartThings. No hub required — just plug in, connect to Wi-Fi, and start automating.',
 'Ang Kasa KP115 Smart Plug ay nagpapahintulot sa iyong kontrolin ang anumang device mula kahit saan gamit ang Kasa Smart app. Ang built-in energy monitoring ay sumusubaybay sa iyong paggamit ng kuryente at tumutulong na tukuyin ang mga power-hungry appliances.',
 'Energy monitoring, slim design, Alexa/Google/SmartThings, schedules, no hub needed.',
 'TPL-KASA-KP115-2P', 1499.00, 1799.00, 'aa000013-0000-0000-0000-000000000000', 90, 10, 0.18, '{"length":7.0,"width":4.2,"height":4.2}', 1, 0, 'TP-Link',
 '["tp-link","kasa","smart plug","energy monitor","alexa","google","automation"]', 4.60, 48, 187),

-- ── Chargers & Cables ──
('b0000029-0000-0000-0000-000000000000',
 'Anker 735 Charger GaN II 65W 3-Port USB-C',
 'Anker 735 Charger GaN II 65W 3-Port USB-C',
 'anker-735-gan2-65w-3port-usb-c',
 'The Anker 735 GaN II Charger delivers 65W of total charging power from 3 ports simultaneously. ActiveShield 2.0 technology monitors temperature 3 million times per day and adjusts power output to protect your devices. The ultra-compact GaN design is 43% smaller than a standard 61W Apple adapter. Charges a MacBook Pro to 50% in just 28 minutes. Folds flat for easy travel.',
 'Ang Anker 735 GaN II Charger ay nagbibigay ng 65W ng kabuuang charging power mula sa 3 ports nang sabay-sabay. Ang ActiveShield 2.0 technology ay nagmo-monitor ng temperatura 3 milyong beses bawat araw at inaayos ang power output upang maprotektahan ang iyong mga device.',
 '65W GaN II, 3-port (2x USB-C + 1x USB-A), ActiveShield 2.0, foldable prongs, ultra-compact.',
 'ANK-735-GAN2-65W', 2295.00, 2595.00, 'aa000014-0000-0000-0000-000000000000', 75, 10, 0.112, '{"length":6.3,"width":3.4,"height":3.4}', 1, 0, 'Anker',
 '["anker","gan charger","65w","usb-c","macbook","fast charge","compact"]', 4.83, 67, 218),

('b0000030-0000-0000-0000-000000000000',
 'Baseus 240W USB-C to USB-C Cable 1M Fast Charge',
 'Baseus 240W USB-C to USB-C Cable 1M Fast Charge',
 'baseus-240w-usb-c-cable-1m',
 'The Baseus 240W USB-C cable supports full 240W USB PD 3.1 fast charging — charge your laptop at full speed. The OLED display shows real-time charging power, voltage, current, and temperature at a glance. The reinforced nylon braid resists tangling and provides durability for over 30,000 bends. Also supports 40Gbps data transfer and 8K@60Hz video output.',
 'Ang Baseus 240W USB-C cable ay sumusuporta sa buong 240W USB PD 3.1 fast charging — i-charge ang iyong laptop sa buong bilis. Ang OLED display ay nagpapakita ng real-time na charging power, voltage, current, at temperatura.',
 '240W USB PD 3.1, OLED display, 40Gbps data, 8K@60Hz video, 1M nylon braided.',
 'BAS-240W-USBC-1M', 699.00, 899.00, 'aa000014-0000-0000-0000-000000000000', 120, 15, 0.09, '{"length":100.0,"width":1.0,"height":0.5}', 1, 0, 'Baseus',
 '["baseus","usb-c","240w","fast charge","cable","laptop","oled"]', 4.55, 39, 156),

-- ── Power Banks ──
('b0000031-0000-0000-0000-000000000000',
 'Anker 737 Power Bank (PowerCore 24K) 140W',
 'Anker 737 Power Bank (PowerCore 24K) 140W',
 'anker-737-powercore-24k-140w',
 'The Anker 737 Power Bank is the world\'s first power bank to charge at 140W output — faster than many laptop chargers. The 24,000mAh capacity can charge a MacBook Pro 14" from 0 to 100% and still have power to spare. The smart display shows remaining battery percentage, charge/discharge wattage, and estimated time. Ideal for heavy travelers and remote workers.',
 'Ang Anker 737 Power Bank ang unang power bank sa mundo na nag-i-charge sa 140W output — mas mabilis kaysa sa maraming laptop charger. Ang 24,000mAh na kapasidad ay kayang i-charge ang isang MacBook Pro 14" mula 0 hanggang 100% at mayroon pa ring natitira.',
 '140W output, 24000mAh, smart display, charges MacBook Pro fully, 65W input.',
 'ANK-737-24K-140W', 5295.00, 5995.00, 'aa000015-0000-0000-0000-000000000000', 32, 5, 0.635, '{"length":15.1,"width":6.9,"height":3.2}', 1, 1, 'Anker',
 '["anker","power bank","24000mah","140w","macbook","laptop charger","travel"]', 4.85, 58, 134),

('b0000032-0000-0000-0000-000000000000',
 'Baseus Blade 100W Slim Power Bank 20000mAh',
 'Baseus Blade 100W Slim Power Bank 20000mAh',
 'baseus-blade-100w-20000mah',
 'The Baseus Blade redefines portable charging with its ultra-slim 13.36mm profile that slips effortlessly into any pocket or bag. Despite its slim form, it packs 20,000mAh and 100W output to charge your laptop at full speed. The LED power display provides an at-a-glance battery level check. Features two USB-C ports and one USB-A port for charging multiple devices simultaneously.',
 'Ang Baseus Blade ay muling nagbibigay-kahulugan sa portable charging gamit ang ultra-slim 13.36mm profile na madaling pumapasok sa anumang bulsa o bag. Sa kabila ng manipis na anyo, naglalaman ito ng 20,000mAh at 100W output upang i-charge ang iyong laptop sa buong bilis.',
 '100W, 20000mAh, 13.36mm ultra-slim, LED display, 2x USB-C + 1x USB-A.',
 'BAS-BLD100W-20K', 2995.00, 3495.00, 'aa000015-0000-0000-0000-000000000000', 48, 8, 0.445, '{"length":15.0,"width":7.4,"height":1.3}', 1, 0, 'Baseus',
 '["baseus","blade","power bank","100w","slim","20000mah","laptop","portable"]', 4.72, 46, 123),

-- ── Keyboards & Mice ──
('b0000033-0000-0000-0000-000000000000',
 'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard',
 'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard',
 'keychron-k2-pro-qmk-wireless',
 'The Keychron K2 Pro is a 75% layout wireless mechanical keyboard with full QMK/VIA support for advanced customization. Hot-swappable Keychron K Pro switches let you change switches without soldering. The RGB backlight with 15 lighting effects illuminates your workspace beautifully. Connects to up to 3 devices via Bluetooth 5.1 and seamlessly switches between Mac and Windows layout modes.',
 'Ang Keychron K2 Pro ay isang 75% layout wireless mechanical keyboard na may buong QMK/VIA support para sa advanced na customization. Ang hot-swappable Keychron K Pro switches ay nagpapahintulot sa iyong palitan ang mga switch nang walang soldering.',
 'QMK/VIA, hot-swappable, Bluetooth 5.1, RGB backlight, 75% compact layout.',
 'KCN-K2PRO-RGB-HS', 5499.00, 5999.00, 'aa000016-0000-0000-0000-000000000000', 30, 5, 0.71, '{"length":32.5,"width":14.0,"height":4.0}', 1, 0, 'Keychron',
 '["keychron","mechanical keyboard","qmk","wireless","hot-swap","rgb","mac","windows"]', 4.88, 76, 189),

('b0000034-0000-0000-0000-000000000000',
 'Logitech MX Master 3S Performance Wireless Mouse',
 'Logitech MX Master 3S Performance Wireless Mouse',
 'logitech-mx-master-3s-wireless',
 'The MX Master 3S features an ultra-quiet click that is 90% quieter than a standard mouse click. The 8K DPI sensor works on virtually any surface, including glass. The MagSpeed electromagnetic scroll wheel crosses 1000 lines per second for lightning-fast scrolling. App-specific customization via Logi Options+ lets you tailor buttons and wheel behavior for every application. Connects to 3 devices and switches between them with a click.',
 'Ang MX Master 3S ay nagtatampok ng ultra-quiet click na 90% mas tahimik kaysa sa isang karaniwang mouse click. Ang 8K DPI sensor ay gumagana sa halos anumang ibabaw, kasama ang salamin. Ang MagSpeed electromagnetic scroll wheel ay tumatawid sa 1000 linya bawat segundo para sa napakabilis na pag-scroll.',
 '8K DPI, MagSpeed scroll, 90% quieter clicks, Bluetooth + USB receiver, 70-day battery.',
 'LGT-MXM3S-GRY', 5999.00, 6999.00, 'aa000016-0000-0000-0000-000000000000', 38, 5, 0.141, '{"length":12.4,"width":8.4,"height":5.1}', 1, 0, 'Logitech',
 '["logitech","mx master","wireless mouse","ergonomic","silent","productivity","magspeed"]', 4.90, 89, 212);

-- ─── PRODUCT IMAGES ───────────────────────────────────────────────────────────

INSERT INTO `product_images` (`id`, `product_id`, `url`, `alt_text`, `is_primary`, `sort_order`) VALUES
-- iPhone 15 Pro Max
('i0000001-0000-0000-0000-000000000000','b0000001-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80','Apple iPhone 15 Pro Max Natural Titanium',1,0),
('i0000002-0000-0000-0000-000000000000','b0000001-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80','iPhone camera system closeup',0,1),
-- Samsung S24 Ultra
('i0000003-0000-0000-0000-000000000000','b0000002-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80','Samsung Galaxy S24 Ultra Titanium Black',1,0),
('i0000004-0000-0000-0000-000000000000','b0000002-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=800&q=80','Samsung Galaxy S24 Ultra side view',0,1),
-- Xiaomi 14
('i0000005-0000-0000-0000-000000000000','b0000003-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1592750651370-9afd36a02dc4?auto=format&fit=crop&w=800&q=80','Xiaomi 14 5G Black',1,0),
-- OPPO Reno12 Pro
('i0000006-0000-0000-0000-000000000000','b0000004-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=800&q=80','OPPO Reno12 Pro Space Brown',1,0),
-- iPad Air M2
('i0000007-0000-0000-0000-000000000000','b0000005-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1544244015-0df4cec9b32d?auto=format&fit=crop&w=800&q=80','Apple iPad Air M2 Blue',1,0),
('i0000008-0000-0000-0000-000000000000','b0000005-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1621330396173-e41b1cafd17f?auto=format&fit=crop&w=800&q=80','iPad Air M2 with keyboard',0,1),
-- Samsung Tab S9 FE
('i0000009-0000-0000-0000-000000000000','b0000006-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=800&q=80','Samsung Galaxy Tab S9 FE Gray',1,0),
-- MacBook Air M3
('i0000010-0000-0000-0000-000000000000','b0000007-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80','Apple MacBook Air M3 Midnight',1,0),
('i0000011-0000-0000-0000-000000000000','b0000007-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80','MacBook Air open on desk',0,1),
-- ASUS ROG
('i0000012-0000-0000-0000-000000000000','b0000008-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=800&q=80','ASUS ROG Zephyrus G14 gaming laptop',1,0),
('i0000013-0000-0000-0000-000000000000','b0000008-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80','ASUS ROG keyboard RGB',0,1),
-- HP Pavilion
('i0000014-0000-0000-0000-000000000000','b0000009-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80','HP Pavilion 15 laptop',1,0),
-- Acer Aspire 5
('i0000015-0000-0000-0000-000000000000','b0000010-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80','Acer Aspire 5 laptop silver',1,0),
-- LG UltraGear Monitor
('i0000016-0000-0000-0000-000000000000','b0000011-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80','LG UltraGear 27 QHD gaming monitor',1,0),
-- Dell S2722DC
('i0000017-0000-0000-0000-000000000000','b0000012-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80','Dell 27 QHD USB-C monitor on desk',1,0),
-- Sony WH-1000XM5
('i0000018-0000-0000-0000-000000000000','b0000013-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80','Sony WH-1000XM5 headphones',1,0),
('i0000019-0000-0000-0000-000000000000','b0000013-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1484704849700-f032ad7bf74a?auto=format&fit=crop&w=800&q=80','Sony headphones on white background',0,1),
-- AirPods Pro
('i0000020-0000-0000-0000-000000000000','b0000014-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80','Apple AirPods Pro 2nd Gen',1,0),
('i0000021-0000-0000-0000-000000000000','b0000014-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1610438235354-a6ae5528385c?auto=format&fit=crop&w=800&q=80','AirPods Pro open case',0,1),
-- JBL Tune 770NC
('i0000022-0000-0000-0000-000000000000','b0000015-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80','JBL Tune 770NC wireless headphones',1,0),
-- JBL Charge 5
('i0000023-0000-0000-0000-000000000000','b0000016-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80','JBL Charge 5 portable speaker',1,0),
-- Anker Soundcore
('i0000024-0000-0000-0000-000000000000','b0000017-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80','Anker Soundcore Motion X600 speaker',1,0),
-- Samsung QLED TV
('i0000025-0000-0000-0000-000000000000','b0000018-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1593359677879-a4bb92f4e8e4?auto=format&fit=crop&w=800&q=80','Samsung 55 QLED 4K smart TV',1,0),
('i0000026-0000-0000-0000-000000000000','b0000018-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1571415060716-baff5f717c9e?auto=format&fit=crop&w=800&q=80','Samsung QLED TV in living room',0,1),
-- LG NanoCell TV
('i0000027-0000-0000-0000-000000000000','b0000019-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=80','LG 43 NanoCell 4K Google TV',1,0),
-- Philips Hue
('i0000028-0000-0000-0000-000000000000','b0000020-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80','Philips Hue smart bulb glowing',1,0),
('i0000029-0000-0000-0000-000000000000','b0000020-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1513506003901-1e6a35099fb6?auto=format&fit=crop&w=800&q=80','Philips Hue color ambiance room',0,1),
-- Syska Bulbs
('i0000030-0000-0000-0000-000000000000','b0000021-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=800&q=80','LED bulbs pack',1,0),
-- Govee LED Strip
('i0000031-0000-0000-0000-000000000000','b0000022-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=800&q=80','Govee RGBIC LED strip colorful',1,0),
('i0000032-0000-0000-0000-000000000000','b0000022-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1604869515882-4d10fa4b0492?auto=format&fit=crop&w=800&q=80','LED strip lights bedroom ambiance',0,1),
-- TP-Link Tapo LED
('i0000033-0000-0000-0000-000000000000','b0000023-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1616132236540-5e9d2ee7d73f?auto=format&fit=crop&w=800&q=80','TP-Link Tapo L930 LED strip',1,0),
-- Xiaomi Desk Lamp
('i0000034-0000-0000-0000-000000000000','b0000024-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80','Xiaomi Mi smart LED desk lamp',1,0),
('i0000035-0000-0000-0000-000000000000','b0000024-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1565814636199-ae8133055c1c?auto=format&fit=crop&w=800&q=80','Desk lamp on workspace',0,1),
-- BenQ Lamp
('i0000036-0000-0000-0000-000000000000','b0000025-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80','BenQ e-reading LED swing arm lamp',1,0),
-- Echo Dot
('i0000037-0000-0000-0000-000000000000','b0000026-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=800&q=80','Amazon Echo Dot 5th Gen',1,0),
('i0000038-0000-0000-0000-000000000000','b0000026-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80','Echo Dot on bedside table',0,1),
-- Xiaomi Camera
('i0000039-0000-0000-0000-000000000000','b0000027-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80','Xiaomi Smart Camera C400 white',1,0),
-- TP-Link Smart Plug
('i0000040-0000-0000-0000-000000000000','b0000028-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80','TP-Link Kasa smart plug',1,0),
-- Anker Charger
('i0000041-0000-0000-0000-000000000000','b0000029-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80','Anker 735 GaN 65W charger',1,0),
('i0000042-0000-0000-0000-000000000000','b0000029-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1593642703055-4b8d6e2b3d3e?auto=format&fit=crop&w=800&q=80','USB-C charger and cable',0,1),
-- Baseus Cable
('i0000043-0000-0000-0000-000000000000','b0000030-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=800&q=80','Baseus 240W USB-C cable braided',1,0),
-- Anker Power Bank
('i0000044-0000-0000-0000-000000000000','b0000031-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1609592328571-4b35b8de9b73?auto=format&fit=crop&w=800&q=80','Anker 737 PowerCore power bank',1,0),
('i0000045-0000-0000-0000-000000000000','b0000031-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1623126908029-58cb08a2b272?auto=format&fit=crop&w=800&q=80','Power bank charging multiple devices',0,1),
-- Baseus Blade
('i0000046-0000-0000-0000-000000000000','b0000032-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1605065441659-ee77f7df7d50?auto=format&fit=crop&w=800&q=80','Baseus Blade 100W slim power bank',1,0),
-- Keychron K2 Pro
('i0000047-0000-0000-0000-000000000000','b0000033-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80','Keychron K2 Pro mechanical keyboard RGB',1,0),
('i0000048-0000-0000-0000-000000000000','b0000033-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=800&q=80','Keychron keyboard on desk setup',0,1),
-- Logitech MX Master 3S
('i0000049-0000-0000-0000-000000000000','b0000034-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80','Logitech MX Master 3S wireless mouse',1,0),
('i0000050-0000-0000-0000-000000000000','b0000034-0000-0000-0000-000000000000','https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80','MX Master 3S side view',0,1);

-- ─── PRODUCT VARIANTS ─────────────────────────────────────────────────────────

INSERT INTO `product_variants` (`id`, `product_id`, `name`, `sku`, `price_modifier`, `stock_quantity`, `attributes`, `is_active`) VALUES
-- iPhone 15 Pro Max: storage options
('v0000001-0000-0000-0000-000000000000','b0000001-0000-0000-0000-000000000000','256GB Natural Titanium','APL-IP15PM-256-NT',0.00,20,'{"storage":"256GB","color":"Natural Titanium"}',1),
('v0000002-0000-0000-0000-000000000000','b0000001-0000-0000-0000-000000000000','512GB Natural Titanium','APL-IP15PM-512-NT',5000.00,15,'{"storage":"512GB","color":"Natural Titanium"}',1),
('v0000003-0000-0000-0000-000000000000','b0000001-0000-0000-0000-000000000000','256GB Black Titanium','APL-IP15PM-256-BT',0.00,10,'{"storage":"256GB","color":"Black Titanium"}',1),
-- Samsung S24 Ultra: storage options
('v0000004-0000-0000-0000-000000000000','b0000002-0000-0000-0000-000000000000','256GB Titanium Black','SAM-S24U-256-BLK',-5000.00,12,'{"storage":"256GB","color":"Titanium Black"}',1),
('v0000005-0000-0000-0000-000000000000','b0000002-0000-0000-0000-000000000000','512GB Titanium Black','SAM-S24U-512-BLK',0.00,15,'{"storage":"512GB","color":"Titanium Black"}',1),
('v0000006-0000-0000-0000-000000000000','b0000002-0000-0000-0000-000000000000','512GB Titanium Gray','SAM-S24U-512-GRY',0.00,11,'{"storage":"512GB","color":"Titanium Gray"}',1),
-- MacBook Air M3: color options
('v0000007-0000-0000-0000-000000000000','b0000007-0000-0000-0000-000000000000','Midnight 8GB/256GB','APL-MBA-M3-8-256-MN',0.00,10,'{"color":"Midnight","ram":"8GB","storage":"256GB"}',1),
('v0000008-0000-0000-0000-000000000000','b0000007-0000-0000-0000-000000000000','Starlight 8GB/256GB','APL-MBA-M3-8-256-SL',0.00,9,'{"color":"Starlight","ram":"8GB","storage":"256GB"}',1),
('v0000009-0000-0000-0000-000000000000','b0000007-0000-0000-0000-000000000000','Midnight 16GB/512GB','APL-MBA-M3-16-512-MN',10000.00,9,'{"color":"Midnight","ram":"16GB","storage":"512GB"}',1),
-- Sony WH-1000XM5: color options
('v0000010-0000-0000-0000-000000000000','b0000013-0000-0000-0000-000000000000','Black','SNY-WH1000XM5-BLK',0.00,22,'{"color":"Black"}',1),
('v0000011-0000-0000-0000-000000000000','b0000013-0000-0000-0000-000000000000','Silver','SNY-WH1000XM5-SLV',0.00,20,'{"color":"Silver"}',1),
-- JBL Charge 5: color options
('v0000012-0000-0000-0000-000000000000','b0000016-0000-0000-0000-000000000000','Blue','JBL-CHG5-BLU',0.00,16,'{"color":"Blue"}',1),
('v0000013-0000-0000-0000-000000000000','b0000016-0000-0000-0000-000000000000','Black','JBL-CHG5-BLK',0.00,16,'{"color":"Black"}',1),
('v0000014-0000-0000-0000-000000000000','b0000016-0000-0000-0000-000000000000','Red','JBL-CHG5-RED',0.00,16,'{"color":"Red"}',1),
-- Keychron K2 Pro: switch options
('v0000015-0000-0000-0000-000000000000','b0000033-0000-0000-0000-000000000000','Red Switch (Linear)','KCN-K2PRO-RED',0.00,10,'{"switch":"Keychron K Pro Red","type":"Linear"}',1),
('v0000016-0000-0000-0000-000000000000','b0000033-0000-0000-0000-000000000000','Brown Switch (Tactile)','KCN-K2PRO-BRN',0.00,10,'{"switch":"Keychron K Pro Brown","type":"Tactile"}',1),
('v0000017-0000-0000-0000-000000000000','b0000033-0000-0000-0000-000000000000','Blue Switch (Clicky)','KCN-K2PRO-BLU',0.00,10,'{"switch":"Keychron K Pro Blue","type":"Clicky"}',1);

-- ─── ADMIN USER ───────────────────────────────────────────────────────────────

INSERT IGNORE INTO `users` (`id`, `first_name`, `last_name`, `email`, `password`, `role`, `is_active`, `is_verified`)
VALUES (
  'admin000-0000-0000-0000-000000000001',
  'Admin', 'YourStore',
  'admin@yourstore.ph',
  '$2a$12$pmNSkh.IG/qn1Tmdvl8Mne87el83ceNHLCaUPjZT9LCyFkF0Jt7fq',
  'super_admin', 1, 1
);
