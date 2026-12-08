CREATE TABLE IF NOT EXISTS email.monthly_usage (
    period DATE PRIMARY KEY,
    sends BIGINT NOT NULL DEFAULT 0
);

GRANT SELECT, INSERT, UPDATE ON email.monthly_usage TO super_user;
