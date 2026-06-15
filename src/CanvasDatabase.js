/**
 * Provides utility functions for configuring and getting pooled connections
 * to a local Canvas database (separate from Banner).
 * @license BSD-3-Clause
 * @module
 */

'use strict';

const config = require('config');
const Oracle = require('oracledb');

// Get logger from global scope (set in Main.js with Pino)
const logger = global.logger || require('pino')();

/**
 * Helper function to get a fresh connection to Canvas from the connection pool,
 * but first ensures that the pool was created successfully.
 * @returns {Promise<Object>} Resolved with a connection from the pool
 */
async function getConnection() {
  try {
    await canvasPool;
    return Oracle.getConnection('canvas');
  } catch (error) {
    logger.error({ err: error }, 'Failed to get connection from Canvas pool');
    throw error;
  }
}

/**
 * Helper function to execute a single SQL statement with optional parameters
 * and execution settings, and automatically coordinating getting and releasing
 * the underlying connection from the pool.
 * @param {String} statement SQL statement to execute
 * @param {Object} [params={}] Object of bind values
 * @param {Object} [options={}] Options to change connection behavior for this statement
 * @returns {Promise<Object>} Resolved with the query result
 */
async function sql(statement, params = {}, options = {}) {
  let connection;

  try {
    connection = await getConnection();
    logger.debug({ statement: statement.substring(0, 100) }, 'Executing Canvas SQL');
    return await connection.execute(statement, params, options);
  } catch (error) {
    logger.error({ err: error, statement }, 'Canvas SQL execution failed');
    throw error;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeError) {
        logger.warn({ err: closeError }, 'Error closing Canvas database connection');
      }
    }
  }
}

/**
 * Helper function for promises returned from Oracle execute(...) that directly
 * returns the first row object from the rows array. This function presumes that
 * a query was executed which only returned one row.
 * @param {Object} result Result object from Oracle driver
 * @returns {Object} The first row object from the rows property
 */
function unwrapObject(result) {
  return result.rows[0];
}

/**
 * Helper function for promises returned from Oracle execute(...) that directly
 * returns the rows property.
 * @param {Object} result Result object from Oracle driver
 * @returns {Array} The rows property from the result
 */
function unwrapRows(result) {
  return result.rows;
}

/**
 * Test the Canvas database connection
 * @returns {Promise<Boolean>} True if connection successful
 */
async function testConnection() {
  try {
    await sql('SELECT 1 FROM DUAL');
    logger.info('Canvas database connection test successful');
    return true;
  } catch (error) {
    logger.error({ err: error }, 'Canvas database connection test failed');
    return false;
  }
}

/**
 * Module initialization
 */

// Set driver-level defaults
Oracle.autoCommit = true;
Oracle.maxRows = 100000;
Oracle.outFormat = Oracle.OBJECT;

// Create a connection pool to Canvas
let canvasPool = (async () => {
  try {
    await Oracle.createPool(Object.assign({}, config.oracle.canvas));
    logger.info({
      instance: config.oracle.canvas.connectionString,
      poolAlias: config.oracle.canvas.poolAlias
    }, 'Created Oracle connection pool to Canvas database');
  } catch (error) {
    logger.error({ err: error }, 'Failed to create Canvas database connection pool');
    throw error;
  }
})();

// Module exports
module.exports = {
  getConnection,
  sql,
  unwrapObject,
  unwrapRows,
  testConnection
};
