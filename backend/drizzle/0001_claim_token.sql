ALTER TABLE claims ADD COLUMN token TEXT;
CREATE UNIQUE INDEX claims_token_unique ON claims(token);
