-- SePay retries the same transaction, so bank_tx_id must be globally idempotent.
CREATE UNIQUE INDEX uq_orders_bank_tx_id ON orders (bank_tx_id);

-- Payment references are used for webhook reconciliation on every incoming transfer.
CREATE INDEX idx_orders_payment_reference ON orders (payment_reference);
