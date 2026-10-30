-- AlterTable
ALTER TABLE `orders` ADD COLUMN `fulfillment` ENUM('delivery', 'pickup') NOT NULL DEFAULT 'delivery';

-- AlterTable
ALTER TABLE `store_settings` ADD COLUMN `delivery_enabled` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `pickup_enabled` BOOLEAN NOT NULL DEFAULT false;
