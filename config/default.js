/**
 * Copyright (c) 2016-2025, Foothill-De Anza Community College District
 * Modernized for Mississippi Valley State University
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without modification,
 * are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 * this list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 * this list of conditions and the following disclaimer in the documentation and/or
 * other materials provided with the distribution.
 *
 * 3. Neither the name of the copyright holder nor the names of its contributors
 * may be used to endorse or promote products derived from this software without
 * specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
 * IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT,
 * INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING,
 * BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
 * DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
 * LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE
 * OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF
 * ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

/**
 * Default configuration for Canvas Event Broker
 * Mississippi Valley State University - 2025
 */
'use strict';

const os = require('os');
const Oracle = require('oracledb');

module.exports = {
  // API Server Configuration
  apiserver: {
    enabled: true,
    listenPort: 9080,
    listenAddress: '0.0.0.0'
  },

  // Event Manager Configuration
  eventmanager: {
    enabled: true,
    interval: 15000, // milliseconds
    maxConcurrentEvents: 5
  },

  // Logging Configuration (Pino)
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development' ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        singleLine: false,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname'
      }
    } : undefined,
    base: {
      source: 'canvas-event-broker',
      environment: process.env.NODE_APP_INSTANCE || 'development',
      version: '3.0.0'
    }
  },

  // Oracle Database Configuration
  oracle: {
    banner: {
      connectionString: process.env.ORACLE_CONNECTION_STRING || '10.1.129.50:1521/PROD',
      user: process.env.ORACLE_USER || 'STWHEELER',
      password: process.env.ORACLE_PASSWORD,
      queueTimeout: 60000 * 10,
      poolAlias: 'banner',
      poolMin: 1,
      poolMax: os.cpus().length,
      poolTimeout: 300,
      // Connection validation
      validateConnection: true
    },
    canvas: {
      connectionString: process.env.CANVAS_ORACLE_CONNECTION_STRING || 'localhost:1521/XE',
      user: process.env.CANVAS_ORACLE_USER || 'sys',
      password: process.env.CANVAS_ORACLE_PASSWORD,
      privilege: process.env.CANVAS_ORACLE_PRIVILEGE || Oracle.SYSDBA,
      queueTimeout: 60000 * 10,
      poolAlias: 'canvas',
      poolMin: 1,
      poolMax: os.cpus().length,
      poolTimeout: 300,
      // Connection validation
      validateConnection: true
    }
  },

  // Canvas API Configuration
  canvas: {
    baseUrl: process.env.CANVAS_BASE_URL || 'https://mvsu.test.instructure.com',
    apiToken: process.env.CANVAS_API_TOKEN,
    requestTimeout: 30000, // milliseconds
    retryAttempts: 3,
    retryDelay: 1000 // milliseconds
  },

  // Email Configuration
  email: {
    enabled: process.env.EMAIL_ENABLED === 'true',
    provider: process.env.EMAIL_PROVIDER || 'smtp',
    from: process.env.EMAIL_FROM || 'canvas-broker@mvsu.edu',
    smtp: {
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASSWORD || ''
      }
    }
  },

  // Institution Configuration
  institution: {
    name: 'Mississippi Valley State University',
    code: 'MVSU',
    lmsProvider: 'canvas'
  },

  // College Configuration (GAP-03)
  // CollegeManager iterates this object to instantiate College objects.
  // MVSU is a single institution, so exactly one college is defined; all
  // events route to it (see CollegeManager.getForTerm).
  colleges: {
    mvsu: {
      enabled: true,
      // Banner STVCOLL college code used by getCurrentTermsByCollege()
      collegeId: process.env.MVSU_COLLEGE_ID || '1',
      // College.js constructs its own CanvasApiClient from these keys
      apiBaseUrl: process.env.CANVAS_BASE_URL || 'https://mvsu.test.instructure.com',
      apiKey: process.env.CANVAS_API_TOKEN || ''
    }
  },

  // Application Settings
  application: {
    name: 'Canvas Event Broker',
    version: '3.0.0',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    debug: process.env.DEBUG === 'true'
  }
};
