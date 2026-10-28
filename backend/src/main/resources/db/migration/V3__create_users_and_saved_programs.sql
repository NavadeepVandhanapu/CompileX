-- CloudCompile Migration V3: Users and Saved Programs
-- Aligned with IEEE Research Paper & Milestone 7

CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    password_hash VARCHAR(256) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'ROLE_USER',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE saved_programs (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(128) NOT NULL,
    language_id VARCHAR(32) NOT NULL REFERENCES languages(id),
    source_code TEXT NOT NULL,
    stdin TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE submissions ADD COLUMN user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_saved_programs_user_id ON saved_programs(user_id);
CREATE INDEX idx_submissions_user_id ON submissions(user_id);
