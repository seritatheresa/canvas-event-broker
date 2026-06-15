-- ============================================================================
-- Canvas LMS - Minimal Local Database Setup for MVSU
-- ============================================================================
-- This script creates a minimal CANVASDB Oracle database with essential
-- Canvas LMS tables needed for the Canvas Event Broker integration.
--
-- Prerequisites:
-- - Oracle Database 11g or higher
-- - Oracle SQL Developer or sqlplus
-- - DBA or user with CREATE DATABASE privileges
-- 
-- Usage:
-- 1. Connect as SYSDBA in SQL*Plus or SQL Developer
-- 2. Run this entire script
-- 3. Wait for completion (should take 1-2 minutes)
-- ============================================================================

-- ============================================================================
-- PART 1: CREATE TABLESPACE
-- ============================================================================

-- Create tablespace for Canvas database
CREATE TABLESPACE canvas_ts
  DATAFILE '/u01/oradata/canvas_ts.dbf'
  SIZE 1G
  AUTOEXTEND ON
  NEXT 100M
  MAXSIZE UNLIMITED;

-- ============================================================================
-- PART 2: CREATE DATABASE USER
-- ============================================================================

-- Create Canvas database user
CREATE USER canvas IDENTIFIED BY canvas_password
  DEFAULT TABLESPACE canvas_ts
  QUOTA UNLIMITED ON canvas_ts;

-- Grant necessary privileges
GRANT CONNECT, RESOURCE, CREATE TABLE, CREATE SEQUENCE, CREATE INDEX TO canvas;
GRANT UNLIMITED TABLESPACE TO canvas;

-- ============================================================================
-- PART 3: CONNECT AS CANVAS USER
-- ============================================================================
-- Execute the following commands as the CANVAS user:
-- CONNECT canvas/canvas_password;

-- ============================================================================
-- PART 4: CREATE ESSENTIAL CANVAS TABLES
-- ============================================================================

-- ACCOUNTS TABLE
CREATE TABLE accounts (
  id                NUMBER PRIMARY KEY,
  uuid              VARCHAR2(36) NOT NULL,
  name              VARCHAR2(255) NOT NULL,
  account_type      VARCHAR2(50),
  parent_account_id NUMBER,
  workflow_state    VARCHAR2(50) DEFAULT 'active',
  root_account_id   NUMBER,
  created_at        TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at        TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (uuid)
);

-- USERS TABLE
CREATE TABLE users (
  id                NUMBER PRIMARY KEY,
  uuid              VARCHAR2(36) NOT NULL,
  username          VARCHAR2(255) NOT NULL,
  email             VARCHAR2(255),
  workflow_state    VARCHAR2(50) DEFAULT 'active',
  created_at        TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at        TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (uuid),
  UNIQUE (username)
);

-- COURSES TABLE
CREATE TABLE courses (
  id                    NUMBER PRIMARY KEY,
  uuid                  VARCHAR2(36) NOT NULL,
  account_id            NUMBER NOT NULL REFERENCES accounts(id),
  name                  VARCHAR2(255) NOT NULL,
  course_code           VARCHAR2(255),
  sis_course_id         VARCHAR2(255),
  enrollment_term_id    NUMBER,
  workflow_state        VARCHAR2(50) DEFAULT 'created',
  root_account_id       NUMBER,
  created_at            TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at            TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (uuid),
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

-- ENROLLMENTS TABLE
CREATE TABLE enrollments (
  id                 NUMBER PRIMARY KEY,
  user_id            NUMBER NOT NULL REFERENCES users(id),
  course_id          NUMBER NOT NULL REFERENCES courses(id),
  type               VARCHAR2(50), -- StudentEnrollment, TeacherEnrollment, etc.
  role_id            NUMBER,
  enrollment_state   VARCHAR2(50) DEFAULT 'active',
  workflow_state     VARCHAR2(50) DEFAULT 'active',
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- COURSE_SECTIONS TABLE
CREATE TABLE course_sections (
  id                 NUMBER PRIMARY KEY,
  uuid               VARCHAR2(36) NOT NULL,
  course_id          NUMBER NOT NULL REFERENCES courses(id),
  name               VARCHAR2(255) NOT NULL,
  sis_section_id     VARCHAR2(255),
  enrollment_role    VARCHAR2(50),
  workflow_state     VARCHAR2(50) DEFAULT 'active',
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (uuid),
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- SECTION_ENROLLMENTS TABLE
CREATE TABLE section_enrollments (
  id                 NUMBER PRIMARY KEY,
  enrollment_id      NUMBER NOT NULL REFERENCES enrollments(id),
  course_section_id  NUMBER NOT NULL REFERENCES course_sections(id),
  type               VARCHAR2(50),
  workflow_state     VARCHAR2(50) DEFAULT 'active',
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  FOREIGN KEY (course_section_id) REFERENCES course_sections(id),
  FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
);

-- ENROLLMENT_TERMS TABLE
CREATE TABLE enrollment_terms (
  id                 NUMBER PRIMARY KEY,
  uuid               VARCHAR2(36) NOT NULL,
  sis_term_id        VARCHAR2(255),
  name               VARCHAR2(255) NOT NULL,
  start_at           TIMESTAMP,
  end_at             TIMESTAMP,
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (uuid),
  UNIQUE (sis_term_id)
);

-- CUSTOM_DATA TABLE (for storing custom fields)
CREATE TABLE custom_data (
  id                 NUMBER PRIMARY KEY,
  canvas_object_id   NUMBER NOT NULL,
  canvas_object_type VARCHAR2(50), -- User, Course, Enrollment, etc.
  data_key           VARCHAR2(255) NOT NULL,
  data_value         CLOB,
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (canvas_object_id, canvas_object_type, data_key)
);

-- AUDIT_LOG TABLE (for tracking changes)
CREATE TABLE audit_log (
  id                 NUMBER PRIMARY KEY,
  event_type         VARCHAR2(100) NOT NULL,
  canvas_object_id   NUMBER,
  canvas_object_type VARCHAR2(50),
  user_id            NUMBER,
  details            CLOB,
  status             VARCHAR2(50),
  error_message      CLOB,
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP
);

-- ============================================================================
-- PART 5: CREATE SEQUENCES
-- ============================================================================

-- Create sequences for auto-increment behavior
CREATE SEQUENCE seq_accounts START WITH 1;
CREATE SEQUENCE seq_users START WITH 1;
CREATE SEQUENCE seq_courses START WITH 1;
CREATE SEQUENCE seq_enrollments START WITH 1;
CREATE SEQUENCE seq_course_sections START WITH 1;
CREATE SEQUENCE seq_section_enrollments START WITH 1;
CREATE SEQUENCE seq_enrollment_terms START WITH 1;
CREATE SEQUENCE seq_custom_data START WITH 1;
CREATE SEQUENCE seq_audit_log START WITH 1;

-- ============================================================================
-- PART 6: CREATE INDEXES
-- ============================================================================

-- Indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_courses_account_id ON courses(account_id);
CREATE INDEX idx_courses_sis_id ON courses(sis_course_id);
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_course_sections_course_id ON course_sections(course_id);
CREATE INDEX idx_course_sections_sis_id ON course_sections(sis_section_id);
CREATE INDEX idx_section_enrollments_enrollment_id ON section_enrollments(enrollment_id);
CREATE INDEX idx_section_enrollments_section_id ON section_enrollments(course_section_id);
CREATE INDEX idx_enrollment_terms_sis_id ON enrollment_terms(sis_term_id);
CREATE INDEX idx_audit_log_event_type ON audit_log(event_type);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- ============================================================================
-- PART 7: CREATE SAMPLE DATA
-- ============================================================================

-- Insert sample account
INSERT INTO accounts (id, uuid, name, account_type, workflow_state)
  VALUES (1, '11111111-1111-1111-1111-111111111111', 'MVSU Root Account', 'root', 'active');

-- Insert sample user
INSERT INTO users (id, uuid, username, email, workflow_state)
  VALUES (1, '22222222-2222-2222-2222-222222222222', 'testuser', 'testuser@mvsu.edu', 'active');

-- Insert sample course
INSERT INTO courses (id, uuid, account_id, name, course_code, sis_course_id, workflow_state)
  VALUES (1, '33333333-3333-3333-3333-333333333333', 1, 'Test Course', 'TEST101', 'TEST101', 'available');

-- Insert sample enrollment
INSERT INTO enrollments (id, user_id, course_id, type, enrollment_state)
  VALUES (1, 1, 1, 'StudentEnrollment', 'active');

-- Insert sample section
INSERT INTO course_sections (id, uuid, course_id, name, sis_section_id, workflow_state)
  VALUES (1, '44444444-4444-4444-4444-444444444444', 1, 'Section 1', 'TEST101-1', 'active');

-- Insert sample enrollment term
INSERT INTO enrollment_terms (id, uuid, sis_term_id, name)
  VALUES (1, '55555555-5555-5555-5555-555555555555', 'TERM202401', 'Spring 2024');

COMMIT;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================
-- Database and tables created successfully!
-- 
-- Next steps:
-- 1. Verify tables exist: SELECT table_name FROM user_tables;
-- 2. Update config/default.js with connection details
-- 3. Set environment variables:
--    CANVAS_ORACLE_CONNECTION_STRING=localhost:1521/CANVASDB
--    CANVAS_ORACLE_USER=canvas
--    CANVAS_ORACLE_PASSWORD=canvas_password
-- 4. Test connection with: node -e "require('./src/CanvasDatabase').testConnection()"
-- ============================================================================
