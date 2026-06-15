# Quick Reference Card

## Docker Oracle Setup - Canvas Event Broker v3.0.0

### Container Status
```powershell
docker ps -f "name=oracle-canvas"
```
**Expected:** Container should show as "Up X minutes"

### View Logs
```powershell
docker logs oracle-canvas
```

### Connect to Database
```powershell
docker exec -it oracle-canvas sqlplus sys/canvas_password@XE as sysdba
```

### List Canvas Tables
```powershell
docker exec oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba `@<<EOF
SET LINES 200 PAGES 100
SELECT table_name FROM user_tables WHERE table_name IN ('ACCOUNTS','USERS','COURSES','ENROLLMENTS','COURSE_SECTIONS','SECTION_ENROLLMENTS','ENROLLMENT_TERMS','CUSTOM_DATA','AUDIT_LOG');
EOF
```

### View Sample Data
```powershell
docker exec oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba `@<<EOF
SELECT * FROM accounts;
SELECT * FROM users;
SELECT * FROM courses;
EOF
```

### Stop Container
```powershell
docker stop oracle-canvas
```

### Start Container
```powershell
docker start oracle-canvas
```

### Remove Container (Clean Reset)
```powershell
docker stop oracle-canvas
docker rm oracle-canvas
```

### Recreate Container
```powershell
docker run -d -p 1521:1521 --name oracle-canvas `
  -e ORACLE_PASSWORD=canvas_password `
  -e ORACLE_CHARACTERSET=AL32UTF8 `
  gvenzl/oracle-xe:latest
```

---

## Configuration Reference

**File:** `config/default.js`

```javascript
oracle: {
  canvas: {
    connectionString: 'localhost:1521/XE',
    user: 'sys',
    password: 'canvas_password',
    poolAlias: 'canvas',
    poolMin: 1,
    poolMax: os.cpus().length
  }
}
```

---

## Database Details

| Property | Value |
|----------|-------|
| Container | oracle-canvas |
| Host | localhost |
| Port | 1521 |
| SID | XE |
| User | sys |
| Password | canvas_password |
| Connection String | localhost:1521/XE |

---

## Table Summary

| Table | Purpose | Records |
|-------|---------|---------|
| accounts | Account hierarchy | 1 |
| users | User accounts | 1 |
| enrollment_terms | Academic terms | 1 |
| courses | Courses | 1 |
| course_sections | Course divisions | 1 |
| enrollments | Course enrollments | 1 |
| section_enrollments | Section enrollments | 1 |
| custom_data | Key-value store | 0 |
| audit_log | Activity log | 0 |

---

## Common Tasks

### Query Sample Data
```sql
SELECT u.username, c.name as course
FROM users u
JOIN enrollments e ON u.id = e.user_id
JOIN courses c ON e.course_id = c.id;
```

### Add New User
```sql
INSERT INTO users (id, uuid, username, email, first_name, last_name, workflow_state)
VALUES (seq_users.NEXTVAL, sys_guid(), 'newuser', 'newuser@mvsu.edu', 'New', 'User', 'active');
COMMIT;
```

### Check Connection Pool
```sql
SELECT * FROM v$session WHERE username='SYS';
```

---

## Performance Tuning

### Increase Pool Connections
Edit `config/default.js`:
```javascript
poolMax: 8  // Increase from CPU count
```

### Enable Query Cache
```sql
ALTER SESSION SET plsql_optimize_level = 2;
```

### Monitor Tablespace
```sql
SELECT tablespace_name, free_space FROM dba_free_space;
```

---

## Backup & Export

### Export Schema
```powershell
docker exec oracle-canvas expdp sys/canvas_password@XE DIRECTORY=/tmp DUMPFILE=backup.dmp FULL=Y
docker cp oracle-canvas:/tmp/backup.dmp ./
```

### Import Schema
```powershell
docker cp ./backup.dmp oracle-canvas:/tmp/
docker exec oracle-canvas impdp sys/canvas_password@XE DIRECTORY=/tmp DUMPFILE=backup.dmp FULL=Y
```

---

## Troubleshooting

### Connection Refused
```
Solution: Wait 30 seconds for Oracle to initialize
docker logs oracle-canvas
```

### Port in Use
```powershell
netstat -ano | findstr 1521
taskkill /PID <PID> /F
docker start oracle-canvas
```

### Disk Space Issue
```powershell
docker system prune -a
docker volume prune
docker-machine ssh default 'sudo rm -rf /var/lib/docker/aufs/layers/*'
```

### Reset Database
```powershell
docker stop oracle-canvas
docker rm oracle-canvas
# Recreate container as shown above
```

---

## Next Steps

1. Install Node.js: https://nodejs.org
2. Run `npm install` in project directory
3. Run `npm start` to start the application
4. Monitor logs for successful database connection

---

**v3.0.0 | October 2025 | MVSU Canvas Event Broker**
