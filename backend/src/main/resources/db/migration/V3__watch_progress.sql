CREATE TABLE watch_progress (
    account_id BIGINT NOT NULL,
    lesson_id VARCHAR(90) NOT NULL,
    course_id VARCHAR(90) NOT NULL,
    position_seconds INT NOT NULL CHECK (position_seconds >= 0),
    completed BOOLEAN NOT NULL,
    observed_at BIGINT NOT NULL,
    PRIMARY KEY (account_id, lesson_id),
    CONSTRAINT watch_progress_account_fk FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE INDEX watch_progress_recent_idx ON watch_progress (account_id, observed_at);
