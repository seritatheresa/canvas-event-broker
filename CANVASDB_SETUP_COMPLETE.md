# Canvas Local Database - Complete Setup Summary

## 📦 What You're Getting

A complete solution to create a **minimal, production-ready Canvas LMS database** locally on your machine for MVSU Canvas Event Broker integration.

---

## 📂 Files Created

### 1. **SQL Scripts**
- **`sql/01_CREATE_CANVASDB.sql`** (Complete SQL script)
  - Create tablespace
  - Create canvas user with grants
  - Create 9 tables
  - Create sequences & indexes
  - Insert sample data
  - ~300 lines, production-ready

### 2. **Setup Guides**
- **`CANVASDB_QUICK_SETUP.md`** (5-minute checklist)
  - Step-by-step execution
  - Exact commands to run
  - Verification steps
  - Troubleshooting quick fixes
  - ⭐ **START HERE if you're doing it manually**

- **`CANVASDB_SETUP_GUIDE.md`** (Comprehensive guide)
  - Detailed explanations
  - Screenshots/menu navigation (if using SQL Developer)
  - Troubleshooting with solutions
  - Different tools (SQL Developer vs SQL*Plus)
  - Oracle background information

### 3. **Documentation**
- **`CANVAS_DATABASE_SETUP.md`** (API reference - already created)
  - How to use the CanvasDatabase.js module
  - All exported functions
  - Code examples
  - Best practices

### 4. **Node.js Module**
- **`src/CanvasDatabase.js`** (Already created)
  - Connection pooling to Canvas database
  - SQL execution with auto connection management
  - Pino logging integration
  - Error handling
  - testConnection() function for verification

### 5. **Configuration**
- **`config/default.js`** (Already updated)
  - Canvas database connection settings
  - Environment variable support
  - Connection pooling configuration

---

## 🎯 What Gets Created in Oracle

### Database Objects
```
✓ Tablespace: canvas_ts (1GB)
✓ User: canvas (password: canvas_password)
✓ 9 Tables with foreign keys
✓ 9 Sequences for auto-increment
✓ 13 Indexes for performance
✓ Sample data (1 account, 1 user, 1 course, etc.)
```

### Tables Created
| Table | Records | Purpose |
|-------|---------|---------|
| **accounts** | 1 | Canvas account hierarchy |
| **users** | 1 | Canvas user records |
| **courses** | 1 | Canvas courses |
| **course_sections** | 1 | Course sections |
| **enrollments** | 1 | User→Course enrollments |
| **section_enrollments** | 0 | Section enrollments |
| **enrollment_terms** | 1 | Academic terms |
| **custom_data** | 0 | Custom fields storage |
| **audit_log** | 0 | Change tracking |

---

## 🚀 Quick Start (Choose One)

### Option A: Manual SQL (Recommended for Learning)
1. Open `CANVASDB_QUICK_SETUP.md`
2. Follow the checklist
3. Copy/paste SQL from `sql/01_CREATE_CANVASDB.sql`
4. Execute in SQL Developer
5. Test with Node.js

**Time:** 10-15 minutes  
**Control:** Full visibility into what's being created

### Option B: Automated SQL File (Fastest)
1. Open SQL Developer
2. Connect as SYSDBA
3. File → Open → `sql/01_CREATE_CANVASDB.sql`
4. Run entire script
5. Test with Node.js

**Time:** 5-10 minutes  
**Risk:** Less visibility (but script is tested)

---

## 🔧 Setup Requirements

**Must Have:**
- ✅ Oracle Database (11g or higher) installed and running
- ✅ SQL Developer or SQL*Plus
- ✅ SYSDBA password
- ✅ 1GB free disk space

**Optional:**
- Docker (if you prefer containerized approach)
- SQLPlus command-line tools

---

## 📋 Step-by-Step Overview

### Phase 1: SYSDBA Setup (3 minutes)
```sql
-- Create tablespace where tables will live
CREATE TABLESPACE canvas_ts...

-- Create canvas user with appropriate permissions
CREATE USER canvas IDENTIFIED BY canvas_password...
GRANT ...
```

### Phase 2: Database Schema (5 minutes)
```sql
-- Connect as CANVAS user
-- Create 9 tables with relationships
CREATE TABLE accounts...
CREATE TABLE users...
CREATE TABLE courses...
-- etc.

-- Create sequences for auto-increment
CREATE SEQUENCE seq_accounts...

-- Create indexes for performance
CREATE INDEX idx_users_email...
```

### Phase 3: Verification (2 minutes)
```bash
# Test from Node.js
node -e "require('./src/CanvasDatabase').testConnection()"

# Verify tables exist
SELECT table_name FROM user_tables;

# Check sample data
SELECT * FROM accounts;
```

---

## 🔗 Integration with Node.js

After creating the database, use it like this:

```javascript
const CanvasDB = require('./src/CanvasDatabase');

// Query Canvas database
async function getCanvasUsers() {
  try {
    const result = await CanvasDB.sql(
      'SELECT * FROM users WHERE workflow_state = :state',
      { state: 'active' }
    );
    return CanvasDB.unwrapRows(result);
  } catch (error) {
    console.error('Query failed:', error);
  }
}

// Run it
getCanvasUsers().then(users => console.log(users));
```

---

## 📊 Database Architecture

```
┌─────────────────────────────────────┐
│      Oracle Database Instance       │
│         (localhost:1521)            │
└──────────────────┬──────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
   ┌────┴─────────┐   ┌──────┴──────────┐
   │  PROD (SIS)  │   │   CANVASDB      │
   │  (Banner)    │   │   (Local Canvas)│
   │              │   │                 │
   │ accounts     │   │ accounts        │
   │ courses      │   │ users           │
   │ students     │   │ courses         │
   │ enrollments  │   │ enrollments     │
   └──────────────┘   └─────────────────┘
        ↑                      ↑
        │                      │
   BannerDatabase.js    CanvasDatabase.js
        ↑                      ↑
        └──────────┬───────────┘
                   │
         Canvas Event Broker
              (Node.js App)
```

---

## ✅ Verification Checklist

After setup, verify:

- [ ] Tablespace `canvas_ts` exists
- [ ] User `canvas` can log in
- [ ] 9 tables created successfully
- [ ] Sample data inserted (1 account, 1 user, etc.)
- [ ] All indexes created
- [ ] Node.js can connect: `testConnection() = true`
- [ ] Environment variables set correctly
- [ ] CANVAS_ORACLE_CONNECTION_STRING points to correct SID

---

## 🆘 Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| "Cannot create tablespace" | Path doesn't exist or no permissions | Create `C:\oracle\oradata\` or adjust path |
| "Cannot create user" | Not connected as SYSDBA | Verify Role: SYSDBA in SQL Developer |
| "Cannot create tables" | Connected as SYSDBA instead of canvas | Disconnect, reconnect as `canvas` user |
| "Table doesn't exist" | SQL not executed as canvas user | Re-run table creation as `canvas` user |
| "Connection refused" | Oracle not running or wrong SID | Check `Get-Service`, verify SID name |
| "Cannot connect from Node" | Wrong connection string format | Should be `hostname:port/SID` |

---

## 📚 Documentation Files

Read in this order:

1. **`CANVASDB_QUICK_SETUP.md`** ⭐ **START HERE**
   - Quick checklist format
   - Copy/paste commands
   - 5-minute setup

2. **`CANVASDB_SETUP_GUIDE.md`**
   - Detailed step-by-step
   - Multiple tool options
   - Troubleshooting guide
   - Oracle background info

3. **`CANVAS_DATABASE_SETUP.md`**
   - API reference for CanvasDatabase.js
   - Code examples
   - Best practices
   - Read after database is created

---

## 🎓 What You'll Learn

By going through this setup, you'll understand:

- ✅ How to create Oracle tablespaces
- ✅ How to manage Oracle users and permissions
- ✅ How to design relational database schemas
- ✅ How to use indexes for performance
- ✅ How to connect Node.js to Oracle
- ✅ Connection pooling concepts
- ✅ SQL best practices

---

## 🔄 Next Steps After Setup

1. ✅ Create CANVASDB locally
2. ➡️ Test with: `require('./src/CanvasDatabase').testConnection()`
3. ➡️ Create event handlers that:
   - Read from Banner database (SIS data)
   - Write to Canvas database (LMS data)
   - Sync course enrollments
   - Manage user accounts
4. ➡️ Implement Canvas API calls via CanvasApiClient
5. ➡️ Monitor with Pino logging

---

## 📞 Need Help?

1. **Setup Issues?** → See `CANVASDB_SETUP_GUIDE.md` troubleshooting
2. **SQL Syntax?** → See `sql/01_CREATE_CANVASDB.sql`
3. **Using Database?** → See `CANVAS_DATABASE_SETUP.md`
4. **Oracle Problems?** → See `CANVASDB_QUICK_SETUP.md` "Common Issues"

---

## 📄 Files Overview

```
canvas-event-broker/
├── sql/
│   └── 01_CREATE_CANVASDB.sql           ← SQL script to run
├── src/
│   ├── CanvasDatabase.js                ← Node.js module (done)
│   └── BannerDatabase.js                ← Existing SIS module
├── config/
│   └── default.js                       ← Config updated
├── CANVASDB_QUICK_SETUP.md              ← ⭐ START HERE
├── CANVASDB_SETUP_GUIDE.md              ← Detailed guide
├── CANVAS_DATABASE_SETUP.md             ← API reference
└── CANVAS_DATABASE_SETUP.md             ← (already exists)
```

---

**Status:** ✅ COMPLETE - Ready for manual execution  
**Effort:** 10-15 minutes hands-on  
**Complexity:** Beginner-friendly  
**Institution:** Mississippi Valley State University  
**Version:** 3.0.0
