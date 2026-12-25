create database chomay character set utf8mb4 collate utf8mb4_uni;
use cho may;
-- tạo bảng người dùng
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,   -- id là khóa chính

    email VARCHAR(254) NOT NULL UNIQUE,         -- email không được trùng một email không được tạo nhiều mk
    password_hash VARCHAR(255) NOT NULL,        -- mk chỉ được lưu dưới dạng hash

    full_name VARCHAR(100) NOT NULL,                -- name không được trống
    phone VARCHAR(20),

    role ENUM('buyer', 'admin')                     -- mặc định ban đầu chỉ là buyer
        NOT NULL DEFAULT 'buyer',

    account_status ENUM('active', 'disabled', 'deleted')               -- trạng thái tài khoản
        NOT NULL DEFAULT 'active',

    admin_slot TINYINT                                                  -- chỉ có 1 tài khoản addmin
        GENERATED ALWAYS AS (
            CASE WHEN role = 'admin' THEN 1 ELSE NULL END
        ) STORED,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,                     -- ghi lại thời gian tạo và cập nhật dữ liệu
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_users_admin_slot (admin_slot)             -- chỉ 1 admin  
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

 CREATE TABLE IF NOT EXISTS stores (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id BIGINT UNSIGNED NOT NULL UNIQUE, -- mỗi tk có 1 gian hàng

    store_name VARCHAR(120) NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    description TEXT,

    status ENUM('active', 'suspended', 'closed')
        NOT NULL DEFAULT 'active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_stores_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
    id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(80) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,

    sort_order SMALLINT UNSIGNED DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO categories (name, slug, sort_order)
VALUES
('Tiêu dùng', 'tieu-dung', 1),
('Thời trang', 'thoi-trang', 2),
('Mỹ phẩm', 'my-pham', 3),
('Điện tử', 'dien-tu', 4),
('Xe cộ', 'xe-co', 5);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    store_id BIGINT UNSIGNED NOT NULL,
    category_id SMALLINT UNSIGNED NOT NULL,

    name VARCHAR(200) NOT NULL,
    description TEXT,

    price_vnd BIGINT UNSIGNED NOT NULL,
    stock_qty INT UNSIGNED NOT NULL DEFAULT 0,

    image_path VARCHAR(255),

    status ENUM('active', 'hidden', 'deleted')
        NOT NULL DEFAULT 'active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_products_store (store_id, status),
    INDEX idx_products_category (category_id, status),

    CONSTRAINT fk_products_store
        FOREIGN KEY (store_id)
        REFERENCES stores(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE RESTRICT,

    CHECK (price_vnd >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
 
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    order_code VARCHAR(32) NOT NULL UNIQUE,

    buyer_user_id BIGINT UNSIGNED NOT NULL,
    store_id BIGINT UNSIGNED NOT NULL,

    status ENUM(
        'pending',
        'confirmed',
        'shipping',
        'completed',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    subtotal_vnd BIGINT UNSIGNED NOT NULL,
    shipping_fee_vnd BIGINT UNSIGNED NOT NULL DEFAULT 0,
    total_vnd BIGINT UNSIGNED NOT NULL,

    receiver_name VARCHAR(120) NOT NULL,
    receiver_phone VARCHAR(20) NOT NULL,
    shipping_address VARCHAR(500) NOT NULL,

    note VARCHAR(500),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_orders_buyer (buyer_user_id, created_at),
    INDEX idx_orders_store (store_id, status, created_at),

    CONSTRAINT fk_orders_buyer
        FOREIGN KEY (buyer_user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_orders_store
        FOREIGN KEY (store_id)
        REFERENCES stores(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
 
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    order_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED,

    product_name VARCHAR(200) NOT NULL,

    unit_price_vnd BIGINT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    line_total_vnd BIGINT UNSIGNED NOT NULL,

    CONSTRAINT fk_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE SET NULL,

    CHECK (quantity > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


