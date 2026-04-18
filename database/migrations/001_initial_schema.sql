-- Philippine E-Commerce Database Schema
-- MySQL 8.0+
-- Charset: utf8mb4 | Timezone: +08:00 (PST)

SET NAMES utf8mb4;
SET time_zone = '+08:00';

CREATE DATABASE IF NOT EXISTS `ecommerce_ph`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ecommerce_ph`;

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `users` (
  `id`                    CHAR(36)      NOT NULL DEFAULT (UUID()),
  `first_name`            VARCHAR(100)  NOT NULL,
  `last_name`             VARCHAR(100)  NOT NULL,
  `email`                 VARCHAR(255)  NOT NULL,
  `password`              VARCHAR(255)  DEFAULT NULL,
  `phone`                 VARCHAR(20)   DEFAULT NULL,
  `role`                  ENUM('customer','admin','super_admin') NOT NULL DEFAULT 'customer',
  `is_active`             TINYINT(1)    NOT NULL DEFAULT 1,
  `is_verified`           TINYINT(1)    NOT NULL DEFAULT 0,
  `verification_token`    VARCHAR(255)  DEFAULT NULL,
  `reset_password_token`  VARCHAR(255)  DEFAULT NULL,
  `reset_password_expires` DATETIME    DEFAULT NULL,
  `google_id`             VARCHAR(255)  DEFAULT NULL,
  `facebook_id`           VARCHAR(255)  DEFAULT NULL,
  `avatar`                VARCHAR(500)  DEFAULT NULL,
  `preferred_language`    ENUM('en','fil') NOT NULL DEFAULT 'en',
  `last_login`            DATETIME      DEFAULT NULL,
  `created_at`            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_email` (`email`),
  KEY `idx_google_id` (`google_id`),
  KEY `idx_facebook_id` (`facebook_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Categories ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `categories` (
  `id`                CHAR(36)     NOT NULL DEFAULT (UUID()),
  `name`              VARCHAR(100) NOT NULL,
  `name_fil`          VARCHAR(100) DEFAULT NULL,
  `slug`              VARCHAR(120) NOT NULL,
  `description`       TEXT         DEFAULT NULL,
  `description_fil`   TEXT         DEFAULT NULL,
  `image`             VARCHAR(500) DEFAULT NULL,
  `parent_id`         CHAR(36)     DEFAULT NULL,
  `is_active`         TINYINT(1)   NOT NULL DEFAULT 1,
  `sort_order`        INT          NOT NULL DEFAULT 0,
  `meta_title`        VARCHAR(200) DEFAULT NULL,
  `meta_description`  TEXT         DEFAULT NULL,
  `created_at`        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_slug` (`slug`),
  KEY `idx_parent_id` (`parent_id`),
  CONSTRAINT `fk_cat_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Products ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `products` (
  `id`                    CHAR(36)        NOT NULL DEFAULT (UUID()),
  `name`                  VARCHAR(255)    NOT NULL,
  `name_fil`              VARCHAR(255)    DEFAULT NULL,
  `slug`                  VARCHAR(280)    NOT NULL,
  `description`           TEXT            DEFAULT NULL,
  `description_fil`       TEXT            DEFAULT NULL,
  `short_description`     VARCHAR(500)    DEFAULT NULL,
  `sku`                   VARCHAR(100)    NOT NULL,
  `price`                 DECIMAL(10,2)   NOT NULL,
  `original_price`        DECIMAL(10,2)   DEFAULT NULL,
  `category_id`           CHAR(36)        NOT NULL,
  `stock_quantity`        INT             NOT NULL DEFAULT 0,
  `low_stock_threshold`   INT             NOT NULL DEFAULT 5,
  `weight`                DECIMAL(8,2)    DEFAULT NULL COMMENT 'kg',
  `dimensions`            JSON            DEFAULT NULL COMMENT '{length,width,height} cm',
  `is_active`             TINYINT(1)      NOT NULL DEFAULT 1,
  `is_featured`           TINYINT(1)      NOT NULL DEFAULT 0,
  `is_digital`            TINYINT(1)      NOT NULL DEFAULT 0,
  `tags`                  JSON            DEFAULT NULL,
  `brand`                 VARCHAR(100)    DEFAULT NULL,
  `rating_average`        DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
  `rating_count`          INT             NOT NULL DEFAULT 0,
  `sold_count`            INT             NOT NULL DEFAULT 0,
  `view_count`            INT             NOT NULL DEFAULT 0,
  `meta_title`            VARCHAR(200)    DEFAULT NULL,
  `meta_description`      TEXT            DEFAULT NULL,
  `created_at`            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_slug` (`slug`),
  UNIQUE KEY `uk_sku` (`sku`),
  KEY `idx_category` (`category_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_is_featured` (`is_featured`),
  KEY `idx_price` (`price`),
  FULLTEXT KEY `ft_search` (`name`, `name_fil`, `brand`),
  CONSTRAINT `fk_product_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Product Images ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `product_images` (
  `id`          CHAR(36)     NOT NULL DEFAULT (UUID()),
  `product_id`  CHAR(36)     NOT NULL,
  `url`         VARCHAR(500) NOT NULL,
  `alt_text`    VARCHAR(255) DEFAULT NULL,
  `is_primary`  TINYINT(1)   NOT NULL DEFAULT 0,
  `sort_order`  INT          NOT NULL DEFAULT 0,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  CONSTRAINT `fk_img_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Product Variants ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `product_variants` (
  `id`              CHAR(36)      NOT NULL DEFAULT (UUID()),
  `product_id`      CHAR(36)      NOT NULL,
  `name`            VARCHAR(100)  NOT NULL,
  `sku`             VARCHAR(100)  NOT NULL,
  `price_modifier`  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `stock_quantity`  INT           NOT NULL DEFAULT 0,
  `attributes`      JSON          DEFAULT NULL,
  `is_active`       TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  CONSTRAINT `fk_variant_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Coupons ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `coupons` (
  `id`                  CHAR(36)       NOT NULL DEFAULT (UUID()),
  `code`                VARCHAR(50)    NOT NULL,
  `type`                ENUM('percentage','fixed') NOT NULL,
  `value`               DECIMAL(10,2)  NOT NULL,
  `min_order_amount`    DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
  `max_discount_amount` DECIMAL(10,2)  DEFAULT NULL,
  `usage_limit`         INT            DEFAULT NULL,
  `usage_count`         INT            NOT NULL DEFAULT 0,
  `per_user_limit`      INT            NOT NULL DEFAULT 1,
  `is_active`           TINYINT(1)     NOT NULL DEFAULT 1,
  `starts_at`           DATETIME       DEFAULT NULL,
  `expires_at`          DATETIME       DEFAULT NULL,
  `created_at`          DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Carts ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `carts` (
  `id`          CHAR(36)    NOT NULL DEFAULT (UUID()),
  `user_id`     CHAR(36)    DEFAULT NULL,
  `session_id`  VARCHAR(255) DEFAULT NULL,
  `coupon_code` VARCHAR(50) DEFAULT NULL,
  `expires_at`  DATETIME    DEFAULT NULL,
  `created_at`  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_session_id` (`session_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Cart Items ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `cart_items` (
  `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
  `cart_id`     CHAR(36) NOT NULL,
  `product_id`  CHAR(36) NOT NULL,
  `variant_id`  CHAR(36) DEFAULT NULL,
  `quantity`    INT      NOT NULL DEFAULT 1,
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cart_id` (`cart_id`),
  CONSTRAINT `fk_item_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Orders ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `orders` (
  `id`                CHAR(36)        NOT NULL DEFAULT (UUID()),
  `order_number`      VARCHAR(50)     NOT NULL,
  `user_id`           CHAR(36)        NOT NULL,
  `status`            ENUM('pending','confirmed','processing','shipped','delivered','cancelled','refunded') NOT NULL DEFAULT 'pending',
  `payment_status`    ENUM('pending','paid','failed','refunded','partially_refunded') NOT NULL DEFAULT 'pending',
  `payment_method`    ENUM('gcash','maya','dragonpay','paypal','cod','credit_card') NOT NULL,
  `payment_reference` VARCHAR(255)    DEFAULT NULL,
  `payment_data`      JSON            DEFAULT NULL,
  `subtotal`          DECIMAL(12,2)   NOT NULL,
  `shipping_fee`      DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  `tax_amount`        DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  `discount_amount`   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  `total_amount`      DECIMAL(12,2)   NOT NULL,
  `coupon_code`       VARCHAR(50)     DEFAULT NULL,
  `shipping_address`  JSON            NOT NULL,
  `billing_address`   JSON            DEFAULT NULL,
  `shipping_courier`  ENUM('lbc','jnt','ninjavan','other') DEFAULT NULL,
  `tracking_number`   VARCHAR(100)    DEFAULT NULL,
  `shipped_at`        DATETIME        DEFAULT NULL,
  `delivered_at`      DATETIME        DEFAULT NULL,
  `notes`             TEXT            DEFAULT NULL,
  `admin_notes`       TEXT            DEFAULT NULL,
  `created_at`        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_number` (`order_number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_payment_status` (`payment_status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Order Items ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `order_items` (
  `id`               CHAR(36)      NOT NULL DEFAULT (UUID()),
  `order_id`         CHAR(36)      NOT NULL,
  `product_id`       CHAR(36)      NOT NULL,
  `variant_id`       CHAR(36)      DEFAULT NULL,
  `product_name`     VARCHAR(255)  NOT NULL,
  `product_sku`      VARCHAR(100)  NOT NULL,
  `variant_name`     VARCHAR(100)  DEFAULT NULL,
  `quantity`         INT           NOT NULL,
  `unit_price`       DECIMAL(10,2) NOT NULL,
  `total_price`      DECIMAL(12,2) NOT NULL,
  `product_snapshot` JSON          DEFAULT NULL,
  `created_at`       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  CONSTRAINT `fk_item_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Addresses ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `addresses` (
  `id`            CHAR(36)     NOT NULL DEFAULT (UUID()),
  `user_id`       CHAR(36)     NOT NULL,
  `label`         VARCHAR(50)  DEFAULT NULL,
  `first_name`    VARCHAR(100) NOT NULL,
  `last_name`     VARCHAR(100) NOT NULL,
  `phone`         VARCHAR(20)  NOT NULL,
  `address_line1` VARCHAR(255) NOT NULL,
  `address_line2` VARCHAR(255) DEFAULT NULL,
  `barangay`      VARCHAR(100) NOT NULL,
  `city`          VARCHAR(100) NOT NULL,
  `province`      VARCHAR(100) NOT NULL,
  `region`        VARCHAR(100) DEFAULT NULL,
  `postal_code`   VARCHAR(10)  NOT NULL,
  `country`       VARCHAR(50)  NOT NULL DEFAULT 'Philippines',
  `is_default`    TINYINT(1)   NOT NULL DEFAULT 0,
  `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `fk_addr_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Reviews ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `reviews` (
  `id`                   CHAR(36)  NOT NULL DEFAULT (UUID()),
  `user_id`              CHAR(36)  NOT NULL,
  `product_id`           CHAR(36)  NOT NULL,
  `order_id`             CHAR(36)  DEFAULT NULL,
  `rating`               TINYINT   NOT NULL,
  `title`                VARCHAR(200) DEFAULT NULL,
  `body`                 TEXT      DEFAULT NULL,
  `is_verified_purchase` TINYINT(1) NOT NULL DEFAULT 0,
  `is_approved`          TINYINT(1) NOT NULL DEFAULT 0,
  `helpful_count`        INT       NOT NULL DEFAULT 0,
  `images`               JSON      DEFAULT NULL,
  `created_at`           DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`           DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  KEY `idx_product_id` (`product_id`),
  CONSTRAINT `fk_rev_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_rev_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CHECK (`rating` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Wishlists ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `wishlists` (
  `id`          CHAR(36) NOT NULL DEFAULT (UUID()),
  `user_id`     CHAR(36) NOT NULL,
  `product_id`  CHAR(36) NOT NULL,
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  CONSTRAINT `fk_wish_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wish_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
