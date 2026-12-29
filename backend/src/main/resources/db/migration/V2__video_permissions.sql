ALTER TABLE accounts DROP CONSTRAINT accounts_role_check;
ALTER TABLE accounts ADD CONSTRAINT accounts_role_check CHECK (role IN ('MEMBER', 'STUDENT', 'ADMIN'));
ALTER TABLE accounts ADD COLUMN video_access VARCHAR(16) NOT NULL DEFAULT 'INHERIT'
    CHECK (video_access IN ('INHERIT', 'ALLOW', 'DENY'));

CREATE TABLE role_video_permissions (
    role VARCHAR(16) NOT NULL PRIMARY KEY CHECK (role IN ('MEMBER', 'STUDENT', 'ADMIN')),
    can_watch BOOLEAN NOT NULL
);

INSERT INTO role_video_permissions (role, can_watch) VALUES ('MEMBER', FALSE), ('STUDENT', TRUE), ('ADMIN', TRUE);
