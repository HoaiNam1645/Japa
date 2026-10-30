ALTER TABLE `orders`
  ADD COLUMN `payment_provider` VARCHAR(32) NULL AFTER `payment_method`,
  ADD COLUMN `payment_meta` JSON NULL AFTER `payment_reference`;

UPDATE `orders`
SET `payment_provider` = 'sepay'
WHERE `payment_method` = 'bank_qr_image'
  AND `payment_provider` IS NULL;
