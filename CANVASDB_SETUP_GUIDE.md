# Creating a Minimal Canvas Database Locally

## Overview

This guide walks you through creating a minimal CANVASDB Oracle database with essential Canvas LMS tables for MVSU Canvas Event Broker integration.

## Prerequisites

You need:
1. **Oracle Database** (11g or higher) - already running on your system
2. **SQL Developer** or **SQL*Plus** command-line tool
3. **SYSDBA privileges** - to create tablespace and user
4. **~1GB free disk space** - for the tablespace

### Check Your Oracle Installation

```bash
# In PowerShell, check if Oracle is running:
Get-Service | Select-String -Pattern Oracle
```

If no Oracle service is running, you'll need to install Oracle first. For development, consider using **Docker** instead.

---

## Step 1: Connect as SYSDBA

### Using SQL Developer:
1. Open **SQL Developer**
2. Create new connection with:
   - **Name:** SYSDBA Connection
   - **Username:** SYS
   - **Password:** (your Oracle password)
   - **Connection Type:** Basic
   - **Role:** SYSDBA
3. Click "Test" and then "Save"
4. Connect to the database

### Using SQL*Plus (Command Line):
```bash
sqlplus sys/your_oracle_password as sysdba
```

---

## Step 2: Create Tablespace

Copy and execute this SQL as SYSDBA:

```sql
-- Create tablespace for Canvas database
CREATE TABLESPACE canvas_ts
  DATAFILE 'C:\oracle\oradata\canvas_ts.dbf'
  SIZE 1G
  AUTOEXTEND ON
  NEXT 100M
  MAXSIZE UNLIMITED;
```

**Note:** Adjust the file path to match your Oracle data directory:
- Windows typical: `C:\oracle\oradata\`
- Linux typical: `/u01/oradata/`

---

## Step 3: Create Canvas User

Execute as SYSDBA:

```sql
-- Create Canvas database user
CREATE USER canvas IDENTIFIED BY canvas_password
  DEFAULT TABLESPACE canvas_ts
  QUOTA UNLIMITED ON canvas_ts;

-- Grant privileges
GRANT CONNECT TO canvas;
GRANT RESOURCE TO canvas;
GRANT CREATE TABLE TO canvas;
GRANT CREATE SEQUENCE TO canvas;
GRANT CREATE INDEX TO canvas;
GRANT UNLIMITED TABLESPACE TO canvas;
```

---

## Step 4: Create Tables as CANVAS User

1. **Disconnect from SYSDBA**
2. **Create new connection in SQL Developer:**
   - Name: Canvas Connection
   - Username: canvas
   - Password: canvas_password
   - Connection Type: Basic
3. **Connect to canvas user**
4. **Execute the table creation script:**

Copy everything from the **Table Creation Section** below and execute it.

---

## Table Creation Script

Execute this as the CANVAS user:

```sql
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
  type               VARCHAR2(50),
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

-- CUSTOM_DATA TABLE
CREATE TABLE custom_data (
  id                 NUMBER PRIMARY KEY,
  canvas_object_id   NUMBER NOT NULL,
  canvas_object_type VARCHAR2(50),
  data_key           VARCHAR2(255) NOT NULL,
  data_value         CLOB,
  created_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
  UNIQUE (canvas_object_id, canvas_object_type, data_key)
);

-- AUDIT_LOG TABLE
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

-- CREATE SEQUENCES
CREATE SEQUENCE seq_accounts START WITH 1;
CREATE SEQUENCE seq_users START WITH 1;
CREATE SEQUENCE seq_courses START WITH 1;
CREATE SEQUENCE seq_enrollments START WITH 1;
CREATE SEQUENCE seq_course_sections START WITH 1;
CREATE SEQUENCE seq_section_enrollments START WITH 1;
CREATE SEQUENCE seq_enrollment_terms START WITH 1;
CREATE SEQUENCE seq_custom_data START WITH 1;
CREATE SEQUENCE seq_audit_log START WITH 1;

-- CREATE INDEXES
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

-- SAMPLE DATA
INSERT INTO accounts (id, uuid, name, account_type, workflow_state)
  VALUES (1, '11111111-1111-1111-1111-111111111111', 'MVSU Root Account', 'root', 'active');

INSERT INTO users (id, uuid, username, email, workflow_state)
  VALUES (1, '22222222-2222-2222-2222-222222222222', 'testuser', 'testuser@mvsu.edu', 'active');

INSERT INTO courses (id, uuid, account_id, name, course_code, sis_course_id, workflow_state)
  VALUES (1, '33333333-3333-3333-3333-333333333333', 1, 'Test Course', 'TEST101', 'TEST101', 'available');

INSERT INTO enrollments (id, user_id, course_id, type, enrollment_state)
  VALUES (1, 1, 1, 'StudentEnrollment', 'active');

INSERT INTO course_sections (id, uuid, course_id, name, sis_section_id, workflow_state)
  VALUES (1, '44444444-4444-4444-4444-444444444444', 1, 'Section 1', 'TEST101-1', 'active');

INSERT INTO enrollment_terms (id, uuid, sis_term_id, name)
  VALUES (1, '55555555-5555-5555-5555-555555555555', 'TERM202401', 'Spring 2024');

COMMIT;
```

---

## Step 5: Verify Tables Created

Execute as CANVAS user:

```sql
-- View all tables
SELECT table_name FROM user_tables ORDER BY table_name;

-- View table structure
DESC accounts;
DESC users;
DESC courses;
-- etc.

-- Verify sample data
SELECT * FROM accounts;
SELECT * FROM users;
```

---

## Step 6: Update Application Configuration

Update your environment variables:

```bash
# In PowerShell or .env file:
CANVAS_ORACLE_CONNECTION_STRING=localhost:1521/ORCL
CANVAS_ORACLE_USER=canvas
CANVAS_ORACLE_PASSWORD=canvas_password
```

**Note:** Replace `/ORCL` with your actual Oracle SID. Check in SQL Developer under Connection Properties.

---

## Step 7: Test Connection

Run from your project directory:

```bash
cd "C:\Users\serit\OneDrive - Mississippi Valley State University\Canvas\canvas-event-broker"

# Test Canvas database connection
node -e "require('./src/CanvasDatabase').testConnection().then(result => console.log('✓ Connection successful:', result))"
```

Expected output:
```
✓ Connection successful: true
```

---

## Troubleshooting

### Error: "Cannot create pool to canvas"

**Cause:** Connection string is incorrect or Oracle not running

**Solution:**
1. Check Oracle is running: `Get-Service | grep Oracle`
2. Verify connection string in SQL Developer works
3. Check Oracle SID: `SELECT NAME FROM v$database;`

### Error: "User canvas does not exist"

**Cause:** User wasn't created in Step 3

**Solution:** Re-run CREATE USER statement as SYSDBA

### Error: "Table XXX does not exist"

**Cause:** Tables weren't created for canvas user

**Solution:** Verify you're connected as `canvas` user and re-run table creation script

### Error: "Tablespace canvas_ts does not exist"

**Cause:** Tablespace path is incorrect for your system

**Solution:** Adjust datafile path in CREATE TABLESPACE to match your Oracle installation

---

## Quick Reference

| Item | Value |
|------|-------|
| **User** | canvas |
| **Password** | canvas_password |
| **Connection String** | localhost:1521/ORCL (or your SID) |
| **Tablespace** | canvas_ts |
| **Tables** | 8 (accounts, users, courses, enrollments, course_sections, section_enrollments, enrollment_terms, custom_data, audit_log) |

---

## Next Steps

1. ✅ Create tablespace and user
2. ✅ Create tables and indexes
3. ✅ Test connection
4. ➡️ Use CanvasDatabase module to query/insert data

See `CANVAS_DATABASE_SETUP.md` for API usage examples.

---

**Status:** Ready for Canvas LMS integration  
**Institution:** Mississippi Valley State University  
**Version:** 3.0.0
