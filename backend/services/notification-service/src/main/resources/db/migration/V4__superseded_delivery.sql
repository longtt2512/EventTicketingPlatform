-- Keep the deduplication key even when the underlying notice is obsolete.
ALTER TABLE ticket_deliveries ADD COLUMN skipped_at timestamptz;
ALTER TABLE operations_deliveries ADD COLUMN skipped_at timestamptz;
ALTER TABLE email_deliveries ADD COLUMN skipped_at timestamptz;
