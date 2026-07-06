'use strict';

const REQUIRED_SECRET_ENV_VARS = [
  'ORACLE_PASSWORD',
  'CANVAS_API_TOKEN',
  'CANVAS_ORACLE_PASSWORD'
];

function validateRequiredSecrets(env = process.env) {
  const missing = REQUIRED_SECRET_ENV_VARS.filter((key) => {
    const value = env[key];
    return typeof value !== 'string' || value.trim() === '';
  });

  if (missing.length > 0) {
    const error = new Error(
      `Missing required secret environment variables: ${missing.join(', ')}`
    );
    error.code = 'MISSING_REQUIRED_SECRETS';
    throw error;
  }
}

module.exports = {
  REQUIRED_SECRET_ENV_VARS,
  validateRequiredSecrets
};
