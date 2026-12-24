-- CineFlix Pro v3 - bảng BỔ SUNG (không sửa/xóa bảng cũ trong schema.sql).
-- App tự chạy file này lúc khởi động (config/migrate.js); cũng có thể import tay:
--   mysql -u root -p cineflix < database/pro_addon.sql
USE cineflix;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS plans (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code        VARCHAR(30)  NOT NULL UNIQUE,
    name        VARCHAR(60)  NOT NULL,
    months      SMALLINT UNSIGNED NOT NULL,
    price       INT UNSIGNED NOT NULL,
    description VARCHAR(255) NOT NULL DEFAULT '',
    is_active   TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coupons (
    code       VARCHAR(30) PRIMARY KEY,
    percent    TINYINT UNSIGNED NOT NULL,
    max_uses   INT UNSIGNED NOT NULL DEFAULT 0,
    used       INT UNSIGNED NOT NULL DEFAULT 0,
    expires_at DATE NULL,
    is_active  TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT chk_coupon_percent CHECK (percent BETWEEN 1 AND 90)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code        VARCHAR(24) NOT NULL UNIQUE,
    user_id     INT UNSIGNED NOT NULL,
    plan_id     INT UNSIGNED NOT NULL,
    amount      INT UNSIGNED NOT NULL,
    discount    INT UNSIGNED NOT NULL DEFAULT 0,
    coupon_code VARCHAR(30) NULL,
    method      ENUM('momo','bank','card') NOT NULL,
    status      ENUM('pending','paid','cancelled') NOT NULL DEFAULT 'pending',
    starts_at   DATETIME NULL,
    expires_at  DATETIME NULL,
    paid_at     DATETIME NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_status (user_id, status),
    INDEX idx_status_time (status, created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES plans(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS movie_vip (
    movie_id INT UNSIGNED PRIMARY KEY,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS watch_history (
    user_id    INT UNSIGNED NOT NULL,
    movie_id   INT UNSIGNED NOT NULL,
    episode    SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    position   INT UNSIGNED NOT NULL DEFAULT 0,
    duration   INT UNSIGNED NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, movie_id),
    INDEX idx_user_time (user_id, updated_at),
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- @@SEED  (migrate.js chỉ chạy phần dưới đây ở lần khởi tạo đầu tiên)
-- Dữ liệu mẫu (chỉ chèn nếu chưa có)
INSERT IGNORE INTO plans (id, code, name, months, price, description) VALUES
(1, 'vip-1',  'VIP 1 tháng',  1,  49000,  'Xem toàn bộ phim VIP, không giới hạn trong 30 ngày'),
(2, 'vip-6',  'VIP 6 tháng',  6,  249000, 'Tiết kiệm 15% so với mua lẻ từng tháng'),
(3, 'vip-12', 'VIP 12 tháng', 12, 449000, 'Gói tiết kiệm nhất, giảm gần 25%');
INSERT IGNORE INTO coupons (code, percent, max_uses) VALUES ('WELCOME10', 10, 0), ('CINE20', 20, 100);
INSERT IGNORE INTO movie_vip (movie_id) SELECT id FROM movies WHERE id IN (1, 5);
