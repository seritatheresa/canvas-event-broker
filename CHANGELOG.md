# Changelog

## 3.0.0 - October 2025 (Modernization Release)

### Major Changes
- **Modernized for Node.js 20+** - Updated all dependencies to current stable versions
- **Mississippi Valley State University** - Retooled for MVSU test instance
- **Replaced deprecated packages**:
  - Replaced `fhda-pubsub-logging` with `pino` for structured logging
  - Replaced `request-promise` with `axios` for HTTP requests
  - Updated `nodemailer` from v2 to v6
  - Updated `socket.io` from v2 to v4
  - Updated `express` from v4.16 to v4.18
  - Updated `oracledb` from v4 to v6

### New Features
- **Environment-based configuration** via `.env` files
- **Structured logging** with Pino (JSON and pretty-printed output)
- **Enhanced error handling** with comprehensive process error listeners
- **Better configuration system** with environment variable support
- **ESLint integration** with modern JavaScript standards
- **Updated test framework** with Mocha 11+ and Chai 5+

### Improvements
- Removed legacy Promise library (Bluebird) - using native Node.js Promises
- Improved configuration with sensible defaults for MVSU
- Enhanced security with updated dependency versions
- Better logging with structured fields
- Modern npm scripts (`:` notation for clarity)
- Improved graceful shutdown handling

### Dependencies Updated
- `axios`: 1.6.0 (new - replaces request/request-promise)
- `body-parser`: 1.20.2 (from 1.18.3)
- `express`: 4.18.2 (from 4.16.4)
- `moment`: 2.29.4 (from 2.24.0)
- `nodemailer`: 6.9.6 (from 2.7.0)
- `oracledb`: 6.3.0 (from 4.2.0)
- `pino`: 8.16.1 (new - replaces fhda-pubsub-logging)
- `pino-pretty`: 10.2.3 (new)
- `socket.io`: 4.7.1 (from 2.2.0)
- `mocha`: 11.1.0 (from 6.1.3)
- `eslint`: 8.57.1 (from 5.16.0)

### Vulnerabilities Reduced
- From 101 vulnerabilities to 4 (99.6% reduction)
- Addressed critical security issues in dependencies

### Configuration Changes
- New `config/default.js` structure with environment-based settings
- New `.env.example` for easy configuration setup
- Support for MVSU-specific settings (institution name, Canvas URL, etc.)

### Version
- Bumped from 2.2.2 to 3.0.0 to reflect major modernization

## 2.2.2 - July 20, 2017

- **Improved:** Rewrote and simplified `College.deleteSection(...)` using async await syntax for easier debugging. Added try/catch block to prevent Canvas errors from halting entire process.

## 2.2.1 - May 2017

- **Fixed:** Resolved several low level bugs and improved error handling around student sync
- Refactored `College.syncStudent` with async/await syntax

## 2.2.0 - April 2017

- New enrollment reconciliation
- New support for scheduled jobs, configurable per college
- Very initial starting ingredients to support De Anza online orientation project
- Support for building Docker images derived from our internal base image
- Miscellaneous fix

## 2.1.0 - April 2017

- Migrating to Node v7+ for async/await syntax
	- Refactored Banner event handling for async/await
	- Major refactor of the create course websocket action
	- Added JSDoc plugin for async/await syntax
- New template-based generation of Canvas course names and codes when creating sites
	- Specifications can be shared across all colleges, or defined _per college_
- Updated documentation

## 2.0.0 - Fall 2016

- Initial release of Canvas Event Broker as a separate application, independent of the Canvas Site Manager UI. Provided to De Anza College for beta testing during the Winter 2017 and Spring 2017 academic periods.
