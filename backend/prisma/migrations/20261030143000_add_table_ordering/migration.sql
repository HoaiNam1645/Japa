-- QR dine-in ordering. Online delivery/pickup orders remain unchanged.
CREATE TABLE `restaurant_tables` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `table_number` INTEGER NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `qr_token` VARCHAR(64) NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT true,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `restaurant_tables_table_number_key` (`table_number`),
  UNIQUE INDEX `restaurant_tables_qr_token_key` (`qr_token`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `table_order_sessions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `table_id` INTEGER NOT NULL,
  `code` VARCHAR(24) NOT NULL,
  `status` ENUM('ordering', 'submitted', 'payment_requested', 'completed', 'cancelled') NOT NULL DEFAULT 'ordering',
  `guest_name` VARCHAR(100) NULL,
  `guest_note` VARCHAR(500) NULL,
  `subtotal` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  `total` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  `currency` VARCHAR(3) NOT NULL DEFAULT 'VND',
  `payment_method` VARCHAR(30) NULL,
  `opened_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `first_submitted_at` DATETIME(3) NULL,
  `payment_requested_at` DATETIME(3) NULL,
  `completed_at` DATETIME(3) NULL,
  `completed_by` BIGINT NULL,
  `cancelled_at` DATETIME(3) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `table_order_sessions_code_key` (`code`),
  INDEX `idx_table_status` (`table_id`, `status`),
  INDEX `idx_status_opened` (`status`, `opened_at`),
  INDEX `idx_completed_at` (`completed_at`),
  PRIMARY KEY (`id`),
  CONSTRAINT `table_order_sessions_table_id_fkey`
    FOREIGN KEY (`table_id`) REFERENCES `restaurant_tables` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `table_order_items` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `session_id` BIGINT NOT NULL,
  `dish_id` BIGINT NOT NULL,
  `dish_name` VARCHAR(200) NOT NULL,
  `dish_image_url` VARCHAR(500) NULL,
  `unit_price` DECIMAL(12, 2) NOT NULL,
  `quantity` INTEGER NOT NULL,
  `options_json` JSON NULL,
  `line_total` DECIMAL(12, 2) NOT NULL,
  `note` VARCHAR(255) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `idx_table_order_session` (`session_id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `table_order_items_session_id_fkey`
    FOREIGN KEY (`session_id`) REFERENCES `table_order_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
