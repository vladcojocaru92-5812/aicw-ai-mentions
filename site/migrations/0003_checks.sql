-- Free checks: the visitor waits on /score/<id> while the engine scans. result is the engine's VisibilityScore as JSON.
CREATE TABLE checks (
  id TEXT PRIMARY KEY,
  domain TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'done', 'failed')),
  result TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Paid orders are placed from a score page, so they point at the check they came from.
ALTER TABLE requests ADD COLUMN check_id TEXT REFERENCES checks(id);
