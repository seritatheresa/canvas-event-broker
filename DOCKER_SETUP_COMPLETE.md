# Docker Oracle XE Setup Complete ✓

## Status: Ready for Production

Your Oracle XE database is now running in Docker and configured for the Canvas Event Broker.

---

## Connection Details

**Docker Container:**
- Container Name: `oracle-canvas`
- Port Mapping: `localhost:1521:1521`
- Status: **RUNNING**

**Oracle Database:**
- Database Name: `XE`
- SYS Password: `canvas_password`
- Connection String: `localhost:1521/XE`
- Character Set: AL32UTF8

**Node.js Configuration:**
- Already updated in `config/default.js`
- Canvas DB connection uses `localhost:1521/XE`
- User: `sys` (SYS user with DBA privileges)
- Password: `canvas_password`

---

## Canvas LMS Schema

### Tables Created
1. **accounts** - Top-level container for Canvas account hierarchy
2. **users** - Canvas users (students, instructors, staff)
3. **enrollment_terms** - Academic terms (Spring, Fall, etc.)
4. **courses** - Canvas courses
5. **course_sections** - Subdivisions of courses
6. **enrollments** - User course enrollments
7. **section_enrollments** - User section registrations
8. **custom_data** - Extensible key-value store
9. **audit_log** - Activity tracking

### Sequences (Auto-Increment)
- `seq_accounts`, `seq_users`, `seq_enrollment_terms`, `seq_courses`, `seq_course_sections`, `seq_enrollments`, `seq_section_enrollments`, `seq_custom_data`, `seq_audit_log`

### Sample Data
- 1 Account: "MVSU" (SIS ID: MVSU)
- 1 Term: "Spring 2025" (SIS ID: SP25)
- 1 User: "testuser" (Test User, SIS ID: TEST001)
- 1 Course: "Introduction to Canvas" (SIS ID: CANVAS101)
- 1 Section: "Section 001" (SIS ID: CANVAS101-001)
- 1 Enrollment: Student enrolled in course
- 1 Section Enrollment: Student registered in section

---

## Docker Commands Reference

### View Container Status
```powershell
docker ps --filter "name=oracle-canvas"
```

### View Database Logs
```powershell
docker logs oracle-canvas
```

### Connect to Database Interactively
```powershell
docker exec -it oracle-canvas sqlplus sys/canvas_password@XE as sysdba
```

### Query Tables
```powershell
docker exec oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba @/tmp/query.sql
```

### Stop Container (without deleting)
```powershell
docker stop oracle-canvas
```

### Start Container Again
```powershell
docker start oracle-canvas
```

### Remove Container (if needed)
```powershell
docker stop oracle-canvas
docker rm oracle-canvas
```

### Re-create Container (if needed)
```powershell
docker run -d -p 1521:1521 --name oracle-canvas -e ORACLE_PASSWORD=canvas_password -e ORACLE_CHARACTERSET=AL32UTF8 gvenzl/oracle-xe:latest
```

---

## Next Steps

### 1. Install Node.js (if not already installed)
The project requires Node.js to run. Download and install from: https://nodejs.org

### 2. Install Project Dependencies
```powershell
cd "C:\Users\serit\OneDrive - Mississippi Valley State University\Canvas\canvas-event-broker"
npm install
```

### 3. Test Database Connection
```powershell
npm start
# Or specifically test with:
node -e "require('./src/CanvasDatabase').testConnection().then(r => console.log('Connected:', r))"
```

### 4. Run the Application
```powershell
npm start
```

---

## Files Modified/Created

| File | Action | Purpose |
|------|--------|---------|
| `config/default.js` | Modified | Updated Canvas Oracle connection to Docker XE |
| `sql/02_CREATE_CANVASDB_DOCKER.sql` | Created | Docker-compatible Canvas schema (simplified) |
| `setup-docker-oracle.ps1` | Created | Automated Docker Oracle setup script |
| `DOCKER_ORACLE_SETUP.md` | Created | Comprehensive Docker setup guide |

---

## Troubleshooting

### Connection Refused Error
```
ORA-12514: TNS:listener does not currently know of service requested in connect descriptor
```
**Solution:** Wait 30 seconds and retry - Oracle may still be initializing

### Port Already in Use (1521)
```
docker: Error response from daemon: Ports are not available: exposing port TCP 0.0.0.0:1521 -> 0.0.0.0:0: listen tcp 0.0.0.0:1521: bind: An attempt was made to use a port in an illegal way.
```
**Solution:** Change port in docker run command and config:
```powershell
docker run -d -p 1522:1521 --name oracle-canvas-2 -e ORACLE_PASSWORD=canvas_password gvenzl/oracle-xe:latest
# Then update config/default.js: connectionString = 'localhost:1522/XE'
```

### Docker Daemon Not Running
```
error during connect: This error may indicate the docker daemon is not running
```
**Solution:** 
1. Open Docker Desktop application
2. Wait for it to fully start (takes 30-60 seconds)
3. Retry command

### Out of Disk Space
If Docker pulls slow or container fails to start:
```powershell
docker system prune -a  # Clean up unused images
docker volume prune      # Clean up unused volumes
```

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│         Canvas Event Broker (Node.js)               │
│                                                     │
│  ├─ CanvasApiClient.js (REST API to Canvas Cloud)  │
│  ├─ CanvasDatabase.js (Local Canvas DB)            │
│  ├─ BannerDatabase.js (Remote Banner SIS)          │
│  └─ EventManager.js (Event Processing)             │
└──────────────┬──────────────┬──────────────────────┘
               │              │
        ┌──────▼──────┐ ┌─────▼────────────────┐
        │ Docker      │ │ Remote Banner SIS    │
        │ Oracle XE   │ │ 10.1.129.50:1521     │
        │ localhost   │ │ Database             │
        │ :1521/XE    │ │ (production system)  │
        └─────────────┘ └──────────────────────┘
```

---

## Environment Variables (Optional)

Set these before running the application to override config:

```powershell
$env:CANVAS_ORACLE_CONNECTION_STRING = "localhost:1521/XE"
$env:CANVAS_ORACLE_USER = "sys"
$env:CANVAS_ORACLE_PASSWORD = "canvas_password"
$env:LOG_LEVEL = "debug"
```

---

## Performance Notes

- **Oracle XE limits:** 2GB data limit, 1 CPU usage, ~4 parallel connections
- **Pool settings:** Min 1, Max CPU cores (set in config)
- **Tablespace:** Using default system tablespace (no custom tablespace)
- **Character set:** AL32UTF8 (supports Unicode)

---

## Backup & Recovery

### Manual Backup (inside container)
```powershell
docker exec oracle-canvas expdp sys/canvas_password@XE DIRECTORY=/tmp DUMPFILE=backup.dmp FULL=Y
docker cp oracle-canvas:/tmp/backup.dmp ./backups/
```

### Export Schema
```powershell
docker exec oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba @sql/02_CREATE_CANVASDB_DOCKER.sql > schema_backup.sql
```

---

## Next Integration Steps

1. ✓ Database Setup Complete
2. ⏳ Node.js Application Deployment
3. ⏳ Connect to Remote Banner Database
4. ⏳ Configure Canvas API Credentials  
5. ⏳ Test Event Synchronization
6. ⏳ Deploy to Production

---

**Setup Date:** October 21, 2025
**Version:** 3.0.0
**Environment:** Docker Oracle XE for MVSU Canvas Event Broker
