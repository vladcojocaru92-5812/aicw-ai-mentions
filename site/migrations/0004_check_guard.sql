-- The free check spends money on model calls (geox.md 2.0.4, point 1): who asked (a keyed hash of the IP, never the IP)
-- and, from the engine, the brand and the 6 questions the paid report asks again.
ALTER TABLE checks ADD COLUMN ip_hash TEXT;
ALTER TABLE checks ADD COLUMN brand TEXT;
ALTER TABLE checks ADD COLUMN report_questions TEXT;
CREATE INDEX checks_created ON checks (created_at);
CREATE INDEX checks_ip ON checks (ip_hash, created_at);
CREATE INDEX checks_domain ON checks (domain, created_at);
