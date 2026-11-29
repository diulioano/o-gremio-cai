CREATE TABLE push_identity (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  publicKey TEXT NOT NULL,
  privateKey TEXT NOT NULL
);
CREATE TABLE push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL
);
CREATE TABLE push_pending (
  endpoint TEXT NOT NULL REFERENCES push_subscriptions(endpoint) ON DELETE CASCADE,
  matchId INTEGER NOT NULL,
  message TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (endpoint, matchId)
);
