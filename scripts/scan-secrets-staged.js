'use strict';

const { execSync } = require('child_process');

const SKIP_FILE_PATTERNS = [
  /^docs\//,
  /^README\.pdf$/i,
  /^scripts\/scan-secrets-staged\.js$/
];

const SECRET_PATTERNS = [
  {
    name: 'Known leaked Oracle password literal',
    regex: /J@coby2012/g
  },
  {
    name: 'Known leaked Canvas token literal',
    regex: /14454~fUpfezuvk2fRWZzQHH4HMXxtKbcHZymzmDrE76TOc5u8E0EIl2OCOAJNSMRONM3T/g
  },
  {
    name: 'Canvas-style API token literal',
    regex: /\b\d{5,}~[A-Za-z0-9_-]{20,}\b/g
  },
  {
    name: 'AWS access key ID literal',
    regex: /\b(?:AKIA|ASIA|AIDA|AROA|AGPA|AIPA)[A-Z0-9]{16}\b/g
  },
  {
    name: 'AWS secret access key assignment',
    regex: /(AWS_SECRET_ACCESS_KEY\s*[:=]\s*['\"])(?!<REDACTED>|\$\{|process\.env)[A-Za-z0-9/+=]{40}(['\"])/g
  },
  {
    name: 'PEM private key block',
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g
  },
  {
    name: 'GitHub token literal',
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/g
  },
  {
    name: 'Bearer token literal assignment',
    regex: /(Bearer\s+)(?!<REDACTED>|\$\{|process\.env)[A-Za-z0-9._-]{20,}/g
  },
  {
    name: 'Hardcoded ORACLE_PASSWORD assignment',
    regex: /(\bORACLE_PASSWORD\b\s*[:=]\s*['\"])(?!<REDACTED>|\$\{|process\.env)[^'\"]+(['\"])/g
  },
  {
    name: 'Hardcoded CANVAS_API_TOKEN assignment',
    regex: /(\bCANVAS_API_TOKEN\b\s*[:=]\s*['\"])(?!<REDACTED>|\$\{|process\.env)[^'\"]+(['\"])/g
  }
];

function run(command) {
  return execSync(command, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}

function getStagedFiles() {
  const output = run('git diff --cached --name-only --diff-filter=ACMR');
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((file) => !SKIP_FILE_PATTERNS.some((pattern) => pattern.test(file)));
}

function getStagedContent(path) {
  try {
    return run(`git show :"${path}"`);
  } catch (error) {
    return '';
  }
}

function main() {
  let files;

  try {
    files = getStagedFiles();
  } catch (error) {
    console.error('Unable to list staged files. Skipping secret scan.');
    process.exit(0);
  }

  if (files.length === 0) {
    process.exit(0);
  }

  const violations = [];

  for (const file of files) {
    const content = getStagedContent(file);
    if (!content) {
      continue;
    }

    for (const pattern of SECRET_PATTERNS) {
      pattern.regex.lastIndex = 0;
      if (pattern.regex.test(content)) {
        violations.push({ file, type: pattern.name });
      }
    }
  }

  if (violations.length > 0) {
    console.error('Secret scan failed. Remove plaintext secrets before committing.');
    for (const violation of violations) {
      console.error(`- ${violation.file}: ${violation.type}`);
    }
    process.exit(1);
  }
}

main();
