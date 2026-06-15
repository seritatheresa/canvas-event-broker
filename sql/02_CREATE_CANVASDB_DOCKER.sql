/**
 * Canvas LMS Database Schema
 * For Docker Oracle XE Installation
 * Mississippi Valley State University
 *
 * This simplified version uses the default system tablespace
 * and sys user for development/testing
 */

-- ============================================================================
-- Core Canvas Tables
-- ============================================================================

-- Accounts - Top-level Container
CREATE TABLE accounts (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  name            VARCHAR2(255) NOT NULL,
  sis_account_id  VARCHAR2(255) UNIQUE,
  account_state   VARCHAR2(50) DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE,
  CONSTRAINT fk_accounts_parent FOREIGN KEY (parent_id) REFERENCES accounts(id)
);

-- Users - Canvas Users
CREATE TABLE users (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  username        VARCHAR2(255) NOT NULL UNIQUE,
  email           VARCHAR2(255) NOT NULL,
  first_name      VARCHAR2(255),
  last_name       VARCHAR2(255),
  sis_user_id     VARCHAR2(255) UNIQUE,
  workflow_state  VARCHAR2(50) DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE
);

-- Enrollment Terms
CREATE TABLE enrollment_terms (
  id                NUMBER PRIMARY KEY,
  uuid              VARCHAR2(36) NOT NULL UNIQUE,
  account_id        NUMBER NOT NULL REFERENCES accounts(id),
  name              VARCHAR2(255) NOT NULL,
  sis_term_id       VARCHAR2(255) UNIQUE,
  start_at          TIMESTAMP,
  end_at            TIMESTAMP,
  workflow_state    VARCHAR2(50) DEFAULT 'active',
  created_at        TIMESTAMP DEFAULT SYSDATE,
  updated_at        TIMESTAMP DEFAULT SYSDATE
);

-- Courses
CREATE TABLE courses (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  account_id      NUMBER NOT NULL REFERENCES accounts(id),
  enrollment_term_id NUMBER REFERENCES enrollment_terms(id),
  name            VARCHAR2(255) NOT NULL,
  course_code     VARCHAR2(255),
  sis_course_id   VARCHAR2(255) UNIQUE,
  workflow_state  VARCHAR2(50) DEFAULT 'available',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE
);

-- Course Sections
CREATE TABLE course_sections (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  course_id       NUMBER NOT NULL REFERENCES courses(id),
  name            VARCHAR2(255) NOT NULL,
  sis_section_id  VARCHAR2(255) UNIQUE,
  workflow_state  VARCHAR2(50) DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE
);

-- Enrollments
CREATE TABLE enrollments (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  user_id         NUMBER NOT NULL REFERENCES users(id),
  course_id       NUMBER NOT NULL REFERENCES courses(id),
  type            VARCHAR2(50) NOT NULL, -- StudentEnrollment, TeacherEnrollment, etc.
  enrollment_state VARCHAR2(50) DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE
);

-- Section Enrollments (user registration in specific section)
CREATE TABLE section_enrollments (
  id              NUMBER PRIMARY KEY,
  uuid            VARCHAR2(36) NOT NULL UNIQUE,
  enrollment_id   NUMBER NOT NULL REFERENCES enrollments(id),
  course_section_id NUMBER NOT NULL REFERENCES course_sections(id),
  type            VARCHAR2(50) NOT NULL,
  enrollment_state VARCHAR2(50) DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE
);

-- Custom Canvas Data
CREATE TABLE custom_data (
  id              NUMBER PRIMARY KEY,
  entity_type     VARCHAR2(50) NOT NULL, -- 'user', 'course', 'enrollment'
  entity_id       NUMBER NOT NULL,
  data_key        VARCHAR2(255) NOT NULL,
  data_value      CLOB,
  created_at      TIMESTAMP DEFAULT SYSDATE,
  updated_at      TIMESTAMP DEFAULT SYSDATE,
  CONSTRAINT uk_custom_data UNIQUE (entity_type, entity_id, data_key)
);

-- Audit Log
CREATE TABLE audit_log (
  id              NUMBER PRIMARY KEY,
  action          VARCHAR2(50) NOT NULL,
  entity_type     VARCHAR2(50) NOT NULL,
  entity_id       NUMBER,
  changes         CLOB,
  performed_by    VARCHAR2(255),
  created_at      TIMESTAMP DEFAULT SYSDATE
);

-- ============================================================================
-- Sequences for Auto-Increment
-- ============================================================================

CREATE SEQUENCE seq_accounts START WITH 1;
CREATE SEQUENCE seq_users START WITH 1;
CREATE SEQUENCE seq_enrollment_terms START WITH 1;
CREATE SEQUENCE seq_courses START WITH 1;
CREATE SEQUENCE seq_course_sections START WITH 1;
CREATE SEQUENCE seq_enrollments START WITH 1;
CREATE SEQUENCE seq_section_enrollments START WITH 1;
CREATE SEQUENCE seq_custom_data START WITH 1;
CREATE SEQUENCE seq_audit_log START WITH 1;

-- ============================================================================
-- Indexes for Query Optimization
-- ============================================================================

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_sis_id ON users(sis_user_id);
CREATE INDEX idx_courses_account_id ON courses(account_id);
CREATE INDEX idx_courses_term_id ON courses(enrollment_term_id);
CREATE INDEX idx_courses_sis_id ON courses(sis_course_id);
CREATE INDEX idx_sections_course_id ON course_sections(course_id);
CREATE INDEX idx_sections_sis_id ON course_sections(sis_section_id);
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_section_enrollments_enroll_id ON section_enrollments(enrollment_id);
CREATE INDEX idx_section_enrollments_section_id ON section_enrollments(course_section_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);

-- ============================================================================
-- Sample Data for Testing
-- ============================================================================

-- Insert sample account
INSERT INTO accounts (id, uuid, name, sis_account_id, account_state)
  VALUES (1, '00000000-0000-0000-0000-000000000001', 'MVSU', 'MVSU', 'active');

-- Insert sample term
INSERT INTO enrollment_terms (id, uuid, account_id, name, sis_term_id)
  VALUES (1, '00000000-0000-0000-0000-000000000101', 1, 'Spring 2025', 'SP25');

-- Insert sample user
INSERT INTO users (id, uuid, username, email, first_name, last_name, sis_user_id, workflow_state)
  VALUES (1, '00000000-0000-0000-0000-000000000201', 'testuser', 'testuser@mvsu.edu', 'Test', 'User', 'TEST001', 'active');

-- Insert sample course
INSERT INTO courses (id, uuid, account_id, enrollment_term_id, name, course_code, sis_course_id, workflow_state)
  VALUES (1, '00000000-0000-0000-0000-000000000301', 1, 1, 'Introduction to Canvas', 'CANVAS-101', 'CANVAS101', 'available');

-- Insert sample section
INSERT INTO course_sections (id, uuid, course_id, name, sis_section_id, workflow_state)
  VALUES (1, '00000000-0000-0000-0000-000000000401', 1, 'Section 001', 'CANVAS101-001', 'active');

-- Insert sample enrollment
INSERT INTO enrollments (id, uuid, user_id, course_id, type, enrollment_state)
  VALUES (1, '00000000-0000-0000-0000-000000000501', 1, 1, 'StudentEnrollment', 'active');

-- Insert sample section enrollment
INSERT INTO section_enrollments (id, uuid, enrollment_id, course_section_id, type, enrollment_state)
  VALUES (1, '00000000-0000-0000-0000-000000000601', 1, 1, 'StudentEnrollment', 'active');

COMMIT;

-- ============================================================================
-- Verification
-- ============================================================================

SELECT 'Setup complete!' as status FROM dual;
SELECT COUNT(*) as table_count FROM user_tables;
SELECT COUNT(*) as sequence_count FROM user_sequences;
SELECT COUNT(*) as index_count FROM user_indexes;
