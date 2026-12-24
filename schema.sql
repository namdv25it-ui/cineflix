-- CineFlix Pro - schema MySQL 5.7+/8.x hoặc MariaDB 10.3+
-- Chạy: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS cineflix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cineflix;
SET NAMES utf8mb4;

DROP TABLE IF EXISTS login_attempts, favorites, reviews, movie_cast, movies, users;

CREATE TABLE users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('user','admin') NOT NULL DEFAULT 'user',
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE movies (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(190) NOT NULL,
    english_title VARCHAR(190) NOT NULL DEFAULT '',
    category      ENUM('Action','Sci-Fi','Drama','Animation','Horror') NOT NULL,
    type          ENUM('movie','series','anime') NOT NULL DEFAULT 'movie',
    year          SMALLINT UNSIGNED NOT NULL,
    rating        DECIMAL(2,1) NOT NULL DEFAULT 0.0,
    duration      VARCHAR(50)  NOT NULL DEFAULT '',
    badge         VARCHAR(50)  NOT NULL DEFAULT '',
    poster        VARCHAR(1000) NOT NULL,
    backdrop      VARCHAR(1000) NOT NULL,
    description   TEXT NOT NULL,
    episodes      SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    video_url     VARCHAR(1000) NULL,
    trailer_url   VARCHAR(1000) NULL,
    views         INT UNSIGNED NOT NULL DEFAULT 0,
    is_featured   TINYINT(1) NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_category (category),
    INDEX idx_featured (is_featured),
    INDEX idx_views (views)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE movie_cast (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_id   INT UNSIGNED NOT NULL,
    name       VARCHAR(100) NOT NULL,
    role       VARCHAR(100) NOT NULL DEFAULT '',
    img        VARCHAR(1000) NULL,
    sort_order SMALLINT NOT NULL DEFAULT 0,
    INDEX idx_movie (movie_id),
    INDEX idx_name (name),
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reviews (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_id   INT UNSIGNED NOT NULL,
    user_id    INT UNSIGNED NOT NULL,
    rating     TINYINT UNSIGNED NOT NULL,
    comment    TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_movie (user_id, movie_id),
    INDEX idx_movie_time (movie_id, created_at),
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE favorites (
    user_id    INT UNSIGNED NOT NULL,
    movie_id   INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, movie_id),
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE login_attempts (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ip         VARCHAR(45) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip_time (ip, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================== DỮ LIỆU MẪU =====================
SET @video = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

INSERT INTO movies (id, title, english_title, category, type, year, rating, duration, badge, poster, backdrop, description, episodes, video_url, views, is_featured) VALUES
(1, 'Avatar: Dòng Chảy Của Nước', 'Avatar: The Way of Water', 'Sci-Fi', 'movie', 2026, 4.9, '192 phút', 'Bom Tấn',
 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1920&q=80',
 'Hành trình đầy cảm xúc và choáng ngợp tại vùng nước Pandora xa xôi. Jake Sully và Neytiri phải chiến đấu bảo vệ gia đình trước những hiểm họa mới từ loài người.', 1, @video, 9800, 1),
(2, 'Kẻ Săn Đêm: Vô Hạn Thành', 'Demon Slayer: Infinity Castle', 'Animation', 'anime', 2026, 4.8, '115 phút', 'Hot Anime',
 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
 'Tanjiro và các thành viên Sát Quỷ Đội bước vào Vô Hạn Thành huyền bí để đối đầu trực diện với Chúa quỷ Muzan Kibutsuji trong trận chiến sinh tử cuối cùng.', 12, @video, 8700, 1),
(3, 'Oppenheimer: Kẻ Hủy Diệt Thế Giới', 'Oppenheimer', 'Drama', 'movie', 2025, 4.9, '180 phút', 'Oscar 2025',
 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1920&q=80',
 'Câu chuyện có thật về nhà vật lý thiên tài J. Robert Oppenheimer và vai trò cốt lõi của ông trong việc chế tạo quả bom nguyên tử đầu tiên trong lịch sử nhân loại.', 1, @video, 7600, 1),
(4, 'Trò Chơi Con Mực - Phần 2', 'Squid Game Season 2', 'Action', 'series', 2026, 4.7, '8 Tập', 'Phim Bộ Hot',
 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
 'Gi Seong-hyun quay trở lại đấu trường sinh tử với quyết tâm lật tẩy tổ chức đằng sau trò chơi tàn độc và cứu lấy những người vô tội còn lại.', 8, @video, 6500, 0),
(5, 'Dune: Hành Tinh Cát - Phần Hai', 'Dune: Part Two', 'Sci-Fi', 'movie', 2025, 4.9, '166 phút', 'Bom Tấn',
 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
 'Paul Atreides hợp sức với Chani và người Fremen trên hành trình báo thù những kẻ đã hủy diệt gia tộc mình, đối mặt với lựa chọn giữa tình yêu và số mệnh vũ trụ.', 1, @video, 5400, 0),
(6, 'Ngôi Nhà Ma Ám 2', 'The Conjuring 4', 'Horror', 'movie', 2026, 4.5, '112 phút', 'Kinh Dị',
 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
 'Vợ chồng nhà ngoại cảm Ed và Lorraine Warren đối mặt với vụ án hắc ám nhất trong sự nghiệp điều tra tâm linh của họ.', 1, @video, 3200, 0);

INSERT INTO movie_cast (movie_id, name, role, img, sort_order) VALUES
(1, 'Sam Worthington', 'Jake Sully', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', 0),
(1, 'Zoe Saldana', 'Neytiri', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', 1),
(1, 'Sigourney Weaver', 'Kiri', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80', 2),
(1, 'Stephen Lang', 'Miles Quaritch', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', 3),
(2, 'Natsuki Hanae', 'Tanjiro Kamado', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80', 0),
(2, 'Akari Kito', 'Nezuko Kamado', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', 1),
(3, 'Cillian Murphy', 'J. Robert Oppenheimer', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80', 0),
(3, 'Emily Blunt', 'Kitty Oppenheimer', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80', 1),
(4, 'Lee Jung-jae', 'Seong Gi-hun', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80', 0),
(4, 'Lee Byung-hun', 'Front Man', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80', 1),
(5, 'Timothée Chalamet', 'Paul Atreides', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', 0),
(5, 'Zendaya', 'Chani', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', 1),
(6, 'Patrick Wilson', 'Ed Warren', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80', 0),
(6, 'Vera Farmiga', 'Lorraine Warren', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80', 1);

-- Không tạo sẵn tài khoản admin (tránh mật khẩu mặc định).
-- Đăng ký 1 tài khoản trên web, rồi nâng quyền:
--   UPDATE cineflix.users SET role = 'admin' WHERE email = 'ban@example.com';
