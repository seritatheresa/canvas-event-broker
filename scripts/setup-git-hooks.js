'use strict';

const { execSync } = require('child_process');

function run(command) {
  execSync(command, { stdio: 'inherit' });
}

try {
  run('git rev-parse --is-inside-work-tree');
  run('git config core.hooksPath .githooks');
  console.log('Configured git hooks path to .githooks');
} catch (error) {
  console.log('Skipping git hook setup (not a git worktree or git unavailable).');
}
