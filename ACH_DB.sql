CREATE DATABASE IF NOT EXISTS asset_complaint_hub;
USE asset_complaint_hub;

CREATE TABLE departments (
    dept_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    responsible_empl_id BIGINT NULL
);

CREATE TABLE employees (
    empl_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role ENUM('USER', 'DEPT_RESPONSIBLE', 'ADMIN') NOT NULL DEFAULT 'USER',
    dept_id BIGINT NOT NULL,
    id_scan LONGBLOB NOT NULL,
    account_status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_employee_department
        FOREIGN KEY (dept_id)
        REFERENCES departments(dept_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

ALTER TABLE departments
    ADD CONSTRAINT fk_department_responsible
        FOREIGN KEY (responsible_empl_id)
        REFERENCES employees(empl_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL;

CREATE TABLE assets (
    asset_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    empl_id BIGINT NOT NULL,
    CONSTRAINT fk_asset_employee
        FOREIGN KEY (empl_id)
        REFERENCES employees(empl_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE TABLE complaints (
    complaint_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED') NOT NULL DEFAULT 'NEW',
    asset_id BIGINT NOT NULL,
    empl_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_asset
        FOREIGN KEY (asset_id)
        REFERENCES assets(asset_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_complaint_employee
        FOREIGN KEY (empl_id)
        REFERENCES employees(empl_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE TABLE complaint_comments (
    comment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    empl_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comment_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(complaint_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_comment_employee
        FOREIGN KEY (empl_id)
        REFERENCES employees(empl_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE TABLE complaint_workflows (
    workflow_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    empl_id BIGINT NOT NULL,
    old_status VARCHAR(30) NULL,
    current_status VARCHAR(30) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_workflow_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(complaint_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_workflow_employee
        FOREIGN KEY (empl_id)
        REFERENCES employees(empl_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE VIEW complaint_stats_view AS
SELECT
    c.complaint_id,
    c.title,
    c.status,
    c.created_at,
    e.name AS employee_name,
    e.email AS employee_email,
    d.name AS department_name,
    a.name AS asset_name,
    a.serial_number,
    (SELECT COUNT(*) FROM complaint_comments cc WHERE cc.complaint_id = c.complaint_id) AS comment_count,
    (SELECT MAX(cw.changed_at) FROM complaint_workflows cw WHERE cw.complaint_id = c.complaint_id) AS last_status_change
FROM complaints c
JOIN employees e ON c.empl_id = e.empl_id
JOIN departments d ON e.dept_id = d.dept_id
JOIN assets a ON c.asset_id = a.asset_id;

CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_empl ON complaints(empl_id);
CREATE INDEX idx_complaints_asset ON complaints(asset_id);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_assets_empl ON assets(empl_id);
CREATE INDEX idx_comments_complaint ON complaint_comments(complaint_id);
CREATE INDEX idx_workflows_complaint ON complaint_workflows(complaint_id);
