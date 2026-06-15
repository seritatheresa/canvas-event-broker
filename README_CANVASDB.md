# 🎯 ACTION PLAN: Create Your Canvas Local Database

## Summary

You now have a **complete, production-ready package** to create a Canvas LMS database locally. All documentation, SQL scripts, and Node.js integration code are ready.

---

## 📖 What to Read First

### ⭐ START HERE: `CANVASDB_QUICK_SETUP.md`
- **Format:** 5-minute checklist
- **Content:** Exact commands to run, step-by-step
- **Best for:** Getting it done quickly
- **Time:** Read in 5 minutes, execute in 10-15 minutes

---

## 🛠️ The Files You'll Use

### 1. SQL Script
**File:** `sql/01_CREATE_CANVASDB.sql`
- Copy and paste into SQL Developer or SQL*Plus
- Runs in parts (SYSDBA first, then canvas user)
- Creates everything automatically
- ~300 lines of Oracle SQL

### 2. Setup Guides
**Read in order:**
1. `CANVASDB_QUICK_SETUP.md` - Quick checklist (5 min)
2. `CANVASDB_SETUP_GUIDE.md` - Detailed guide (troubleshooting)
3. `CANVASDB_SETUP_COMPLETE.md` - Overview & architecture

### 3. Node.js Files
Already done for you:
- `src/CanvasDatabase.js` - Database module
- `config/default.js` - Configuration
- `CANVAS_DATABASE_SETUP.md` - API reference

---

## 🚀 Quick Execution Path

### Step 1: Prepare (2 minutes)
- [ ] Open `CANVASDB_QUICK_SETUP.md` in this repo
- [ ] Open SQL Developer or SQL*Plus
- [ ] Have your Oracle password ready

### Step 2: Execute as SYSDBA (3 minutes)
- [ ] Connect as SYSDBA
- [ ] Copy lines 1-40 from `sql/01_CREATE_CANVASDB.sql`
- [ ] Execute the SQL

### Step 3: Execute as CANVAS (5 minutes)
- [ ] Disconnect from SYSDBA
- [ ] Create new connection: canvas/canvas_password
- [ ] Copy lines 45-250 from `sql/01_CREATE_CANVASDB.sql`
- [ ] Execute the SQL

### Step 4: Verify (2 minutes)
- [ ] Run verification SQL in Step 5 of CANVASDB_QUICK_SETUP.md
- [ ] Should see 9 tables listed

### Step 5: Test from Node.js (1 minute)
```bash
cd "C:\Users\serit\OneDrive - Mississippi Valley State University\Canvas\canvas-event-broker"
node -e "require('./src/CanvasDatabase').testConnection().then(r => console.log('✓ Connected:', r))"
```

**Expected output:** `✓ Connected: true`

---

## 📋 Checklist

Before you start:
- [ ] Oracle Database running
- [ ] SQL Developer or SQL*Plus available
- [ ] SYSDBA password known
- [ ] ~1GB free disk space
- [ ] Know your Oracle SID (ORCL, XE, etc.)

During setup:
- [ ] Create tablespace (SYSDBA)
- [ ] Create canvas user (SYSDBA)
- [ ] Create 9 tables (canvas user)
- [ ] Create sequences (canvas user)
- [ ] Create indexes (canvas user)
- [ ] Insert sample data (canvas user)

After setup:
- [ ] Verify tables exist
- [ ] Verify sample data present
- [ ] Test Node.js connection
- [ ] Set environment variables

---

## 🔧 Configuration Variables

After creating the database, you need to set:

```bash
CANVAS_ORACLE_CONNECTION_STRING=localhost:1521/ORCL
CANVAS_ORACLE_USER=canvas
CANVAS_ORACLE_PASSWORD=canvas_password
```

Replace `ORCL` with your actual Oracle SID.

---

## 📊 What Gets Created

### Tablespace
- **Name:** canvas_ts
- **Size:** 1GB (auto-extending)
- **Location:** Your Oracle data directory

### User
- **Username:** canvas
- **Password:** canvas_password (change in production!)
- **Permissions:** CREATE TABLE, SEQUENCE, INDEX, full TABLESPACE quota

### Tables (9 total)
```
accounts              ← Account hierarchy
users                 ← User records
courses               ← Course records
course_sections       ← Sections within courses
enrollments           ← Course enrollments
section_enrollments   ← Section-level enrollments
enrollment_terms      ← Academic terms
custom_data           ← Custom fields/attributes
audit_log             ← Change tracking
```

### Supporting Objects
- **Sequences:** 9 (one per table for auto-increment)
- **Indexes:** 13 (for common queries)
- **Sample Data:** 1 account, 1 user, 1 course, 1 term

---

## ⏱️ Time Estimate

| Phase | Time | Notes |
|-------|------|-------|
| Read setup guide | 5 min | CANVASDB_QUICK_SETUP.md |
| Connect to Oracle | 2 min | SQL Developer or SQL*Plus |
| Create tablespace | 1 min | Run as SYSDBA |
| Create user | 1 min | Run as SYSDBA |
| Create tables | 5 min | Run as canvas user |
| Verify tables | 2 min | Query user_tables |
| Test from Node.js | 1 min | Run test command |
| **TOTAL** | **~17 min** | From start to done |

---

## 🆘 If Something Goes Wrong

1. **Check the error message** - Oracle errors are usually clear
2. **Review CANVASDB_SETUP_GUIDE.md** - Troubleshooting section
3. **Verify prerequisites** - Oracle running, correct SID, SYSDBA access
4. **Try the manual approach** - Copy/paste individual SQL statements

---

## 🎓 After Setup

Once the database exists, you can:

1. ✅ Query Canvas data from Node.js
2. ✅ Insert records via CanvasDatabase.js
3. ✅ Sync data between Banner and Canvas
4. ✅ Track changes in audit_log
5. ✅ Store custom Canvas LMS attributes

Example:
```javascript
const CanvasDB = require('./src/CanvasDatabase');

// Query
const result = await CanvasDB.sql('SELECT * FROM users WHERE username = :username', 
  { username: 'testuser' }
);
const user = CanvasDB.unwrapObject(result);
console.log(user);

// Insert
await CanvasDB.sql(
  'INSERT INTO audit_log (event_type, details) VALUES (:event, :details)',
  { event: 'user_sync', details: 'Synced 50 users' }
);
```

---

## 📚 Documentation Files

| File | Purpose | Read When |
|------|---------|-----------|
| CANVASDB_QUICK_SETUP.md | Quick checklist | Before setup |
| CANVASDB_SETUP_GUIDE.md | Detailed guide | During setup |
| CANVASDB_SETUP_COMPLETE.md | Overview | After reading quick guide |
| CANVAS_DATABASE_SETUP.md | API reference | After database created |
| sql/01_CREATE_CANVASDB.sql | SQL script | During setup |

---

## ✅ Success Criteria

You've succeeded when:

1. ✅ You can connect to `canvas` user in SQL Developer
2. ✅ Running `SELECT table_name FROM user_tables` shows 9 tables
3. ✅ `SELECT * FROM accounts` returns 1 row
4. ✅ Running test command returns `true`
5. ✅ Environment variables are set
6. ✅ You can query from Node.js without errors

---

## 🚀 You're Ready!

Everything is in place. Now it's just:

1. 📖 Read: `CANVASDB_QUICK_SETUP.md` (5 minutes)
2. 💻 Execute: SQL from `sql/01_CREATE_CANVASDB.sql` (10 minutes)
3. ✅ Verify: Tables exist and connect from Node (2 minutes)
4. 🎉 Done!

---

**Next Action:** Open `CANVASDB_QUICK_SETUP.md` and start with Section 1!

---

**Institution:** Mississippi Valley State University  
**Project:** Canvas Event Broker v3.0.0  
**Status:** ✅ Ready for Execution
