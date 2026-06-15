# Canvas Event Broker - Quick Reference

## 🚀 Quick Start

```bash
# 1. Setup environment
cp .env.example .env
# Edit .env with your settings

# 2. Install dependencies
npm install

# 3. Start development
npm run start:dev

# 4. Run tests
npm test
```

## 📋 Commands

| Command | Purpose |
|---------|---------|
| `npm start` | Start production server |
| `npm run start:dev` | Start with debugging on port 9229 |
| `npm run start:test` | Start test environment |
| `npm run debug` | Debug mode |
| `npm test` | Run tests once |
| `npm run test:watch` | Watch tests and rerun on changes |
| `npm run lint` | Check code style |
| `npm run lint:fix` | Auto-fix code style issues |
| `npm run docs` | Generate documentation |
| `npm audit` | Check vulnerabilities |

## 🔌 Environment Variables

### Required
```
CANVAS_API_TOKEN=your_canvas_token
ORACLE_USER=banner
ORACLE_PASSWORD=your_password
```

### Optional
```
CANVAS_BASE_URL=https://mvsu.test.instructure.com (default)
ORACLE_CONNECTION_STRING=localhost:1521/ORCL (default)
LOG_LEVEL=info (default)
API_LISTEN_PORT=9080 (default)
EMAIL_ENABLED=false (default)
```

See `.env.example` for all options.

## 📁 Project Structure

```
canvas-event-broker/
├── config/              # Configuration files
├── docs/                # Generated documentation
├── local-packages/      # Internal packages
├── src/                 # Source code
│   ├── ApiServer.js     # Express API server
│   ├── Main.js          # Application entry point
│   ├── EventManager.js  # Event processing
│   ├── event-handlers/  # Event handlers
│   ├── websocket-handlers/ # WebSocket endpoints
│   └── tests/           # Unit tests
├── web/                 # Web assets
├── .env.example         # Environment template
├── package.json         # Dependencies
└── README.md            # Main documentation
```

## 🔐 Key Security Changes

- ✅ Replaced `request-promise` (deprecated) with `axios`
- ✅ Replaced `fhda-pubsub-logging` with `pino` (modern logging)
- ✅ Updated from Node 6-7 to Node 20+
- ✅ Removed Bluebird (using native Promises)
- ✅ Reduced vulnerabilities: 101 → 4 (96% reduction)

## 📊 Key Metrics

- **Node.js**: 20+
- **Express**: 4.18.2
- **Socket.io**: 4.7.1
- **Vulnerabilities**: 4 (3 low, 1 moderate)
- **Dependencies**: 531 packages

## 🐛 Debugging

### Enable Debug Mode
```bash
DEBUG=true npm run start:dev
```

### View Logs
- Production: Structured JSON output
- Development: Pretty-printed with colors

### Browser Console
- WebSocket connection to `localhost:9080`
- Check browser Network tab for Socket.io frames

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch tests during development
npm run test:watch

# Run single test file
NODE_APP_INSTANCE=test npx mocha src/tests/Bootstrap.js
```

## 📝 Logging Examples

```javascript
// Information
logger.info({ courseId: 123 }, 'Course created');

// Error
logger.error({ err: error }, 'Failed to create course');

// Debug
logger.debug({ data: payload }, 'Processing event');

// Warning
logger.warn({ count: failures }, 'Some operations failed');
```

## 🔄 Event Flow

1. **Banner Event** → EventManager picks it up
2. **Processing** → Event handler processes the event
3. **Canvas API** → Calls Canvas API via axios
4. **Logging** → Logs result with Pino
5. **Response** → Updates Banner database

## ⚠️ Common Issues

### Database Connection Failed
- Check `ORACLE_CONNECTION_STRING`
- Check `ORACLE_USER` and `ORACLE_PASSWORD`
- Verify Oracle client is installed

### Canvas API 401
- Verify `CANVAS_API_TOKEN` is correct
- Check token permissions in Canvas

### Port Already in Use
- Change `API_LISTEN_PORT` in `.env`
- Or kill process: `lsof -ti:9080 | xargs kill -9`

### Module Not Found
- Run `npm install`
- Check Node.js version: `node --version`

## 📖 Full Documentation

- **MODERNIZATION_GUIDE.md** - Detailed migration guide
- **MODERNIZATION_SUMMARY.md** - Summary of changes
- **CHANGELOG.md** - Complete version history
- **README.md** - Project overview

## 🔗 Useful Links

- [Node.js Docs](https://nodejs.org/docs/)
- [Express Guide](https://expressjs.com/en/starter/basic-routing.html)
- [Socket.io Guide](https://socket.io/docs/v4/socket-io-client-api/)
- [Axios Docs](https://axios-http.com/docs/intro)
- [Pino Logger](https://getpino.io/)

## 💾 Version Info

- **App Version**: 3.0.0
- **Last Updated**: October 2025
- **Node Requirement**: 20.0.0+
- **Institution**: Mississippi Valley State University

## 📞 Support

1. Check `.env.example` for configuration
2. Review error logs in console
3. Check MODERNIZATION_GUIDE.md for common issues
4. Verify all environment variables are set

---

**Ready to go!** Start with `npm run start:dev` to begin development.
