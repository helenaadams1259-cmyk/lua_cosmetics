
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `lua_cosmetics` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `lua_cosmetics`;
DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brands` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (14,'SVR','SVR'),(15,'Bioderma','Bioderma'),(16,'Maybelline','Maybelline'),(17,'Caryophy','Caryophy'),(18,'La Roche-Posay','La Roche-Posay'),(19,'L\'Oréal','L\'Oréal'),(21,'Elasten','Elasten'),(22,'Cocoon','Cocoon'),(23,'Anessa','Anessa'),(24,'d\'Alba','d\'Alba'),(25,'MartiDerm','MartiDerm'),(26,'Hotosu','Hotosu'),(27,'Garnier','Garnier'),(28,'Cetaphil','Cetaphil'),(29,'CeraVe','CeraVe'),(30,'Centella','Centella'),(31,'Embryolisse','Embryolisse'),(32,'Vichy','Vichy'),(33,'Olay','Olay'),(34,'Neutrogena','Neutrogena'),(35,'Beplain','Beplain'),(36,'Dove','Dove'),(37,'Torriden','Torriden'),(38,'oh!oh!','oh!oh!'),(39,'Timeless','Timeless'),(40,'EtiaXil','EtiaXil'),(41,'Paula\'s Choice','Paula\'s Choice'),(42,'DHC','DHC'),(43,'Sunplay','Sunplay'),(44,'GoodnDoc','GoodnDoc'),(45,'3CE','3CE'),(46,'Vaseline','Vaseline'),(47,'Lifebuoy','Lifebuoy'),(48,'Eucerin','Eucerin'),(49,'Hatomugi','Hatomugi'),(50,'Hada Labo','Hada Labo'),(51,'Nivea','Nivea'),(52,'Armaf','Armaf'),(53,'Obagi','Obagi'),(54,'Klairs','Klairs');
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Kem chống nắng','kem-chong-nang','Các sản phẩm kem chống nắng',NULL,'2026-07-14 19:53:49'),(2,'Sữa rửa mặt','sua-rua-mat','Các sản phẩm sữa rửa mặt',NULL,'2026-07-14 19:53:49'),(3,'Serum','serum','Các loại serum chăm sóc da',NULL,'2026-07-14 19:53:49'),(4,'Kem dưỡng','kem-duong','Các sản phẩm kem dưỡng da',NULL,'2026-07-14 19:53:49'),(5,'Son môi','son-moi','Các loại son môi',NULL,'2026-07-14 19:53:49'),(6,'Cushion','cushion','Các sản phẩm cushion',NULL,'2026-07-14 19:53:49'),(7,'Phấn phủ','phan-phu','Các loại phấn phủ',NULL,'2026-07-14 19:53:49'),(8,'Nước tẩy trang','nuoc-tay-trang','Các sản phẩm nước tẩy trang',NULL,'2026-07-14 19:53:49'),(9,'Toner','toner','Các loại toner',NULL,'2026-07-14 19:53:49'),(10,'Mặt nạ','mat-na','Các sản phẩm mặt nạ',NULL,'2026-07-14 19:53:49');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `product_name` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_image` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_price` int NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `customer_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `province` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ward` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `street_address` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_method` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cod',
  `payment_status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cod',
  `subtotal` int NOT NULL,
  `shipping_fee` int NOT NULL DEFAULT '30000',
  `membership_tier` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_percent` int NOT NULL DEFAULT '0',
  `discount_amount` int NOT NULL DEFAULT '0',
  `total_amount` int NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `vnpay_txn_ref` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vnpay_transaction_no` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vnpay_bank_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vnpay_response_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vnpay_pay_date` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vnpay_txn_ref` (`vnpay_txn_ref`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_created_at` (`created_at`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_payment_status` (`payment_status`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `txn_ref` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` int NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `response_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_no` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bank_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pay_date` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `txn_ref` (`txn_ref`),
  KEY `idx_payment_transactions_order` (`order_id`),
  CONSTRAINT `fk_payment_transactions_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `product_features`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `feature` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_product_features_product` (`product_id`),
  CONSTRAINT `fk_product_features_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `product_features` WRITE;
/*!40000 ALTER TABLE `product_features` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_features` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `image` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_product_images_product` (`product_id`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `product_ingredients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_ingredients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `ingredient` text COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_product_ingredients_product` (`product_id`),
  CONSTRAINT `fk_product_ingredients_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `product_ingredients` WRITE;
/*!40000 ALTER TABLE `product_ingredients` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_ingredients` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `product_specifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_specifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `spec_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `spec_value` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_product_specifications_product` (`product_id`),
  CONSTRAINT `fk_product_specifications_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `product_specifications` WRITE;
/*!40000 ALTER TABLE `product_specifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_specifications` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `product_usages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_usages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `instruction` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_product_usages_product` (`product_id`),
  CONSTRAINT `fk_product_usages_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `product_usages` WRITE;
/*!40000 ALTER TABLE `product_usages` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_usages` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `brand_id` int DEFAULT NULL,
  `name` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_description` text COLLATE utf8mb4_unicode_ci,
  `description` mediumtext COLLATE utf8mb4_unicode_ci,
  `ingredients` text COLLATE utf8mb4_unicode_ci,
  `usage` text COLLATE utf8mb4_unicode_ci,
  `origin` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `skin_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `volume` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` int NOT NULL,
  `original_price` int DEFAULT NULL,
  `stock` int DEFAULT '0',
  `rating` double DEFAULT '5',
  `review_count` int DEFAULT '0',
  `discount_percent` int DEFAULT '0',
  `images` text COLLATE utf8mb4_unicode_ci,
  `is_featured` tinyint DEFAULT '0',
  `is_best_seller` tinyint DEFAULT '0',
  `is_new` tinyint DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_brand` (`brand_id`),
  KEY `idx_products_created_at` (`created_at`),
  CONSTRAINT `fk_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (6,2,29,'Sữa Rửa Mặt CeraVe Sạch Sâu Cho Da Thường Đến Da Dầu 473ml','sua-rua-mat-cerave-sach-sau-cho-da-thuong-den-da-dau-473ml-102959','Foaming Cleanser','Sữa Rửa Mặt CeraVe Sạch Sâu Cho Da Thường Đến Da Dầu 473ml - Foaming Cleanser','','','','','473ml',369000,490000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-rua-mat-cerave-sach-sau-cho-da-thuong-den-da-dau-473ml_ppLSf3YFPiYbCMK9_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:34'),(7,8,22,'Combo 2 Nước Tẩy Trang Bí Đao Cocoon Làm Sạch & Giảm Dầu 500ml','combo-2-nuoc-tay-trang-bi-dao-cocoon-lam-sach-giam-dau-500ml-96589','Winter Melon Micellar Water','Combo 2 Nước Tẩy Trang Bí Đao Cocoon Làm Sạch & Giảm Dầu 500ml - Winter Melon Micellar Water','','','','','500ml',292000,590000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-combo-2-nuoc-tay-trang-bi-dao-cocoon-lam-sach-giam-dau-500ml-1738550416_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:34'),(8,8,22,'Combo Cocoon Nước Cân Bằng Sen Hậu Giang 310ml + Nước Tẩy Trang Bí Đao 500ml','combo-cocoon-nuoc-can-bang-sen-hau-giang-310ml-nuoc-tay-trang-bi-dao-500ml-124096','Hau Giang Lotus Soothing Toner + Winter Melon Micellar Water','Combo Cocoon Nước Cân Bằng Sen Hậu Giang 310ml + Nước Tẩy Trang Bí Đao 500ml - Hau Giang Lotus Soothing Toner + Winter Melon Micellar Water','','','','','310ml',259000,590000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-combo-cocoon-nuoc-can-bang-sen-hau-giang-310ml-nuoc-tay-trang-bi-dao-500ml-1741320900_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:34'),(9,9,54,'Nước Hoa Hồng Klairs Không Mùi Cho Da Nhạy Cảm 180ml','nuoc-hoa-hong-klairs-khong-mui-cho-da-nhay-cam-180ml-65994','Supple Preparation Unscented Toner','Nước Hoa Hồng Klairs Không Mùi Cho Da Nhạy Cảm 180ml - Supple Preparation Unscented Toner','','','','','180ml',218000,435000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-nuoc-hoa-hong-khong-mui-klairs-danh-cho-da-nhay-cam-180ml_9eZgBYyJB2gMKLJP_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:34'),(10,8,15,'Nước Tẩy Trang Bioderma Dành Cho Da Nhạy Cảm 500ml','nuoc-tay-trang-bioderma-danh-cho-da-nhay-cam-500ml-9740','Sensibio H2O','Nước Tẩy Trang Bioderma Dành Cho Da Nhạy Cảm 500ml - Sensibio H2O','','','','','500ml',343000,560000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-nuoc-tay-trang-bioderma-danh-cho-da-nhay-cam-500ml_zwqVnFXrzcGZVsxt_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:34'),(11,8,19,'Nước Tẩy Trang L\'Oreal Tươi Mát Cho Da Dầu, Hỗn Hợp 400ml','nuoc-tay-trang-l-oreal-tuoi-mat-cho-da-dau-hon-hop-400ml-19325','Micellar Water 3-in-1 Refreshing Even For Sensitive Skin','Nước Tẩy Trang L\'Oreal Tươi Mát Cho Da Dầu, Hỗn Hợp 400ml - Micellar Water 3-in-1 Refreshing Even For Sensitive Skin','','','','','400ml',140000,249000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-nuoc-tay-trang-tuoi-mat-l-oreal-3-in-1-danh-cho-da-dau-da-hon-hop-400ml-1748319322_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:34'),(12,2,22,'Combo Cocoon Nước Tẩy Trang Bí Đao 500ml + Gel Rửa Mặt Bí Đao 310ml','combo-cocoon-nuoc-tay-trang-bi-dao-500ml-gel-rua-mat-bi-dao-310ml-107934','Winter Melon Micellar Water & Winter Melon Cleanser','Combo Cocoon Nước Tẩy Trang Bí Đao 500ml + Gel Rửa Mặt Bí Đao 310ml - Winter Melon Micellar Water & Winter Melon Cleanser','','','','','500ml',259000,590000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-combo-cocoon-nuoc-tay-trang-bi-dao-500ml-gel-rua-mat-bi-dao-310ml-1741599332_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:34'),(13,1,18,'Kem Chống Nắng La Roche-Posay Phổ Rộng, Nâng Tông Kiềm Dầu 50ml','kem-chong-nang-la-roche-posay-pho-rong-nang-tong-kiem-dau-50ml-183033','Anthelios XL SPF 50+ PA++++','Kem Chống Nắng La Roche-Posay Phổ Rộng, Nâng Tông Kiềm Dầu 50ml - Anthelios XL SPF 50+ PA++++','','','','','50ml',413000,590000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-la-roche-posay-spf-50-bao-ve-da-50ml_GY5RjbziDC3WtPJ7_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:34'),(14,2,29,'Sữa Rửa Mặt CeraVe Sạch Sâu Cho Da Thường Đến Da Dầu 236ml','sua-rua-mat-cerave-sach-sau-cho-da-thuong-den-da-dau-236ml-102957','Foaming Cleanser','Sữa Rửa Mặt CeraVe Sạch Sâu Cho Da Thường Đến Da Dầu 236ml - Foaming Cleanser','','','','','236ml',273000,350000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-rua-mat-cerave-sach-sau-cho-da-thuong-den-da-dau-236ml_4jHi3PGrqqu8ag4S_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:34'),(15,4,18,'Kem Dưỡng La Roche-Posay Giúp Phục Hồi Da Đa Công Dụng 40ml','kem-duong-la-roche-posay-giup-phuc-hoi-da-da-cong-dung-40ml-106681','Cicaplast Baume B5+ Ultra-Repairing Soothing Balm','Kem Dưỡng La Roche-Posay Giúp Phục Hồi Da Đa Công Dụng 40ml - Cicaplast Baume B5+ Ultra-Repairing Soothing Balm','','','','','40ml',319000,440000,94,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-duong-la-roche-posay-giup-phuc-hoi-da-da-cong-dung-40ml_7AUR2ziY4ACQ6pDV_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(16,1,30,'Kem Chống Nắng Skin1004 Cho Da Nhạy Cảm SPF 50+ 50ml','kem-chong-nang-skin1004-cho-da-nhay-cam-spf-50-50ml-86167','Madagascar Centella Air-Fit Suncream Plus SPF50+ PA++++','Kem Chống Nắng Skin1004 Cho Da Nhạy Cảm SPF 50+ 50ml - Madagascar Centella Air-Fit Suncream Plus SPF50+ PA++++','','','','','50ml',252000,495000,54,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-skin1004-chiet-xuat-rau-ma-spf50-pa-50ml_p9VhPbFJhtUJq48H_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(17,8,15,'Nước Tẩy Trang Bioderma Dành Cho Da Dầu & Hỗn Hợp 500ml','nuoc-tay-trang-bioderma-danh-cho-da-dau-hon-hop-500ml-11089','Sébium H2O','Nước Tẩy Trang Bioderma Dành Cho Da Dầu & Hỗn Hợp 500ml - Sébium H2O','','','','','500ml',386000,560000,95,0,0,0,'[\"https://media.hcdn.vn/wysiwyg/HaNguyen/nuoc-tay-trang-bioderma-danh-cho-da-dau-hon-hop-02.jpg\"]',0,1,1,'2026-07-18 11:46:35'),(18,4,16,'Kem Nền Maybelline Bắt Sáng Che Phủ Siêu Nhẹ #110 35ml','kem-nen-maybelline-bat-sang-che-phu-sieu-nhe-110-35ml-125672','Superstay Up To 30H Lumi-Matte Foundation SPF16 PA+++','Kem Nền Maybelline Bắt Sáng Che Phủ Siêu Nhẹ #110 35ml - Superstay Up To 30H Lumi-Matte Foundation SPF16 PA+++','','','','','35ml',199000,358000,100,0,0,0,'[\"https://bizweb.dktcdn.net/thumb/large/100/470/969/products/kem-nen-maybelline-bat-sang-che-phu-sieu-nhe-110-35ml-3-1719198225-img-800x800-eb97c5-fit-center-1732072865076.jpg?v=1785298939927\"]',1,1,1,'2026-07-18 11:46:35'),(19,1,23,'Sữa Chống Nắng Anessa Dưỡng Da Kiềm Dầu 60ml (Bản Mới)','sua-chong-nang-anessa-duong-da-kiem-dau-60ml-ban-moi-119084','Perfect UV Sunscreen Skincare Milk N SPF50+ PA++++','Sữa Chống Nắng Anessa Dưỡng Da Kiềm Dầu 60ml (Bản Mới) - Perfect UV Sunscreen Skincare Milk N SPF50+ PA++++','','','','','60ml',427000,702000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-chong-nang-anessa-duong-da-kiem-dau-60ml-moi_4xpKJiiBEVLCpQFJ_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(20,4,18,'Kem Dưỡng La Roche-Posay Giúp Phục Hồi Da Đa Công Dụng 100ml','kem-duong-la-roche-posay-giup-phuc-hoi-da-da-cong-dung-100ml-106679','Cicaplast Baume B5+ Ultra-Repairing Soothing Balm','Kem Dưỡng La Roche-Posay Giúp Phục Hồi Da Đa Công Dụng 100ml - Cicaplast Baume B5+ Ultra-Repairing Soothing Balm','','','','','100ml',620000,880000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-duong-la-roche-posay-giup-phuc-hoi-da-da-cong-dung-100ml_3i4DSLsJK7Cs28Ef_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(21,2,18,'Combo 3 Gel Rửa Mặt La Roche-Posay Cho Da Dầu Nhạy Cảm 50ml','combo-3-gel-rua-mat-la-roche-posay-cho-da-dau-nhay-cam-50ml-106275','Effaclar Purifying Foaming Gel','Combo 3 Gel Rửa Mặt La Roche-Posay Cho Da Dầu Nhạy Cảm 50ml - Effaclar Purifying Foaming Gel','','','','','50ml',159000,630000,99,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-combo-3-gel-rua-mat-la-roche-posay-cho-da-dau-nhay-cam-50ml_QpQ8XFqbaTmEbujT_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(22,1,23,'Sữa Chống Nắng Anessa Cho Da Nhạy Cảm & Trẻ Em 60ml (Mới)','sua-chong-nang-anessa-cho-da-nhay-cam-tre-em-60ml-moi-117680','Perfect UV Sunscreen Mild Milk (For Sensitive Skin) SPF50+/PA++++','Sữa Chống Nắng Anessa Cho Da Nhạy Cảm & Trẻ Em 60ml (Mới) - Perfect UV Sunscreen Mild Milk (For Sensitive Skin) SPF50+/PA++++','','','','','60ml',427000,702000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-chong-nang-anessa-cho-da-nhay-cam-tre-em-60ml-moi_cXVMxc7aYjBQwYZX_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(23,2,18,'Gel Rửa Mặt La Roche-Posay Dành Cho Da Dầu, Nhạy Cảm 400ml','gel-rua-mat-la-roche-posay-danh-cho-da-dau-nhay-cam-400ml-68810','Effaclar Purifying Foaming Gel','Gel Rửa Mặt La Roche-Posay Dành Cho Da Dầu, Nhạy Cảm 400ml - Effaclar Purifying Foaming Gel','','','','','400ml',427000,655000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-gel-rua-mat-la-roche-posay-cho-da-dau-nhay-cam-400ml_RWJb1y5ronefPQfn_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(24,3,24,'Serum d\'Alba Dạng Xịt Nấm Truffle Trắng Căng Bóng Da 100ml','serum-d-alba-dang-xit-nam-truffle-trang-cang-bong-da-100ml-127140','First Spray Serum','Serum d\'Alba Dạng Xịt Nấm Truffle Trắng Căng Bóng Da 100ml - First Spray Serum','','','','','100ml',349000,717600,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-serum-d-alba-dang-xit-nam-truffle-trang-cang-bong-da-100ml_DoqTMpUdEJvHTWT8_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(25,3,18,'Serum La Roche-Posay Giảm Thâm Nám & Dưỡng Sáng Da 30ml','serum-la-roche-posay-giam-tham-nam-duong-sang-da-30ml-123208','Mela B3 Serum','Serum La Roche-Posay Giảm Thâm Nám & Dưỡng Sáng Da 30ml - Mela B3 Serum','','','','','30ml',928000,1350000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-serum-la-roche-posay-giam-tham-nam-duong-sang-da-30ml_1UaiHo7nqRK6jvTS_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(26,4,16,'Kem Nền Maybelline Bắt Sáng Che Phủ Siêu Nhẹ #111 35ml','kem-nen-maybelline-bat-sang-che-phu-sieu-nhe-111-35ml-125676','Superstay Up To 30H Lumi-Matte Foundation SPF16 PA+++','Kem Nền Maybelline Bắt Sáng Che Phủ Siêu Nhẹ #111 35ml - Superstay Up To 30H Lumi-Matte Foundation SPF16 PA+++','','','','','35ml',225000,358000,100,0,0,0,'[\"https://bizweb.dktcdn.net/thumb/large/100/470/969/products/kem-nen-maybelline-bat-sang-che-phu-sieu-nhe-110-35ml-3-1719198225-img-800x800-eb97c5-fit-center-1732072865076.jpg?v=1785298939927\"]',0,1,0,'2026-07-18 11:46:35'),(27,8,18,'Nước Tẩy Trang La Roche-Posay Dành Cho Da Nhạy Cảm 400ml','nuoc-tay-trang-la-roche-posay-danh-cho-da-nhay-cam-400ml-43795','Micellar Water Ultra Sensitive Skin','Nước Tẩy Trang La Roche-Posay Dành Cho Da Nhạy Cảm 400ml - Micellar Water Ultra Sensitive Skin','','','','','400ml',380000,560000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-nuoc-tay-trang-la-roche-posay-danh-cho-da-nhay-cam-400ml_qHK3xtsRVp2qKDkA_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(28,1,25,'Kem Chống Nắng MartiDerm Phổ Rộng Bảo Vệ Toàn Diện 40ml','kem-chong-nang-martiderm-pho-rong-bao-ve-toan-dien-40ml-90401','The Originals Proteos Screen SPF50+ Fluid Cream','Kem Chống Nắng MartiDerm Phổ Rộng Bảo Vệ Toàn Diện 40ml - The Originals Proteos Screen SPF50+ Fluid Cream','','','','','40ml',617000,1350000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-chong-nang-martiderm-pho-rong-toan-dien-spf50-40ml-1738920453_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(29,8,26,'[100% Cotton] Combo 2 Bông Tẩy Trang Hotosu Cao Cấp 150 Miếng','100-cotton-combo-2-bong-tay-trang-hotosu-cao-cap-150-mieng-107938','Premium Cotton Pads','[100% Cotton] Combo 2 Bông Tẩy Trang Hotosu Cao Cấp 150 Miếng - Premium Cotton Pads','','','','','',55000,70000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-combo-2-bong-tay-trang-hotosu-cao-cap-150-mieng-1776054514_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(30,8,19,'Nước Tẩy Trang L\'Oreal Làm Sạch Sâu Trang Điểm 400ml','nuoc-tay-trang-l-oreal-lam-sach-sau-trang-diem-400ml-34119','Micellar Water 3-in-1 Deep Cleansing Even For Sensitive Skin','Nước Tẩy Trang L\'Oreal Làm Sạch Sâu Trang Điểm 400ml - Micellar Water 3-in-1 Deep Cleansing Even For Sensitive Skin','','','','','400ml',169000,289000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-nuoc-tay-trang-l-oreal-3-in-1-lam-sach-sau-400ml-1748423261_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(31,8,27,'Nước Tẩy Trang Garnier Dành Cho Da Dầu Và Mụn 400ml (Mới)','nuoc-tay-trang-garnier-danh-cho-da-dau-va-mun-400ml-moi-106533','Micellar Cleansing Water For Oily & Acne-Prone Skin New','Nước Tẩy Trang Garnier Dành Cho Da Dầu Và Mụn 400ml (Mới) - Micellar Cleansing Water For Oily & Acne-Prone Skin New','','','','','400ml',140000,209000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-nuoc-tay-trang-garnier-danh-cho-da-dau-va-mun-400ml-moi_Nsr423KFy9s7LMj1_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(32,1,19,'Kem Chống Nắng L\'Oreal X20 Thoáng Da Mỏng Nhẹ 50ml','kem-chong-nang-l-oreal-x20-thoang-da-mong-nhe-50ml-105523','UV Defender Invisible Resist Daily Sunscreen SPF50+ PA++++','Kem Chống Nắng L\'Oreal X20 Thoáng Da Mỏng Nhẹ 50ml - UV Defender Invisible Resist Daily Sunscreen SPF50+ PA++++','','','','','50ml',279000,399000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-kem-chong-nang-l-oreal-paris-x20-thoang-da-mong-nhe-50ml_AorSXEV418oXmGaD_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(33,2,28,'Sữa Rửa Mặt Cetaphil Dịu Lành Cho Da Nhạy Cảm 125ml','sua-rua-mat-cetaphil-diu-lanh-cho-da-nhay-cam-125ml-101589','Gentle Skin Cleanser','Sữa Rửa Mặt Cetaphil Dịu Lành Cho Da Nhạy Cảm 125ml - Gentle Skin Cleanser','','','','','125ml',125000,185000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-sua-rua-mat-cetaphil-diu-nhe-khong-xa-phong-125ml-moi_BYVULxBiRNUqHQEm_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(34,2,29,'Sữa Rửa Mặt CeraVe Cho Da Thường Đến Khô 473ml','sua-rua-mat-cerave-cho-da-thuong-den-kho-473ml-102963','Hydrating Cleanser','Sữa Rửa Mặt CeraVe Cho Da Thường Đến Khô 473ml - Hydrating Cleanser','','','','','473ml',364000,480000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-rua-mat-cerave-cho-da-thuong-den-kho-473ml_PdxdKn1pRifqxNE2_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(35,4,19,'Bộ Gội Xả L\'Oreal Dưỡng Tóc Suôn Mượt Tóc Cao Cấp 440mlx2','bo-goi-xa-l-oreal-duong-toc-suon-muot-toc-cao-cap-440mlx2-102729','Extraordinary Oil Smooth Shampoo & Conditioner','Bộ Gội Xả L\'Oreal Dưỡng Tóc Suôn Mượt Tóc Cao Cấp 440mlx2 - Extraordinary Oil Smooth Shampoo & Conditioner','','','','','',357000,518000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-bo-goi-xa-l-oreal-duong-toc-suon-muot-toc-cao-cap-440mlx2-1738655470_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(36,3,19,'Serum L\'Oreal Sáng Da, Mờ Thâm Mụn & Nám 30ml (Mới)','serum-l-oreal-sang-da-mo-tham-mun-nam-30ml-moi-133221','Glycolic Bright Melasyl 8% [Melasyl+Glycolic+Niacinamide]','Serum L\'Oreal Sáng Da, Mờ Thâm Mụn & Nám 30ml (Mới) - Glycolic Bright Melasyl 8% [Melasyl+Glycolic+Niacinamide]','','','','','30ml',315000,519000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-serum-l-oreal-sang-da-mo-tham-mun-nam-30ml_fSoeUUk3MQpeDqBg_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(37,4,31,'Sữa Dưỡng Ẩm Embryolisse Siêu Phục Hồi Da 75ml','sua-duong-am-embryolisse-sieu-phuc-hoi-da-75ml-94529','Lait-Crème Concentré','Sữa Dưỡng Ẩm Embryolisse Siêu Phục Hồi Da 75ml - Lait-Crème Concentré','','','','','75ml',390000,730000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-sieu-duong-am-embryolisse-ho-tro-phuc-hoi-da-75ml-1743760013_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(38,10,17,'Combo 10 Mặt Nạ Caryophy Giảm Mụn, Thâm & Dưỡng Ẩm Da 22g','combo-10-mat-na-caryophy-giam-mun-tham-duong-am-da-22g-108668','Portulaca Mask Sheet 3in1','Combo 10 Mặt Nạ Caryophy Giảm Mụn, Thâm & Dưỡng Ẩm Da 22g - Portulaca Mask Sheet 3in1','','','','','22g',198000,500000,100,0,0,0,'[\"https://down-vn.img.susercontent.com/file/vn-11134207-820l4-mfgdmaauaoel21\"]',1,1,1,'2026-07-18 11:46:35'),(39,4,32,'Kem Dưỡng Vichy Sáng Da, Mờ Thâm Nám Ban Đêm 50ml','kem-duong-vichy-sang-da-mo-tham-nam-ban-dem-50ml-93797','Liftactiv Collagen Specialist Night','Kem Dưỡng Vichy Sáng Da, Mờ Thâm Nám Ban Đêm 50ml - Liftactiv Collagen Specialist Night','','','','','50ml',856000,1260000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-duong-vichy-lam-sang-san-chac-da-ban-dem-50ml_BjmEGvzh9z4hHVYq_img_380x380_64adc6_fit_center.png\"]',1,1,0,'2026-07-18 11:46:35'),(40,4,22,'Combo 2 Nước Dưỡng Tóc Cocoon Tinh Dầu Bưởi Phiên Bản Mới 140ml','combo-2-nuoc-duong-toc-cocoon-tinh-dau-buoi-phien-ban-moi-140ml-105873','Pomelo Hair Tonic','Combo 2 Nước Dưỡng Tóc Cocoon Tinh Dầu Bưởi Phiên Bản Mới 140ml - Pomelo Hair Tonic','','','','','140ml',169000,330000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-combo-2-nuoc-duong-toc-cocoon-tinh-dau-buoi-phien-ban-moi-140ml_kmqwVRCSo7WE9Gai_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(41,4,34,'Kem Dưỡng Ẩm Neutrogena Cấp Nước Cho Da Dầu 50g','kem-duong-am-neutrogena-cap-nuoc-cho-da-dau-50g-90339','Hydro Boost Hyaluronic Acid Water Gel','Kem Dưỡng Ẩm Neutrogena Cấp Nước Cho Da Dầu 50g - Hydro Boost Hyaluronic Acid Water Gel','','','','','50g',219000,389000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-duong-am-neutrogena-cung-cap-nuoc-cho-da-50g_t8jnBd1jKnAj1WL1_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(42,8,18,'Nước Tẩy Trang La Roche-Posay Cho Da Dầu, Nhạy Cảm 400ml','nuoc-tay-trang-la-roche-posay-cho-da-dau-nhay-cam-400ml-43789','Effaclar Micellar Water Ultra Oily Skin','Nước Tẩy Trang La Roche-Posay Cho Da Dầu, Nhạy Cảm 400ml - Effaclar Micellar Water Ultra Oily Skin','','','','','400ml',399000,555000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-nuoc-tay-trang-la-roche-posay-danh-cho-da-dau-da-nhay-cam-400ml_y2t4kdUNH6wz53Cd_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(43,2,14,'Gel Rửa Mặt SVR Không Chứa Xà Phòng Cho Da Dầu 400ml','gel-rua-mat-svr-khong-chua-xa-phong-cho-da-dau-400ml-90639','Sebiaclear Gel Moussant','Gel Rửa Mặt SVR Không Chứa Xà Phòng Cho Da Dầu 400ml - Sebiaclear Gel Moussant','','','','','400ml',435000,575000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-gel-rua-mat-svr-khong-chua-xa-phong-cho-da-dau-400ml-1759744379_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(44,4,33,'Kem Dưỡng Olay Luminous Sáng Da Mờ Thâm Nám Ban Đêm 50g','kem-duong-olay-luminous-sang-da-mo-tham-nam-ban-dem-50g-87859','Luminous Light Perfecting Night Cream','Kem Dưỡng Olay Luminous Sáng Da Mờ Thâm Nám Ban Đêm 50g - Luminous Light Perfecting Night Cream','','','','','50g',157000,289000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-duong-am-ban-dem-olay-lam-sang-da-mo-tham-nam-50g-1760517843_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(45,1,24,'Kem Chống Nắng d\'Alba Nâng Tông Tím Hiệu Chỉnh Sắc Da 50ml','kem-chong-nang-d-alba-nang-tong-tim-hieu-chinh-sac-da-50ml-130536','Waterfull Tone-Up Purple Correcting Sun Cream SPF50+ PA++++','Kem Chống Nắng d\'Alba Nâng Tông Tím Hiệu Chỉnh Sắc Da 50ml - Waterfull Tone-Up Purple Correcting Sun Cream SPF50+ PA++++','','','','','50ml',397000,816000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-d-alba-nang-tong-tim-hieu-chinh-sac-da-50ml_8iaW39F2GFHcvESL_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(46,3,30,'Serum Skin1004 Rau Má Làm Dịu & Hỗ Trợ Phục Hồi Da 100ml','serum-skin1004-rau-ma-lam-diu-ho-tro-phuc-hoi-da-100ml-86161','Madagascar Centella Ampoule','Serum Skin1004 Rau Má Làm Dịu & Hỗ Trợ Phục Hồi Da 100ml - Madagascar Centella Ampoule','','','','','100ml',328000,648000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-tinh-chat-rau-ma-skin1004-ho-tro-giam-mun-phuc-hoi-da-100ml_azwRk5JfU3uuYrPk_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(47,1,35,'Kem Chống Nắng Beplain Nâng Tông, Cấp Ẩm Căng Bóng 50ml','kem-chong-nang-beplain-nang-tong-cap-am-cang-bong-50ml-125896','Sunmuse Tone Up & Correcting Sunscreen SPF50+ PA++++','Kem Chống Nắng Beplain Nâng Tông, Cấp Ẩm Căng Bóng 50ml - Sunmuse Tone Up & Correcting Sunscreen SPF50+ PA++++','','','','','50ml',267000,498000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-beplain-nang-tone-hieu-chinh-da-50ml_SW654ZWnwCA8PKu4_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(48,8,19,'Nước Tẩy Trang L\'Oreal Dưỡng Ẩm Cho Da Thường, Khô 400ml','nuoc-tay-trang-l-oreal-duong-am-cho-da-thuong-kho-400ml-19286','Micellar Water 3-in-1 Moisturizing Even For Sensitive Skin','Nước Tẩy Trang L\'Oreal Dưỡng Ẩm Cho Da Thường, Khô 400ml - Micellar Water 3-in-1 Moisturizing Even For Sensitive Skin','','','','','400ml',139000,249000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-nuoc-tay-trang-l-oreal-paris-3-in-1-duong-am-danh-cho-da-thuong-da-kho-400ml-1748320579_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(49,8,22,'Nước Tẩy Trang Bí Đao Cocoon Làm Sạch & Giảm Dầu 500ml','nuoc-tay-trang-bi-dao-cocoon-lam-sach-giam-dau-500ml-91747','Winter Melon Micellar Water','Nước Tẩy Trang Bí Đao Cocoon Làm Sạch & Giảm Dầu 500ml - Winter Melon Micellar Water','','','','','500ml',199000,299000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-nuoc-tay-trang-cocoon-chiet-xuat-bi-dao-lam-sach-da-500ml-1781749142_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(50,1,32,'Kem Chống Nắng Vichy Thoáng Nhẹ Không Bóng Dầu SPF 50+ 50ml','kem-chong-nang-vichy-thoang-nhe-khong-bong-dau-spf-50-50ml-1006','Capital Soleil Dry Touch Face Fluid SPF50+ UVB+UVA','Kem Chống Nắng Vichy Thoáng Nhẹ Không Bóng Dầu SPF 50+ 50ml - Capital Soleil Dry Touch Face Fluid SPF50+ UVB+UVA','','','','','50ml',398000,590000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-vichy-thoang-nhe-khong-bong-dau-spf-50-50ml_bLWcUziKdqrkXZMU_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(51,4,36,'Smoothie Tẩy Da Chết Dove Hương Lựu Đỏ 298g','smoothie-tay-da-chet-dove-huong-luu-do-298g-106207','Moisturizing Body Scrub Pomegranate Fragrance','Smoothie Tẩy Da Chết Dove Hương Lựu Đỏ 298g - Moisturizing Body Scrub Pomegranate Fragrance','','','','','298g',135000,199000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-smoothie-tay-da-chet-dove-huong-luu-do-298g-1775533973_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(52,3,18,'Serum La Roche-Posay Giúp Tái Tạo & Phục Hồi Da 30ml','serum-la-roche-posay-giup-tai-tao-phuc-hoi-da-30ml-76584','Hyalu B5 Suractivated Serum','Serum La Roche-Posay Giúp Tái Tạo & Phục Hồi Da 30ml - Hyalu B5 Suractivated Serum','','','','','30ml',1026000,1550000,100,0,0,0,'[\"https://product.hstatic.net/200000198575/product/5d29d4ce54c2a729bd5e38d5ee809cc2_3bac68603aa74bf5920b9fba43eeef45_master.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(53,3,37,'Serum Torriden Dưỡng Ẩm Sâu, Sáng Bóng Da 50ml','serum-torriden-duong-am-sau-sang-bong-da-50ml-116961','DIVE-IN Low Molecular Hyaluronic Acid Serum','Serum Torriden Dưỡng Ẩm Sâu, Sáng Bóng Da 50ml - DIVE-IN Low Molecular Hyaluronic Acid Serum','','','','','50ml',241000,484000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-serum-torriden-hyaluronic-acid-duong-am-sau-cho-da-50ml_S5N5vmrCjiNP3cur_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(54,3,19,'Tinh Chất Mọc Tóc L\'Oréal Professionnel Dạng Xịt 90ml (Mới)','tinh-chat-moc-toc-l-oreal-professionnel-dang-xit-90ml-moi-106751','Serioxyl Advanced','Tinh Chất Mọc Tóc L\'Oréal Professionnel Dạng Xịt 90ml (Mới) - Serioxyl Advanced','','','','','90ml',1023000,1370000,100,0,0,0,'[\"https://product.hstatic.net/200000883197/product/131cf66e4b7a5877f2d7213ff3ba1a5e_023b8fe22ff447dbadd9efa24c4d1267_master.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(55,3,19,'Serum L\'Oreal Hyaluronic Acid Cấp Ẩm Sáng Da 30ml','serum-l-oreal-hyaluronic-acid-cap-am-sang-da-30ml-90023','Revitalift Hyaluronic Acid 1.5% Hyaluron Serum','Serum L\'Oreal Hyaluronic Acid Cấp Ẩm Sáng Da 30ml - Revitalift Hyaluronic Acid 1.5% Hyaluron Serum','','','','','30ml',315000,519000,100,0,0,0,'[\"https://media.hcdn.vn/wysiwyg/HaNguyen/tinh-chat-l-oreal-hyaluronic-acid-cap-am-sang-da-11.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(56,8,27,'Nước Tẩy Trang Garnier Làm Sạch Sâu Lớp Trang Điểm 400ml','nuoc-tay-trang-garnier-lam-sach-sau-lop-trang-diem-400ml-96677','Micellar Oil Infused Cleansing Water','Nước Tẩy Trang Garnier Làm Sạch Sâu Lớp Trang Điểm 400ml - Micellar Oil Infused Cleansing Water','','','','','400ml',125000,239000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-nuoc-tay-trang-garnier-lam-sach-sau-lop-trang-diem-400ml_f767bK7WGDpiyFpx_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(57,1,24,'Kem Chống Nắng d\'Alba Nâng Tông Sáng Hồng Tự Nhiên 50ml','kem-chong-nang-d-alba-nang-tong-sang-hong-tu-nhien-50ml-127148','Waterfull Tone-Up Pink Correcting Sun Cream SPF50+ PA++++','Kem Chống Nắng d\'Alba Nâng Tông Sáng Hồng Tự Nhiên 50ml - Waterfull Tone-Up Pink Correcting Sun Cream SPF50+ PA++++','','','','','50ml',397000,816000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-d-alba-nang-tong-sang-hong-tu-nhien-50ml_TXS939cXrraU2z8a_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(58,3,38,'Serum oh!oh! Dưỡng Sáng Da, Giảm Thâm Nám 30ml','serum-oh-oh-duong-sang-da-giam-tham-nam-30ml-102593','Skin Health Serum (with 20% Niacinamide & 2% Acetyl Glucosamine)','Serum oh!oh! Dưỡng Sáng Da, Giảm Thâm Nám 30ml - Skin Health Serum (with 20% Niacinamide & 2% Acetyl Glucosamine)','','','','','30ml',588000,980000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-tinh-chat-oh-oh-duong-sang-da-giam-tham-nam-30ml-1739948686_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(59,3,39,'Serum Timeless Vitamin B5 Làm Dịu & Phục Hồi Da 30ml','serum-timeless-vitamin-b5-lam-diu-phuc-hoi-da-30ml-3495','Vitamin B5 Serum','Serum Timeless Vitamin B5 Làm Dịu & Phục Hồi Da 30ml - Vitamin B5 Serum','','','','','30ml',364000,670000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-serum-timeless-vitamin-b5-lam-diu-phuc-hoi-da-30ml_Yv6Kd85cajrc8i32_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(60,4,40,'Lăn Khử Mùi EtiaXil Nhãn Xanh Cho Da Nhạy Cảm 15ml','lan-khu-mui-etiaxil-nhan-xanh-cho-da-nhay-cam-15ml-9604','Detranspirant Traitement Roll-On Peaux Sensibles','Lăn Khử Mùi EtiaXil Nhãn Xanh Cho Da Nhạy Cảm 15ml - Detranspirant Traitement Roll-On Peaux Sensibles','','','','','15ml',207000,370000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-lan-khu-mui-etiaxil-danh-cho-da-nhay-cam-15ml-1751271945_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(61,4,41,'Dung Dịch Tẩy Da Chết Paula\'s Choice 2% BHA 30ml','dung-dich-tay-da-chet-paula-s-choice-2-bha-30ml-2364','Skin Perfecting 2% BHA Liquid','Dung Dịch Tẩy Da Chết Paula\'s Choice 2% BHA 30ml - Skin Perfecting 2% BHA Liquid','','','','','30ml',309000,435000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-dung-dich-tay-da-chet-paula-s-choice-bha-2-30ml-1776656164_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(62,5,42,'Son Dưỡng Môi DHC Không Màu Hỗ Trợ Giảm Thâm Môi 1.5g','son-duong-moi-dhc-khong-mau-ho-tro-giam-tham-moi-1-5g-6710','Lip Cream','Son Dưỡng Môi DHC Không Màu Hỗ Trợ Giảm Thâm Môi 1.5g - Lip Cream','','','','','1.5g',143000,225000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-son-duong-moi-khong-mau-dhc-ho-tro-giam-tham-moi-1-5g-1726645943_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(63,10,22,'Combo 2 Mặt Nạ Nghệ Hưng Yên Cocoon Dưỡng Da Mịn Màng 30ml','combo-2-mat-na-nghe-hung-yen-cocoon-duong-da-min-mang-30ml-104359','Hung Yen Turmeric Face Mask','Combo 2 Mặt Nạ Nghệ Hưng Yên Cocoon Dưỡng Da Mịn Màng 30ml - Hung Yen Turmeric Face Mask','','','','','30ml',161000,290000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-combo-2-mat-na-nghe-hung-yen-cocoon-duong-da-min-mang-30ml_DKcjTWxjGJQRtbme_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(64,4,21,'Thực Phẩm Bảo Vệ Sức Khoẻ Elasten 30 ống','thuc-pham-bao-ve-suc-khoe-elasten-108352','Hộp 28 Lọ (25ml/Lọ)','Thực Phẩm Bảo Vệ Sức Khoẻ Elasten - Hộp 28 Lọ (25ml/Lọ)','','','','','30 ống',2200000,2750000,100,0,0,0,'[\"https://down-vn.img.susercontent.com/file/vn-11134207-81ztc-mrwf4rm8plag31\"]',1,1,1,'2026-07-18 11:46:35'),(65,1,43,'Sữa Chống Nắng Sunplay Skin Aqua Dưỡng Da Sáng Mịn 55g','sua-chong-nang-sunplay-skin-aqua-duong-da-sang-min-55g-12064','Clear White SPF50+ PA++++','Sữa Chống Nắng Sunplay Skin Aqua Dưỡng Da Sáng Mịn 55g - Clear White SPF50+ PA++++','','','','','55g',152000,234000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-sua-chong-nang-sunplay-duong-da-sang-min-spf50-pa-55g_pTRg3QUhiofx6wr1_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(66,4,37,'Kem Dưỡng Torriden Làm Dịu Mát, Dưỡng Ẩm, Sáng Bóng Da 100ml','kem-duong-torriden-lam-diu-mat-duong-am-sang-bong-da-100ml-116963','DIVE-IN Low Molecular Hyaluronic Acid Soothing Cream','Kem Dưỡng Torriden Làm Dịu Mát, Dưỡng Ẩm, Sáng Bóng Da 100ml - DIVE-IN Low Molecular Hyaluronic Acid Soothing Cream','','','','','100ml',234000,528000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-kem-duong-torriden-lam-diu-mat-duong-am-sang-bong-da-100ml_aAE2Ye3Zfnh7PmLU_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(67,4,22,'Combo Tẩy Da Chết Cho Mặt & Toàn Thân Từ Cà Phê Đắk Lắk (150ml+200ml)','combo-tay-da-chet-cho-mat-toan-than-tu-ca-phe-dak-lak-150ml-200ml-103451','Dak Lak Coffee Face Polish + Body Polish','Combo Tẩy Da Chết Cho Mặt & Toàn Thân Từ Cà Phê Đắk Lắk (150ml+200ml) - Dak Lak Coffee Face Polish + Body Polish','','','','','150ml',156000,290000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-combo-cocoon-tay-te-bao-chet-cho-mat-va-toan-than-tu-ca-phe-1738553656_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(68,3,44,'Serum GoodnDoc Dưỡng Ẩm, Hỗ Trợ Phục Hồi Da 30ml','serum-goodndoc-duong-am-ho-tro-phuc-hoi-da-30ml-89563','Hydra B5 Serum','Serum GoodnDoc Dưỡng Ẩm, Hỗ Trợ Phục Hồi Da 30ml - Hydra B5 Serum','','','','','30ml',490000,0,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-tinh-chat-goodndoc-duong-am-ho-tro-phuc-hoi-da-30ml_eCdja8F8pEwwiwzg_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(69,3,27,'Serum Garnier Giảm Mụn Mờ Thâm Cho Da Dầu, Mụn 30ml','serum-garnier-giam-mun-mo-tham-cho-da-dau-mun-30ml-102911','Bright Anti-Acne Booster Serum','Serum Garnier Giảm Mụn Mờ Thâm Cho Da Dầu, Mụn 30ml - Bright Anti-Acne Booster Serum','','','','','30ml',263000,349000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-tinh-chat-garnier-giam-mun-mo-tham-cho-da-dau-mun-30ml_aHd2aQJnNiA69ZcL_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(70,4,29,'Kem Dưỡng CeraVe Cho Da Khô Đến Rất Khô 340g','kem-duong-cerave-cho-da-kho-den-rat-kho-340g-102975','Moisturising Cream','Kem Dưỡng CeraVe Cho Da Khô Đến Rất Khô 340g - Moisturising Cream','','','','','340g',345000,450000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-kem-duong-cerave-cho-da-kho-den-rat-kho-340g_zrxnwU5gSTmNjMkk_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(71,4,45,'Xịt Khoá Makeup 3CE Có Nhũ Tạo Hiệu Ứng Nền Căng Bóng 95ml','xit-khoa-makeup-3ce-co-nhu-tao-hieu-ung-nen-cang-bong-95ml-103139','Shimmer Makeup Fixer','Xịt Khoá Makeup 3CE Có Nhũ Tạo Hiệu Ứng Nền Căng Bóng 95ml - Shimmer Makeup Fixer','','','','','95ml',248000,388000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-chai-xit-co-dinh-lop-trang-diem-3ce-100ml_TuPxxTyJrkR1iPak_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(72,4,46,'Sữa Dưỡng Thể Vaseline Sáng Da Chuyên Sâu Ban Đêm 300ml (Mới)','sua-duong-the-vaseline-sang-da-chuyen-sau-ban-dem-300ml-moi-202951','Gluta-Hya Serum Burst Lotion Dewy Radiance','Sữa Dưỡng Thể Vaseline Sáng Da Chuyên Sâu Ban Đêm 300ml (Mới) - Gluta-Hya Serum Burst Lotion Dewy Radiance','','','','','300ml',96000,150000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-sua-duong-the-vaseline-sang-da-chuyen-sau-ban-dem-300ml-moi_q4Gi2dTGSNCMFch7_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(73,4,32,'Kem Dưỡng Vichy Ngừa Lão Hóa, Săn Chắc Da Ban Ngày 50ml','kem-duong-vichy-ngua-lao-hoa-san-chac-da-ban-ngay-50ml-84675','Liftactiv Collagen Specialist','Kem Dưỡng Vichy Ngừa Lão Hóa, Săn Chắc Da Ban Ngày 50ml - Liftactiv Collagen Specialist','','','','','50ml',914000,1260000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-duong-vichy-giup-da-cang-min-san-chac-ban-ngay-50ml_DdEWmSvNMDMi4xYR_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(74,4,47,'Sữa Tắm Lifebuoy Detox Matcha & Khổ Qua 800g','sua-tam-lifebuoy-detox-matcha-kho-qua-800g-100799','','Sữa Tắm Lifebuoy Detox Matcha & Khổ Qua 800g','','','','','800g',149000,215000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-sua-tam-lifebuoy-detox-matcha-kho-qua-800g-1764834698_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(75,2,29,'Sữa Rửa Mặt CeraVe Cho Da Thường Đến Khô 236ml','sua-rua-mat-cerave-cho-da-thuong-den-kho-236ml-102967','Hydrating Cleanser','Sữa Rửa Mặt CeraVe Cho Da Thường Đến Khô 236ml - Hydrating Cleanser','','','','','236ml',257000,340000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-sua-rua-mat-cerave-cho-da-thuong-den-kho-236ml_bAfj4uCpfwSwgJB4_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(76,2,48,'Sữa Rửa Mặt Eucerin Dịu Nhẹ Cho Da Nhạy Cảm 400ml','sua-rua-mat-eucerin-diu-nhe-cho-da-nhay-cam-400ml-92917','pH5 Facial Cleanser Sensitive Skin','Sữa Rửa Mặt Eucerin Dịu Nhẹ Cho Da Nhạy Cảm 400ml - pH5 Facial Cleanser Sensitive Skin','','','','','400ml',240000,352000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-sua-rua-mat-eucerin-ph5-cho-da-nhay-cam-400ml_gCbQDd8dWr7TewQv_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(77,4,31,'Sữa Dưỡng Ẩm Embryolisse Siêu Phục Hồi Da 30ml','sua-duong-am-embryolisse-sieu-phuc-hoi-da-30ml-94531','Lait-Crème Concentré','Sữa Dưỡng Ẩm Embryolisse Siêu Phục Hồi Da 30ml - Lait-Crème Concentré','','','','','30ml',208000,366000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-sieu-duong-am-embryolisse-ho-tro-phuc-hoi-da-30ml-1743759930_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(78,4,49,'Sữa Tắm Hatomugi Dưỡng Ẩm Chiết Xuất Ý Dĩ 800ml','sua-tam-hatomugi-duong-am-chiet-xuat-y-di-800ml-78190','Moisturizing & Washing The Body Soap','Sữa Tắm Hatomugi Dưỡng Ẩm Chiết Xuất Ý Dĩ 800ml - Moisturizing & Washing The Body Soap','','','','','800ml',82000,205000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-sua-tam-hatomugi-ho-tro-trang-da-giu-am-800ml-1744170673_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(79,3,51,'Serum Dưỡng Thể Nivea Sáng Da, Mờ Thâm Nám 300ml','serum-duong-the-nivea-sang-da-mo-tham-nam-300ml-197863','Extra Bright 10 Super Vitamins & Skin Foods Glow Perfection Body Serum','Serum Dưỡng Thể Nivea Sáng Da, Mờ Thâm Nám 300ml - Extra Bright 10 Super Vitamins & Skin Foods Glow Perfection Body Serum','','','','','300ml',148000,189000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-serum-duong-the-nivea-sang-da-mo-tham-nam-300ml-1750408816_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(80,4,52,'Nước Hoa Nữ Armaf Club De Nuit Woman EDP 105ml','nuoc-hoa-nu-armaf-club-de-nuit-woman-edp-105ml-119860','Club De Nuit Eau De Parfum Woman','Nước Hoa Nữ Armaf Club De Nuit Woman EDP 105ml - Club De Nuit Eau De Parfum Woman','','','','','105ml',679000,890000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-nuoc-hoa-nu-armaf-club-de-nuit-woman-105ml_Pi3uV12BaiabvknG_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(81,4,53,'Kem Dưỡng Obagi Retinol 1.0% Trẻ Hóa Da, Ngừa Mụn 28g','kem-duong-obagi-retinol-1-0-tre-hoa-da-ngua-mun-28g-60613','1.0 Soothing Retinol','Kem Dưỡng Obagi Retinol 1.0% Trẻ Hóa Da, Ngừa Mụn 28g - 1.0 Soothing Retinol','','','','','28g',1553000,2050000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-duong-obagi-retinol-1-0-tre-hoa-da-ngua-mun-28g-1745227781_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(82,8,26,'[100% Cotton] Bông Tẩy Trang Hotosu Cao Cấp 150 Miếng','100-cotton-bong-tay-trang-hotosu-cao-cap-150-mieng-107860','Premium Cotton Pads','[100% Cotton] Bông Tẩy Trang Hotosu Cao Cấp 150 Miếng - Premium Cotton Pads','','','','','',28000,35000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-bong-tay-trang-hotosu-cao-cap-150-mieng-1775815556_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(83,4,18,'Kem Dưỡng La Roche-Posay Giảm Mụn Hiệu Quả 40ml','kem-duong-la-roche-posay-giam-mun-hieu-qua-40ml-114501','Effaclar Duo+ M','Kem Dưỡng La Roche-Posay Giảm Mụn Hiệu Quả 40ml - Effaclar Duo+ M','','','','','40ml',390000,540000,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/promotions-auto-kem-duong-la-roche-posay-giam-mun-hieu-qua-40ml_Y971Ts3RXQevz7sx_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35'),(84,2,50,'Kem Rửa Mặt Hada Labo Sạch Sâu Dưỡng Ẩm 80g','kem-rua-mat-hada-labo-sach-sau-duong-am-80g-4359','Advanced Nourish Hyaluronic Acid Cleanser','Kem Rửa Mặt Hada Labo Sạch Sâu Dưỡng Ẩm 80g - Advanced Nourish Hyaluronic Acid Cleanser','','','','','80g',62000,91500,100,0,0,0,'[\"https://media.hcdn.vn/catalog/product/f/a/facebook-dynamic-kem-rua-mat-hada-labo-duong-am-toi-uu-80g-1724140090_img_380x380_64adc6_fit_center.jpg\"]',1,1,1,'2026-07-18 11:46:35'),(85,1,35,'Kem Chống Nắng Beplain Nâng Tông, Kiềm Dầu Mịn Lì 50ml','kem-chong-nang-beplain-nang-tong-kiem-dau-min-li-50ml-125900','Sunmuse Tone Up & Correcting Matte Sunscreen SPF50+ PA++++','Kem Chống Nắng Beplain Nâng Tông, Kiềm Dầu Mịn Lì 50ml - Sunmuse Tone Up & Correcting Matte Sunscreen SPF50+ PA++++','','','','','50ml',267000,498000,97,0,0,0,'[\"https://media.hcdn.vn/catalog/product/p/r/special-deal-kem-chong-nang-beplain-nang-tong-kiem-dau-min-li-50ml_kFhLA5hKGX83z53S_img_380x380_64adc6_fit_center.png\"]',1,1,1,'2026-07-18 11:46:35');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `customer_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` int DEFAULT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_reviews_product` (`product_id`),
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_admin` tinyint DEFAULT '0',
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `province` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ward` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `street_address` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_reset_token_hash` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_reset_expires_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_phone` (`phone`),
  KEY `idx_users_reset_token` (`password_reset_token_hash`)
) ENGINE=InnoDB AUTO_INCREMENT=130 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` (`id`,`name`,`username`,`password`,`is_admin`) VALUES (1,'Admin','admin','$2b$12$u8zupzLqTmwp3G9y7I.DMOFVg6kXSH1pdwCL6Usr7ltUzF640Ksxi',1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

