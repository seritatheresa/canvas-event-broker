# Running Oracle XE in Docker - Complete Setup Guide

## Overview

Run Oracle Database Express Edition (XE) in a Docker container locally. This is the fastest way to get a Canvas database running.

---

## Prerequisites

1. **Docker Desktop** installed and running
   - Download: https://www.docker.com/products/docker-desktop
   - Or install via: `choco install docker-desktop` (if you have Chocolatey)

2. **~3-4 GB free disk space** for the Docker image

3. **15 minutes** to complete setup

---

## Step 1: Check Docker Installation

Run in PowerShell:

```powershell
docker --version
docker ps
```

**Expected output:**
```
Docker version 24.0.0 (or higher)
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
(empty list if no containers running)
```

If you get "not found" error, Docker isn't installed. Install it first.

---

## Step 2: Pull Oracle XE Image

Run:

```powershell
docker pull gvenzl/oracle-xe:latest
```

**This downloads** (~2GB):
- Oracle Database XE 21c
- Pre-configured with default settings
- Ready to use immediately

**Time:** 3-5 minutes depending on internet speed

---

## Step 3: Create and Run Oracle Container

```powershell
docker run -d `
  -p 1521:1521 `
  --name oracle-canvas `
  -e ORACLE_PWD=canvas_password `
  -e ORACLE_CHARACTERSET=AL32UTF8 `
  gvenzl/oracle-xe:latest
```

**What this does:**
- `-d` - Run in background
- `-p 1521:1521` - Map port 1521 to your machine
- `--name oracle-canvas` - Name the container
- `-e ORACLE_PWD=canvas_password` - Set SYS password
- `-e ORACLE_CHARACTERSET=AL32UTF8` - Unicode support

**Expected output:**
```
<container_id_hash>
```

---

## Step 4: Wait for Container to Start

The first startup takes **2-3 minutes** while Oracle initializes.

Check status:

```powershell
docker logs oracle-canvas
```

**Look for this message:**
```
Database ready to use. Enjoy! =)
```

Or check running containers:

```powershell
docker ps
```

Should show `oracle-canvas` with status `Up X minutes`

---

## Step 5: Update Your Configuration

Update `config/default.js`:

```javascript
canvas: {
  connectionString: process.env.CANVAS_ORACLE_CONNECTION_STRING || 'localhost:1521/XE',
  user: process.env.CANVAS_ORACLE_USER || 'sys',
  password: process.env.CANVAS_ORACLE_PASSWORD || 'canvas_password',
  queueTimeout: 60000 * 10,
  poolAlias: 'canvas',
  poolMin: 1,
  poolMax: os.cpus().length,
  poolTimeout: 300,
  validateConnection: true
}
```

**Key changes:**
- `connectionString`: Changed to `localhost:1521/XE` (XE is the default SID)
- `user`: Use `sys` (built-in admin user)
- `password`: Use `canvas_password` (what we set above)

---

## Step 6: Test Connection from Node.js

```bash
cd "C:\Users\serit\OneDrive - Mississippi Valley State University\Canvas\canvas-event-broker"

node -e "require('./src/CanvasDatabase').testConnection().then(r => console.log('✓ Connected:', r))"
```

**Expected output:**
```
✓ Connected: true
```

If you get an error, wait 30 more seconds (Oracle is still initializing) and try again.

---

## Step 7: Create Tables

Now create the Canvas tables. You have two options:

### Option A: Using Docker Exec (Easiest)

```powershell
# Connect to container and run SQL*Plus
docker exec -it oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba @/home/oracle/sql/01_CREATE_CANVASDB.sql
```

### Option B: Copy SQL into Container and Run

```powershell
# Copy SQL file into container
docker cp sql/01_CREATE_CANVASDB.sql oracle-canvas:/home/oracle/

# Execute it
docker exec -it oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba < /home/oracle/01_CREATE_CANVASDB.sql
```

### Option C: Connect from Your Machine

If you have SQL Developer or SQL*Plus installed elsewhere:
1. Connect to: `localhost:1521/XE`
2. Username: `sys`
3. Password: `canvas_password`
4. Role: `SYSDBA`
5. Copy/paste SQL from `sql/01_CREATE_CANVASDB.sql`

---

## Step 8: Verify Tables Created

```powershell
docker exec oracle-canvas sqlplus -s sys/canvas_password@XE as sysdba << 'EOF'
SELECT table_name FROM user_tables WHERE owner='SYS' ORDER BY table_name;
EXIT;
EOF
```

Should show your 9 tables:
- accounts
- users
- courses
- etc.

---

## Container Management

### Start Container (if stopped)
```powershell
docker start oracle-canvas
```

### Stop Container
```powershell
docker stop oracle-canvas
```

### View Logs
```powershell
docker logs oracle-canvas
```

### Open Interactive Shell
```powershell
docker exec -it oracle-canvas bash
```

### Remove Container (if needed)
```powershell
docker stop oracle-canvas
docker rm oracle-canvas
```

---

## Useful Docker Commands

```powershell
# List all containers
docker ps -a

# View container stats (CPU, memory)
docker stats oracle-canvas

# Connect to container bash
docker exec -it oracle-canvas bash

# View container details
docker inspect oracle-canvas

# Stop all containers
docker stop $(docker ps -q)

# Remove unused images/containers
docker system prune
```

---

## Environment Variables

Set for your Node.js app:

```powershell
$env:CANVAS_ORACLE_CONNECTION_STRING = "localhost:1521/XE"
$env:CANVAS_ORACLE_USER = "sys"
$env:CANVAS_ORACLE_PASSWORD = "canvas_password"
```

Or add to `.env` file in project root:

```
CANVAS_ORACLE_CONNECTION_STRING=localhost:1521/XE
CANVAS_ORACLE_USER=sys
CANVAS_ORACLE_PASSWORD=canvas_password
```

---

## Persistence & Data

**Important:** By default, Docker container data is lost when container stops.

To persist data, add volume when creating container:

```powershell
docker run -d `
  -p 1521:1521 `
  --name oracle-canvas `
  -v oracle-data:/opt/oracle/oradata `
  -e ORACLE_PWD=canvas_password `
  gvenzl/oracle-xe:latest
```

The `-v oracle-data:/opt/oracle/oradata` line creates a persistent volume.

---

## Troubleshooting

### "Docker daemon not running"
- Open Docker Desktop application
- Wait for it to initialize
- Try again

### "Container exits with error"
```powershell
docker logs oracle-canvas
```
Check the error message. Usually needs 2-3 minutes to initialize.

### "Connection refused on port 1521"
- Verify container is running: `docker ps`
- Check Oracle initialized: `docker logs oracle-canvas` (look for "Database ready")
- Wait another 30 seconds

### "Cannot create table - permission denied"
- Verify you're connected as `sys` with role `SYSDBA`
- Check your connection string includes `as sysdba`

### "Out of memory"
Docker needs ~2GB for Oracle. Check Docker Desktop settings:
- Settings → Resources → Memory (increase to 4GB+)

---

## Performance Notes

- **First startup:** 2-3 minutes (Oracle initializing)
- **Subsequent starts:** 30-60 seconds
- **Data operations:** Same performance as native (runs on Linux inside container)
- **Network latency:** Minimal (localhost)

---

## Next Steps

1. ✅ Install Docker Desktop
2. ✅ Pull Oracle XE image
3. ✅ Create and run container
4. ✅ Wait for initialization
5. ✅ Update config/default.js
6. ✅ Test Node.js connection
7. ✅ Create Canvas tables
8. ✅ Verify tables exist
9. ➡️ Start using CanvasDatabase.js

---

## Quick Reference

| Task | Command |
|------|---------|
| **Check Docker** | `docker --version` |
| **Pull Oracle** | `docker pull gvenzl/oracle-xe:latest` |
| **Start Container** | `docker run -d -p 1521:1521 --name oracle-canvas -e ORACLE_PWD=canvas_password gvenzl/oracle-xe:latest` |
| **View Logs** | `docker logs oracle-canvas` |
| **Test Connection** | `node -e "require('./src/CanvasDatabase').testConnection()"` |
| **Stop Container** | `docker stop oracle-canvas` |
| **Remove Container** | `docker rm oracle-canvas` |

---

## Docker Benefits

✅ No Oracle installation needed  
✅ No disk space consumed on host  
✅ Easy to start/stop  
✅ Can run multiple versions  
✅ Easy to reset (delete and recreate)  
✅ Matches production environments  
✅ Works on Windows, Mac, Linux  

---

**Status:** Ready to Setup  
**Estimated Time:** 15 minutes total  
**Complexity:** Beginner-friendly
