-- Stripe Checkout, automated report delivery, per-IP checkout limit and R2 retention (geox.md 2.0.4, points 5-7).
ALTER TABLE requests ADD COLUMN stripe_session_id TEXT;
ALTER TABLE requests ADD COLUMN paid_at TEXT;
ALTER TABLE requests ADD COLUMN report_id TEXT;
ALTER TABLE requests ADD COLUMN delivered_at TEXT;
ALTER TABLE requests ADD COLUMN error TEXT;
ALTER TABLE requests ADD COLUMN ip_hash TEXT;
CREATE UNIQUE INDEX requests_stripe_session ON requests (stripe_session_id) WHERE stripe_session_id IS NOT NULL;
CREATE UNIQUE INDEX requests_report_id ON requests (report_id) WHERE report_id IS NOT NULL;
CREATE INDEX requests_created ON requests (created_at);
CREATE INDEX requests_ip ON requests (ip_hash, created_at);
