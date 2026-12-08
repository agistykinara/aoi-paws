-- phpMyAdmin / MySQL 8.x SQL Dump
-- Database: `petshop_pangkalpinang_30424110811`
-- Complete schema & seed for AOI PAWS (GIS, Penilaian Kelayakan, User Profile, & Aoi Go! Live Chat)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `petshop_pangkalpinang_30424110811`
--
CREATE DATABASE IF NOT EXISTS `petshop_pangkalpinang_30424110811` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `petshop_pangkalpinang_30424110811`;

-- --------------------------------------------------------

--
-- Table structure for table `pet_shops`
--

DROP TABLE IF EXISTS `delivery_messages`;
DROP TABLE IF EXISTS `delivery_chats`;
DROP TABLE IF EXISTS `user_profiles`;
DROP TABLE IF EXISTS `favorites`;
DROP TABLE IF EXISTS `assessments`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `services`;
DROP TABLE IF EXISTS `pet_shops`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `pet_shops` (
  `shop_id` int NOT NULL AUTO_INCREMENT,
  `shop_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `address` text COLLATE utf8mb4_general_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `location` point NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`shop_id`),
  SPATIAL KEY `location` (`location`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `pet_shops` (`shop_id`, `shop_name`, `address`, `phone`, `description`, `location`, `created_at`) VALUES
(1, 'Bangka Petcare & Petshop', 'Jl. Fatmawati, Jl. Kampak No.121, Bukit Merapin, Gerunggang, Pangkalpinang', '0822-1407-1717', 'Pet shop yang menyediakan berbagai kebutuhan hewan peliharaan.', 0xe61000000101000000cfa3e2ff8e855a407eb960ba5ae800c0, '2026-11-03 12:51:42'),
(2, 'Premiere Pet Store', 'Jl. Depati Hamzah, Semabung Lama, Kec. Bukitintan, Kota Pangkal Pinang, Kepulauan Bangka Belitung 33684', '0819-4944-3554', 'Pet store yang menyediakan kebutuhan hewan peliharaan.', 0xe61000000101000000e3d418be4f885a40270a3e17571601c0, '2026-11-03 12:51:42'),
(3, 'Gaga Petshop ,Pet Grooming & Pet Hotel', 'Perumahan genio city residence 2, Jl. R.Hundani Masuk perumahan gang pertama BLOK A NO.10, paling, ujung barisan kanan, Kota Pangkal Pinang', '0822-9960-5686', 'Menyediakan berbagai kebutuhan hewan peliharaan.', 0xe6100000010100000089b7cebf5d875a400723f609a0c800c0, '2026-11-03 12:51:42'),
(4, 'BABELIA VET', 'Jl. Depati Hamzah, Air Itam, Kec. Bukitintan, Kota Pangkal Pinang', '0823-6071-9941', 'Menyediakan berbagai kebutuhan hewan peliharaan.', 0xe61000000101000000354415fe8c895a405a5e5e25c42101c0, '2026-11-03 12:51:42'),
(5, 'NAGASATWA Pet Shop & Vet Care', 'Jl. Depati Hamzah, Air Itam, Kec. Bukitintan, Kota Pangkal Pinang', '0823-6071-9941', 'Menyediakan berbagai kebutuhan hewan peliharaan.', 0xe610000001010000008db62a89ec895a40c7f143a5112301c0, '2026-11-03 12:51:42');

-- --------------------------------------------------------

--
-- Table structure for table `assessments`
--

CREATE TABLE `assessments` (
  `assessment_id` int NOT NULL AUTO_INCREMENT,
  `shop_id` int NOT NULL,
  `cleanliness` int NOT NULL,
  `facilities` int NOT NULL,
  `products` int NOT NULL,
  `service_quality` int NOT NULL,
  `total_score` decimal(5,2) DEFAULT NULL,
  `eligibility` enum('Layak','Kurang Layak') COLLATE utf8mb4_general_ci DEFAULT NULL,
  `assessment_date` date DEFAULT NULL,
  PRIMARY KEY (`assessment_id`),
  KEY `shop_id` (`shop_id`),
  CONSTRAINT `assessments_ibfk_1` FOREIGN KEY (`shop_id`) REFERENCES `pet_shops` (`shop_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `assessments` (`assessment_id`, `shop_id`, `cleanliness`, `facilities`, `products`, `service_quality`, `total_score`, `eligibility`, `assessment_date`) VALUES
(1, 1, 4, 4, 5, 4, 17.00, 'Layak', '2026-11-03'),
(2, 2, 4, 4, 5, 5, 18.00, 'Layak', '2026-11-03'),
(3, 3, 4, 4, 4, 5, 17.00, 'Layak', '2026-11-03'),
(4, 4, 5, 4, 4, 5, 18.00, 'Layak', '2026-11-03'),
(5, 5, 3, 3, 3, 3, 12.00, 'Kurang Layak', '2026-11-03');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `review_id` int NOT NULL AUTO_INCREMENT,
  `shop_id` int NOT NULL,
  `rating` int NOT NULL,
  `comment` text COLLATE utf8mb4_general_ci,
  PRIMARY KEY (`review_id`),
  KEY `shop_id` (`shop_id`),
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`shop_id`) REFERENCES `pet_shops` (`shop_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `reviews` (`review_id`, `shop_id`, `rating`, `comment`) VALUES
(1, 1, 1, 'Ulasan Google Maps - Rina Alqurnia: Mengeluhkan cara petugas menjawab pertanyaan yang dinilai kurang sopan. Ringkasan dari komentar yang terlihat.'),
(2, 1, 3, 'Ulasan Google Maps - Etty Afriani Yarmin: Mengeluhkan respons lambat ketika bertanya tentang vaksin hewan. Ringkasan dari komentar yang terlihat.'),
(3, 2, 5, 'Google Maps - Felsia Samsung: Harga terjangkau, tempat nyaman, staf ramah, dan produk lengkap.'),
(4, 2, 5, 'Google Maps - Veni Yulidarsi: Harga terjangkau, staf ramah dan membantu pelanggan, serta pengalaman grooming memuaskan.'),
(5, 3, 5, 'Google Maps - Sasa Sasa: Staf ramah, pelayanan pet hotel baik, kucing dirawat dengan baik dan pulang dalam keadaan sehat. Kekurangannya lokasi jauh dari rumah.'),
(6, 3, 4, 'Google Maps - Fahrudin Ju: Pelayanan ramah dan cukup memuaskan.'),
(7, 4, 5, 'Google Maps - Monix Jim: Hasil grooming bersih dan wangi.'),
(8, 4, 5, 'Google Maps - Brenda Vanessa: Dokter ramah dan pengalaman vaksinasi kucing dinilai baik.'),
(9, 5, 1, 'Google Maps - Agil Wahyu: Mengeluhkan sikap kasir dan kurangnya penjelasan mengenai kategori ukuran grooming kucing.'),
(10, 5, 1, 'Google Maps - Jg Dfg: Mengeluhkan pelayanan kasir yang dinilai sangat buruk.');

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `service_id` int NOT NULL AUTO_INCREMENT,
  `shop_id` int NOT NULL,
  `service_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `category` enum('produk','layanan') COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  PRIMARY KEY (`service_id`),
  KEY `shop_id` (`shop_id`),
  CONSTRAINT `services_ibfk_1` FOREIGN KEY (`shop_id`) REFERENCES `pet_shops` (`shop_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `services` (`service_id`, `shop_id`, `service_name`, `category`, `description`) VALUES
(1, 1, 'Penjualan Kebutuhan Hewan', 'produk', 'Layanan penjualan kebutuhan hewan peliharaan'),
(2, 2, 'Penjualan Kebutuhan Hewan', 'produk', 'Layanan penjualan kebutuhan hewan peliharaan'),
(3, 3, 'Grooming', 'layanan', 'Layanan perawatan dan pembersihan hewan'),
(4, 3, 'Penitipan Hewan', 'layanan', 'Layanan penitipan hewan sementara'),
(5, 4, 'Konsultasi Kesehatan Hewan', 'layanan', 'Layanan konsultasi kesehatan hewan'),
(6, 5, 'Konsultasi Kesehatan Hewan', 'layanan', 'Layanan konsultasi kesehatan hewan');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Default user: aoipaws@gmail.com / aoi123 (bcrypt hash)
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES
(1, 'AOI PAWS User', 'aoipaws@gmail.com', '$2b$10$M9dpXOwGEGyLtkbaqPZV6.YdXzaLyffd3jkpMVX8svCjwDvptWQT6', '2026-12-08 00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `user_profiles`
--

CREATE TABLE `user_profiles` (
  `user_id` int NOT NULL,
  `full_name` varchar(120) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `avatar_url` mediumtext COLLATE utf8mb4_general_ci,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `user_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `user_profiles` (`user_id`, `full_name`, `avatar_url`) VALUES
(1, 'Pet Lover Pangkalpinang', '/src/assets/images/hero_aoi_paws_cute_1796731009353.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `user_id` int NOT NULL,
  `shop_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`shop_id`),
  KEY `shop_id` (`shop_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`shop_id`) REFERENCES `pet_shops` (`shop_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `delivery_chats` (Aoi Go! Live Chat)
--

CREATE TABLE `delivery_chats` (
  `thread_id` int NOT NULL AUTO_INCREMENT,
  `chat_secret` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `sender_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `sender_email` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `whatsapp_number` varchar(30) COLLATE utf8mb4_general_ci NOT NULL,
  `shop_id` int DEFAULT NULL,
  `status` enum('Menunggu','Diproses','Selesai') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Menunggu',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`thread_id`),
  KEY `shop_id` (`shop_id`),
  CONSTRAINT `delivery_chats_ibfk_1` FOREIGN KEY (`shop_id`) REFERENCES `pet_shops` (`shop_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `delivery_messages` (Aoi Go! Live Chat Messages)
--

CREATE TABLE `delivery_messages` (
  `message_id` int NOT NULL AUTO_INCREMENT,
  `thread_id` int NOT NULL,
  `sender` enum('user','admin') COLLATE utf8mb4_general_ci NOT NULL,
  `message_text` text COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`message_id`),
  KEY `thread_id` (`thread_id`),
  CONSTRAINT `delivery_messages_ibfk_1` FOREIGN KEY (`thread_id`) REFERENCES `delivery_chats` (`thread_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
