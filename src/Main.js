/**
 * Application entry point. Bootstraps other modules like the API server
 * and event manager. Modernized for Node.js 20+ and 2025.
 * @license BSD-3-Clause
 * @module
 * @see {@link module:ApiServer}
 * @see {@link module:EventManager}
 */

'use strict';

// Load configuration
const Config = require('config');
const pino = require('pino');
const { validateRequiredSecrets } = require('./ConfigValidation');

// Initialize logger with proper Pino v10 API
let loggerOptions = {
  level: Config.logging.level,
  base: Config.logging.base
};

// Create logger - Pino v10 accepts transport differently
let logger;
if (Config.logging.transport && process.env.NODE_ENV === 'development') {
  // For development with pretty printing
  logger = pino(
    { transport: Config.logging.transport },
    loggerOptions
  );
} else {
  // For production - JSON format
  logger = pino(loggerOptions);
}

// Global logger for use throughout the application
global.logger = logger;

logger.info({
  app: Config.application.name,
  version: Config.application.version,
  environment: Config.application.environment,
  node: Config.application.nodeVersion
}, 'Application starting up');

// Fail fast when required runtime secrets are not provided.
validateRequiredSecrets(process.env);

try {
  // Start the event manager if enabled
  if (Config.eventmanager.enabled) {
    logger.info('Starting Event Manager');
    require('./EventManager.js').getPendingEvents();
  }

  // Start the Socket.IO API server if enabled
  if (Config.apiserver.enabled) {
    logger.info(
      {
        port: Config.apiserver.listenPort,
        address: Config.apiserver.listenAddress
      },
      'Starting API Server'
    );
    require('./ApiServer.js');
  }

  // Graceful shutdown handling
  process.on('SIGINT', () => {
    logger.info('SIGINT received - initiating graceful shutdown');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received - initiating graceful shutdown');
    process.exit(0);
  });

  // Unhandled error handling
  process.on('uncaughtException', (error) => {
    logger.error({ err: error }, 'Uncaught exception');
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.error({ reason, promise }, 'Unhandled rejection');
    process.exit(1);
  });
} catch (error) {
  logger.error({ err: error }, 'Fatal error during startup');
  process.exit(1);
}
