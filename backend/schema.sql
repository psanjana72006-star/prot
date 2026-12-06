-- One-time LOCAL MySQL setup. Run with:  sudo mysql < schema.sql
-- (Change the password below first, and put the same one in backend/.env)
-- For TiDB Cloud you only need: CREATE DATABASE portfolio_db;  (Spring creates the table)

CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'portfolio_user'@'localhost' IDENTIFIED BY 'change-me';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX ON portfolio_db.* TO 'portfolio_user'@'localhost';
FLUSH PRIVILEGES;

-- Spring Boot creates this table automatically (ddl-auto=update).
-- It's shown here so you can see exactly what gets stored.
USE portfolio_db;
CREATE TABLE IF NOT EXISTS contact_messages (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(80)   NOT NULL,
    email      VARCHAR(120)  NOT NULL,
    message    VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP(6)  NOT NULL,
    email_sent BIT(1)        NOT NULL DEFAULT 0
);
