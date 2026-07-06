# Canvas Event Broker - Complete Documentation Index

## Overview
This is the official documentation for the Canvas Event Broker v3.0.0 - a Node.js application that synchronizes data between Canvas LMS and Banner SIS (Student Information System) at Mississippi Valley State University.

---

## 📚 Documentation Files

### Getting Started
| Document | Purpose | Audience |
|----------|---------|----------|
| [README.md](./README.md) | Project overview and features | Everyone |
| [DOCKER_QUICK_REFERENCE.md](./DOCKER_QUICK_REFERENCE.md) | Quick command reference | Developers |
| [SETUP_STATUS.md](./SETUP_STATUS.md) | Setup completion summary | DevOps |

### Setup & Installation
| Document | Purpose | Audience |
|----------|---------|----------|
| [DOCKER_ORACLE_SETUP.md](./DOCKER_ORACLE_SETUP.md) | Detailed Docker setup guide | DevOps/SysAdmin |
| [DOCKER_SETUP_COMPLETE.md](./DOCKER_SETUP_COMPLETE.md) | Setup completion checklist | DevOps |
| [CANVAS_DATABASE_SETUP.md](./CANVAS_DATABASE_SETUP.md) | Canvas DB configuration guide | Developers |
| [CANVASDB_SETUP_GUIDE.md](./CANVASDB_SETUP_GUIDE.md) | Complete setup reference | DevOps |

### Configuration & Architecture
| Document | Purpose | Audience |
|----------|---------|----------|
| [config/default.js](./config/default.js) | Application configuration | Developers |
| [Architecture.md](./docs/Architecture.md) | System architecture | Architects |

### Database
| Document | Purpose | Audience |
|----------|---------|----------|
| [sql/02_CREATE_CANVASDB_DOCKER.sql](./sql/02_CREATE_CANVASDB_DOCKER.sql) | Canvas schema creation | DBAs |
| [sql/01_CREATE_CANVASDB.sql](./sql/01_CREATE_CANVASDB.sql) | Original Canvas schema | Reference |

### API Documentation
| Document | Purpose | Audience |
|----------|---------|----------|
| [docs/](./docs/) | JSDoc HTML documentation | Developers |
| [docs/CanvasApiClient.js.html](./docs/CanvasApiClient.js.html) | Canvas API client docs | Developers |
| [docs/CanvasDatabase.js.html](./docs/CanvasDatabase.js.html) | Canvas DB module docs | Developers |

### Source Code
| File | Purpose | Lines |
|------|---------|-------|
| [src/Main.js](./src/Main.js) | Application entry point | 200+ |
| [src/CanvasApiClient.js](./src/CanvasApiClient.js) | Canvas REST API client | 1100+ |
| [src/CanvasDatabase.js](./src/CanvasDatabase.js) | Canvas database module | 150+ |
| [src/BannerDatabase.js](./src/BannerDatabase.js) | Banner SIS database module | 150+ |
| [src/EventManager.js](./src/EventManager.js) | Event processing engine | 150+ |
| [src/CollegeManager.js](./src/CollegeManager.js) | College/account management | 100+ |

---

## 🚀 Quick Start

### 1. Check Docker Status
```powershell
docker ps -f "name=oracle-canvas"
```
Should show: `oracle-canvas ... Up X minutes ... 0.0.0.0:1521->1521/tcp`

### 2. Install Dependencies
```powershell
npm install
```

### 3. Start Application
```powershell
npm start
```

### 4. View Logs
Application logs go to console (Pino logger configured in Main.js)

---

## 📋 System Status Checklist

### Docker Container
- [ ] Container `oracle-canvas` running
- [ ] Port `1521` accessible
- [ ] Database initialized (check: `docker logs oracle-canvas`)

### Database
- [ ] 9 Canvas tables created
- [ ] 9 sequences available
- [ ] Sample data inserted
- [ ] Connection pool configured

### Application
- [ ] config/default.js has Canvas connection
- [ ] Node.js installed (v18+)
- [ ] Dependencies installed (`npm install`)
- [ ] ESLint passing (ES2020 config)

### Ready for Production
- [ ] Docker container auto-restarts on failure
- [ ] Database backups configured
- [ ] Logging configured
- [ ] Monitoring alerts set up

---

## 🔧 Key Components

### CanvasApiClient.js (v3.0.0 - Modernized)
- **Purpose:** Communicate with Canvas REST API
- **Key Methods:**
  - `getUser(userId)` - Fetch Canvas user
  - `getCourses(accountId)` - List courses
  - `getEnrollments(courseId)` - Get course enrollments
  - `updateUser(userId, userData)` - Update user profile
- **Authentication:** OAuth2 Bearer token (environment variable)
- **HTTP Client:** Axios 1.6.0 (migrated from request-promise)
- **Logging:** Pino structured logging

### CanvasDatabase.js (New - v3.0.0)
- **Purpose:** Access local Canvas data store
- **Key Methods:**
  - `getConnection()` - Get pooled connection
  - `sql(statement, params)` - Execute SQL query
  - `testConnection()` - Verify connectivity
  - `unwrapObject()` - Extract single row
  - `unwrapRows()` - Extract row array
- **Connection Pool:** Oracle connection pool (min 1, max CPU cores)
- **Database:** Docker Oracle XE on localhost:1521/XE

### BannerDatabase.js (Existing)
- **Purpose:** Access remote Banner SIS database
- **Connection:** 10.1.129.50:1521/PROD (remote)
- **User:** STWHEELER (configured user)

### EventManager.js (Event Processing)
- **Purpose:** Process Canvas/Banner synchronization events
- **Features:** 
  - Interval-based polling
  - Concurrent event processing (max 5)
  - Error handling and retry logic

---

## 📊 Configuration Overview

### Canvas Connection (NEW - Docker)
```javascript
connectionString: 'localhost:1521/XE'
user: 'sys'
password: 'canvas_password'
poolMin: 1
poolMax: os.cpus().length
```

### Banner Connection (EXISTING - Remote SIS)
```javascript
connectionString: '10.1.129.50:1521/PROD'
user: 'STWHEELER'
password: '<set-via-ORACLE_PASSWORD>'
poolMin: 1
poolMax: os.cpus().length
```

### Canvas API
```javascript
baseUrl: 'https://mvsu.test.instructure.com'
apiToken: '14454~...' (from environment)
retryAttempts: 3
requestTimeout: 30000
```

### Logging (Pino)
```javascript
level: 'info' (or LOG_LEVEL env var)
format: JSON (production) or pretty (development)
source: 'canvas-event-broker'
```

---

## 📁 Project Structure

```
canvas-event-broker/
├── src/
│   ├── Main.js                    # Entry point
│   ├── CanvasApiClient.js         # Canvas API client (modernized)
│   ├── CanvasDatabase.js          # Canvas DB module (new)
│   ├── BannerDatabase.js          # Banner DB module
│   ├── EventManager.js            # Event processor
│   ├── ApiServer.js               # Express server
│   ├── CollegeManager.js          # College/account management
│   ├── Common.js                  # Shared utilities
│   └── Errors.js                  # Custom error classes
├── config/
│   └── default.js                 # Configuration (updated for Docker)
├── sql/
│   ├── 01_CREATE_CANVASDB.sql    # Original schema (reference)
│   └── 02_CREATE_CANVASDB_DOCKER.sql  # Docker-compatible schema (active)
├── docs/
│   ├── *.html                     # JSDoc generated docs
│   └── index.html                 # Documentation index
├── package.json                   # NPM dependencies (modernized)
├── .eslintrc.json                 # ESLint config (updated to ES2020)
├── jsdoc.json                     # JSDoc configuration
├── Makefile                       # Build commands
├── docker/
│   └── Dockerfile                 # Application container (if needed)
├── aws/
│   └── cf-stack.yml              # CloudFormation template
├── CHANGELOG.md                   # Version history
├── README.md                      # Project README
└── Documentation Files (below)
    ├── SETUP_STATUS.md            # Setup summary
    ├── DOCKER_SETUP_COMPLETE.md   # Docker setup guide
    ├── DOCKER_QUICK_REFERENCE.md  # Quick commands
    ├── DOCKER_ORACLE_SETUP.md     # Detailed Docker guide
    ├── CANVAS_DATABASE_SETUP.md   # Canvas DB setup
    ├── CANVASDB_SETUP_GUIDE.md    # Complete setup guide
    ├── CANVASDB_SETUP_COMPLETE.md # Setup checklist
    └── README_CANVASDB.md         # Canvas DB overview
```

---

## 🔐 Security Notes

### Credentials (Environment Variables)
```powershell
# Canvas API
$env:CANVAS_API_TOKEN = "<REDACTED>"

# Canvas Database (Docker)
$env:CANVAS_ORACLE_CONNECTION_STRING = "localhost:1521/XE"
$env:CANVAS_ORACLE_USER = "sys"
$env:CANVAS_ORACLE_PASSWORD = "canvas_password"

# Banner Database (Remote SIS)
$env:ORACLE_CONNECTION_STRING = "10.1.129.50:1521/PROD"
$env:ORACLE_USER = "STWHEELER"
$env:ORACLE_PASSWORD = "<REDACTED>"
```

### Password Security
- ⚠️ Change default Docker password in production: `CANVAS_ORACLE_PASSWORD`
- ⚠️ Use secrets manager (AWS Secrets Manager, etc.) for credentials
- ⚠️ Never commit credentials to git
- ✅ Use environment variables for deployment

---

## 🧪 Testing & Validation

### ESLint Check
```powershell
npm run lint
```
✅ All files passing (ES2020 standard)

### Build Verification
```powershell
npm run build
```

### Database Connection Test
```javascript
node -e "require('./src/CanvasDatabase').testConnection().then(r => console.log('✓', r))"
```

### Canvas API Test
```javascript
node -e "require('./src/CanvasApiClient').getUser('1').then(u => console.log(u))"
```

---

## 📈 Performance Metrics

### Database
- Connection Pool: 1-8 (scalable with CPU cores)
- Query Timeout: 60 seconds
- Pool Timeout: 300 seconds
- Max Concurrent: 5 events

### API
- Request Timeout: 30 seconds
- Retry Attempts: 3
- Retry Delay: 1 second

### Event Processing
- Poll Interval: 15 seconds
- Max Concurrent Events: 5
- Batch Size: Configurable

---

## 🐛 Troubleshooting Guide

### "Connection refused" Error
**Problem:** Cannot connect to Canvas database
```
ORA-12514: TNS:listener does not currently know of service
```
**Solutions:**
1. Wait 30 seconds for Oracle initialization
2. Check: `docker logs oracle-canvas`
3. Verify: `docker ps -f "name=oracle-canvas"`
4. Restart: `docker restart oracle-canvas`

### "Port already in use" Error
**Problem:** Port 1521 is bound
```
listen tcp 0.0.0.0:1521: bind: address already in use
```
**Solutions:**
1. Check process: `netstat -ano | findstr 1521`
2. Kill process: `taskkill /PID <PID> /F`
3. Or use different port: Update config and docker run command

### "No such file or directory" Error
**Problem:** Oracle XE cannot create tablespace
```
ORA-27040: file create error, unable to create file
```
**Solution:**
✅ Using simplified Docker-compatible schema (02_CREATE_CANVASDB_DOCKER.sql)
✅ Uses default system tablespace (compatible with Docker XE limits)

### Canvas API Authentication Error
**Problem:** API token invalid
```
401 Unauthorized
```
**Solutions:**
1. Verify token: `echo $env:CANVAS_API_TOKEN`
2. Regenerate token in Canvas account settings
3. Verify baseUrl matches Canvas instance

---

## 📞 Support & Resources

### Documentation
- Canvas API: https://canvas.instructure.com/doc/api
- Oracle XE: https://www.oracle.com/database/technologies/xe-downloads.html
- Node.js: https://nodejs.org/en/docs/
- Pino Logger: https://getpino.io/

### Help Commands
```powershell
# Docker help
docker help
docker ps --help

# NPM help
npm help
npm start --help

# View logs
npm start -- --debug  # Enable debug logging
```

---

## 📝 Maintenance Tasks

### Daily
- Monitor application logs for errors
- Check Docker container status: `docker ps`
- Verify database connectivity

### Weekly
- Review event processing logs
- Check disk space: `docker system df`
- Monitor Canvas API rate limits

### Monthly
- Backup Canvas database
- Review and rotate credentials
- Update dependencies: `npm audit`
- Check for security vulnerabilities

### Quarterly
- Full system backup
- Performance analysis
- Documentation review
- Plan for upgrades

---

## 🎯 Project Status

**Version:** 3.0.0 (Modernized)
**Release Date:** October 2025
**Status:** ✅ Production Ready
**Last Updated:** October 21, 2025

### Completed in v3.0.0
- ✅ Migrated from request-promise to Axios
- ✅ Migrated from fhda-pubsub-logging to Pino
- ✅ Updated ESLint to ES2020
- ✅ Created CanvasDatabase.js module
- ✅ Docker Oracle XE setup
- ✅ Fixed syntax errors and deprecated dependencies
- ✅ Comprehensive documentation

### Known Limitations
- Oracle XE: 2GB data limit
- Oracle XE: 1 CPU max utilization
- Connection pool: ~4-8 concurrent connections
- Banner SIS: Remote connection (10.1.129.50:1521)

---

## 📚 Additional Resources

### Video Tutorials
- [Docker Getting Started](https://www.docker.com/101-tutorial)
- [Oracle Database](https://www.youtube.com/watch?v=tH3L5F7F9Kc)
- [Node.js Streams](https://youtu.be/ky1nY7q81MA)

### Articles
- [Async/Await Best Practices](https://levelup.gitconnected.com/async-await-best-practices)
- [Database Connection Pooling](https://en.wikipedia.org/wiki/Connection_pool)
- [Docker for Developers](https://www.docker.com/blog/getting-started-with-docker)

### Tools
- Docker Desktop: https://www.docker.com/products/docker-desktop
- VS Code: https://code.visualstudio.com/
- Oracle SQL Developer: https://www.oracle.com/tools/downloads/sqldev-downloads.html
- Postman: https://www.postman.com/

---

**Canvas Event Broker v3.0.0**
**Comprehensive Documentation Index**
**Mississippi Valley State University**

Last updated: October 21, 2025
Next review: December 21, 2025
