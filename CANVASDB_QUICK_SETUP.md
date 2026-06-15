# Quick Setup Checklist for CANVASDB

## 📋 Pre-Setup Verification

- [ ] Oracle Database is installed and running
- [ ] SQL Developer or SQL*Plus is available
- [ ] You have SYSDBA access
- [ ] ~1GB free disk space available
- [ ] Know your Oracle data directory path (e.g., `C:\oracle\oradata\`)
- [ ] Know your Oracle SID (e.g., `ORCL`, `XE`)

---

## 🚀 Setup Execution (5-10 minutes)

### Phase 1: Connect as SYSDBA (2 min)

**SQL Developer:**
1. New Connection → SYSDBA Connection
2. Username: `SYS`
3. Password: `[your Oracle password]`
4. Role: `SYSDBA`
5. Test & Connect

**OR SQL*Plus:**
```bash
sqlplus sys/[password] as sysdba
```

### Phase 2: Create Tablespace (2 min)

Execute as SYSDBA:
```sql
CREATE TABLESPACE canvas_ts
  DATAFILE 'C:\oracle\oradata\canvas_ts.dbf'
  SIZE 1G
  AUTOEXTEND ON
  NEXT 100M
  MAXSIZE UNLIMITED;
```

✅ Expect: "Tablespace created."

### Phase 3: Create Canvas User (1 min)

Execute as SYSDBA:
```sql
CREATE USER canvas IDENTIFIED BY canvas_password
  DEFAULT TABLESPACE canvas_ts
  QUOTA UNLIMITED ON canvas_ts;

GRANT CONNECT TO canvas;
GRANT RESOURCE TO canvas;
GRANT CREATE TABLE TO canvas;
GRANT CREATE SEQUENCE TO canvas;
GRANT CREATE INDEX TO canvas;
GRANT UNLIMITED TABLESPACE TO canvas;
```

✅ Expect: "User created." + multiple "Grant succeeded."

### Phase 4: Create Tables (3-5 min)

1. Disconnect from SYSDBA
2. New Connection → Canvas Connection
3. Username: `canvas`
4. Password: `canvas_password`
5. Test & Connect
6. Copy ALL SQL from `sql/01_CREATE_CANVASDB.sql` (the TABLE CREATION section)
7. Paste into SQL Developer
8. Execute

✅ Expect: Multiple "Table created." messages

### Phase 5: Verify (1 min)

Execute as canvas user:
```sql
SELECT table_name FROM user_tables ORDER BY table_name;
```

✅ Expect: 9 tables listed:
- accounts
- audit_log
- course_sections
- courses
- custom_data
- enrollment_terms
- enrollments
- section_enrollments
- users

---

## 🔧 Configuration

### Update Environment Variables

**Method 1: Set in PowerShell**
```powershell
$env:CANVAS_ORACLE_CONNECTION_STRING = "localhost:1521/ORCL"
$env:CANVAS_ORACLE_USER = "canvas"
$env:CANVAS_ORACLE_PASSWORD = "canvas_password"
```

**Method 2: Create .env file in project root**
```
CANVAS_ORACLE_CONNECTION_STRING=localhost:1521/ORCL
CANVAS_ORACLE_USER=canvas
CANVAS_ORACLE_PASSWORD=canvas_password
```

**Method 3: Add to config/default.js** (already done)

---

## ✅ Test Connection

Run in PowerShell from project directory:

```bash
cd "C:\Users\serit\OneDrive - Mississippi Valley State University\Canvas\canvas-event-broker"

node -e "require('./src/CanvasDatabase').testConnection().then(r => console.log('Connected:', r))"
```

✅ Expect: `Connected: true`

---

## 📊 Verify Sample Data

Execute as canvas user in SQL Developer:

```sql
SELECT * FROM accounts;
SELECT * FROM users;
SELECT * FROM courses;
SELECT * FROM enrollments;
SELECT * FROM enrollment_terms;
```

✅ Expect: 1 row from each table (sample data inserted)

---

## 🐛 Troubleshooting Quick Fixes

### "Cannot create tablespace"
- Check datafile path exists: `C:\oracle\oradata\`
- Have write permissions to that directory

### "Cannot create user"
- Make sure you're connected as SYSDBA
- Check no space at end of password

### "Cannot create tables"
- Verify you're connected as `canvas` user (not SYSDBA)
- Check canvas user was created successfully

### "Connection test failed"
- Verify connection string: `localhost:1521/ORCL`
- Replace `ORCL` with your actual Oracle SID
- Check environment variables are set correctly

---

## 📝 SQL Files Reference

### File: `sql/01_CREATE_CANVASDB.sql`

**Contains:**
- ✅ SYSDBA: Tablespace creation
- ✅ SYSDBA: User creation & grants
- ✅ CANVAS USER: Table definitions (9 tables)
- ✅ CANVAS USER: Sequences (9 sequences)
- ✅ CANVAS USER: Indexes (13 indexes)
- ✅ CANVAS USER: Sample data insertion

**Usage:**
1. Copy SYSDBA section → Execute as SYSDBA
2. Copy CANVAS USER section → Execute as canvas user

---

## 🎯 What Gets Created

### Tables (9)
| Table | Purpose |
|-------|---------|
| **accounts** | Canvas account hierarchy |
| **users** | Canvas users |
| **courses** | Canvas courses |
| **course_sections** | Course sections |
| **enrollments** | Course enrollments (user→course) |
| **section_enrollments** | Section enrollments |
| **enrollment_terms** | Academic terms |
| **custom_data** | Custom fields for objects |
| **audit_log** | Change tracking |

### Sequences (9)
Auto-increment for each table

### Indexes (13)
Performance optimization for common queries

---

## 🔗 Next Steps

After setup:

1. ✅ CANVASDB created locally
2. ➡️ Use `CanvasDatabase.js` to query it
3. ➡️ Create event handlers to sync Banner → Canvas
4. ➡️ Implement custom Canvas tables

See:
- `CANVAS_DATABASE_SETUP.md` - API usage
- `CANVAS_DATABASE_SETUP.md` - Query examples
- `src/CanvasDatabase.js` - Module code

---

## 📞 Support

**If you get stuck:**
1. Check Oracle is running: `Get-Service | grep Oracle`
2. Verify SQL Developer can connect
3. Review error message in Oracle (usually very clear)
4. Check `CANVASDB_SETUP_GUIDE.md` troubleshooting section

---

**Status:** Ready to Start  
**Estimated Time:** 10-15 minutes  
**Difficulty:** Beginner-Friendly
