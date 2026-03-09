-- PostgreSQL schema for blockchain event data

CREATE TABLE IF NOT EXISTS post_events (
    id BIGSERIAL PRIMARY KEY,
    suit_id VARCHAR(256) NOT NULL, -- Blockchain hash/ID (0x + 64 hex chars)
    text VARCHAR(255) NOT NULL,
    owner VARCHAR(256) NOT NULL, -- Blockchain address (0x + 64 hex chars)
    timestamp BIGINT NOT NULL, -- Unix timestamp in milliseconds
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_post_events_suit_id ON post_events(suit_id);
CREATE INDEX IF NOT EXISTS idx_post_events_owner ON post_events(owner);
CREATE INDEX IF NOT EXISTS idx_post_events_timestamp ON post_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_post_events_created_at ON post_events(created_at);

-- Comments for documentation
COMMENT ON TABLE post_events IS 'Stores blockchain event data from chain';
COMMENT ON COLUMN post_events.suit_id IS 'Unique identifier for the suit/NFT on blockchain';
COMMENT ON COLUMN post_events.text IS 'Associated text data for the event';
COMMENT ON COLUMN post_events.owner IS 'Blockchain address of the owner';
COMMENT ON COLUMN post_events.timestamp IS 'Blockchain timestamp in milliseconds';
COMMENT ON COLUMN post_events.created_at IS 'Database record creation timestamp';