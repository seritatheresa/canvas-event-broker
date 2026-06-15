# Canvas Database Configuration

## Overview

You now have a separate **Canvas Database** module (`src/CanvasDatabase.js`) that provides pooled Oracle database connections to a local Canvas database, separate from the Banner database.

## Configuration

The Canvas database configuration is located in `config/default.js`:

```javascript
oracle: {
  canvas: {
    connectionString: process.env.CANVAS_ORACLE_CONNECTION_STRING || 'localhost:1521/CANVASDB',
    user: process.env.CANVAS_ORACLE_USER || 'canvas',
    password: process.env.CANVAS_ORACLE_PASSWORD || 'canvas_password',
    queueTimeout: 60000 * 10,
    poolAlias: 'canvas',
    poolMin: 1,
    poolMax: os.cpus().length,
    poolTimeout: 300,
    validateConnection: true
  }
}
```

## Environment Variables

Configure the Canvas database connection using these environment variables:

| Variable | Default | Purpose |
|----------|---------|---------|
| `CANVAS_ORACLE_CONNECTION_STRING` | `localhost:1521/CANVASDB` | Oracle connection string |
| `CANVAS_ORACLE_USER` | `canvas` | Database username |
| `CANVAS_ORACLE_PASSWORD` | `canvas_password` | Database password |

### Example .env file:

```bash
# Canvas Local Database
CANVAS_ORACLE_CONNECTION_STRING=192.168.1.100:1521/CANVASDB
CANVAS_ORACLE_USER=canvas_user
CANVAS_ORACLE_PASSWORD=secure_password_here
```

## API Reference

### `getConnection()`

Get a fresh connection from the Canvas pool.

```javascript
const CanvasDB = require('./CanvasDatabase');

const connection = await CanvasDB.getConnection();
try {
  const result = await connection.execute('SELECT * FROM users WHERE id = :id', { id: 123 });
  console.log(result.rows);
} finally {
  await connection.close();
}
```

**Returns:** `Promise<Connection>` - Oracle connection object

### `sql(statement, params, options)`

Execute a SQL statement with automatic connection management.

```javascript
const CanvasDB = require('./CanvasDatabase');

// Simple query
const result = await CanvasDB.sql(
  'SELECT * FROM courses WHERE account_id = :accountId',
  { accountId: 1 }
);

// With options
const result = await CanvasDB.sql(
  'INSERT INTO audit_log (event, timestamp) VALUES (:event, :ts)',
  { event: 'user_sync', ts: new Date() },
  { autoCommit: true }
);
```

**Parameters:**
- `statement` (String): SQL statement to execute
- `params` (Object, optional): Bind parameters (default: `{}`)
- `options` (Object, optional): Oracle execution options (default: `{}`)

**Returns:** `Promise<Object>` - Oracle result object with `rows` array

### `unwrapObject(result)`

Extract the first row from a query result (for single-row results).

```javascript
const CanvasDB = require('./CanvasDatabase');

const result = await CanvasDB.sql('SELECT * FROM users WHERE id = :id', { id: 123 });
const user = CanvasDB.unwrapObject(result);
console.log(user.username); // Access row properties directly
```

### `unwrapRows(result)`

Extract the rows array from a query result.

```javascript
const CanvasDB = require('./CanvasDatabase');

const result = await CanvasDB.sql('SELECT * FROM courses');
const courses = CanvasDB.unwrapRows(result);
courses.forEach(course => console.log(course.name));
```

### `testConnection()`

Test the Canvas database connection.

```javascript
const CanvasDB = require('./CanvasDatabase');

const isConnected = await CanvasDB.testConnection();
if (isConnected) {
  console.log('Canvas database is accessible');
} else {
  console.log('Canvas database connection failed');
}
```

**Returns:** `Promise<Boolean>` - `true` if connection successful, `false` otherwise

## Usage Examples

### Example 1: Query Canvas users

```javascript
const CanvasDB = require('./CanvasDatabase');

async function getCanvasUsers() {
  try {
    const result = await CanvasDB.sql(
      'SELECT id, username, email FROM users WHERE workflow_state = :state',
      { state: 'active' }
    );
    const users = CanvasDB.unwrapRows(result);
    return users;
  } catch (error) {
    logger.error({ err: error }, 'Failed to query Canvas users');
    throw error;
  }
}
```

### Example 2: Get a single course

```javascript
const CanvasDB = require('./CanvasDatabase');

async function getCourseById(courseId) {
  try {
    const result = await CanvasDB.sql(
      'SELECT * FROM courses WHERE id = :id',
      { id: courseId }
    );
    return CanvasDB.unwrapObject(result); // Returns single row or undefined
  } catch (error) {
    logger.error({ err: error, courseId }, 'Failed to get course');
    throw error;
  }
}
```

### Example 3: Insert audit record

```javascript
const CanvasDB = require('./CanvasDatabase');

async function logEvent(eventType, details) {
  try {
    const result = await CanvasDB.sql(
      `INSERT INTO audit_log (event_type, details, created_at)
       VALUES (:eventType, :details, SYSTIMESTAMP)`,
      {
        eventType: eventType,
        details: JSON.stringify(details)
      },
      { autoCommit: true }
    );
    return result.rowsAffected;
  } catch (error) {
    logger.error({ err: error, eventType }, 'Failed to log event');
    throw error;
  }
}
```

## Connection Pooling

The Canvas database module uses Oracle's built-in connection pooling:

- **poolAlias:** `'canvas'` - Identifies this pool
- **poolMin:** 1 - Minimum connections in pool
- **poolMax:** CPU count - Maximum connections in pool
- **poolTimeout:** 300 seconds - Connection timeout
- **queueTimeout:** 600 seconds - Queue timeout for getting a connection

Connection pool is automatically created when the module loads.

## Error Handling

All methods use Pino logging (configured globally in `Main.js`):

```javascript
const CanvasDB = require('./CanvasDatabase');

try {
  const result = await CanvasDB.sql('SELECT * FROM users');
} catch (error) {
  // Errors are automatically logged with:
  // - Error details
  // - SQL statement
  // - Connection status
  logger.error({ err: error }, 'Query failed');
}
```

## Differences from BannerDatabase

| Feature | Banner | Canvas |
|---------|--------|--------|
| **Module** | `BannerDatabase.js` | `CanvasDatabase.js` |
| **Config Key** | `config.oracle.banner` | `config.oracle.canvas` |
| **Pool Alias** | `'banner'` | `'canvas'` |
| **Default Connection** | Oracle SIS | Local Canvas DB |
| **Logging** | Pino (modern) | Pino (modern) |
| **Promise Style** | async/await | async/await |

## Best Practices

1. **Always use the `sql()` helper** - It handles connection management automatically
2. **Use parameterized queries** - Pass bind values in the params object to prevent SQL injection
3. **Handle errors** - Wrap calls in try/catch blocks
4. **Test connection on startup** - Use `testConnection()` to verify database availability
5. **Check environment variables** - Ensure `CANVAS_ORACLE_*` variables are set in production

## Connection String Format

```
hostname:port/database_name
```

Examples:
- `localhost:1521/CANVASDB` - Local development
- `192.168.1.100:1521/CANVAS` - Network host
- `canvas-db.example.com:1521/PROD` - Remote server

## Troubleshooting

### "Cannot create pool to canvas"
- Check `CANVAS_ORACLE_CONNECTION_STRING` environment variable
- Verify Canvas database is running and accessible
- Confirm credentials are correct

### "Failed to get connection from Canvas pool"
- Pool may have exhausted available connections
- Check `poolMax` setting in config
- Review application logs for other connection errors

### "Canvas SQL execution failed"
- Verify SQL syntax is correct
- Ensure bind parameters match `:paramName` placeholders
- Check that table/column names exist in Canvas database
- Review Oracle error message in logs

## File Locations

- **Configuration:** `config/default.js` (oracle.canvas section)
- **Module:** `src/CanvasDatabase.js`
- **Environment:** `.env` or system environment variables

## Next Steps

1. Configure your Canvas database connection string
2. Set `CANVAS_ORACLE_*` environment variables
3. Test connection with `CanvasDB.testConnection()`
4. Use `CanvasDB.sql()` in your event handlers or operations

---

**Status:** ✅ READY FOR USE  
**Version:** 3.0.0  
**Institution:** Mississippi Valley State University
