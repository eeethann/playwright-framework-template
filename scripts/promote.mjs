#!/usr/bin/env node
// Decides whether a sprint test file is steady enough for the stable suite, and moves it.
//
//   npm run promote -- tests/sprint/slow-account.spec.ts            report only
//   npm run promote -- tests/sprint/slow-account.spec.ts --apply    move it if it qualifies
//
// The bar: every test in the file passes RUNS times in a row with no retries, and none of
// them is marked as expected to fail. One failure in the whole set means "not yet".
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const RUNS = Number(process.env.PROMOTE_RUNS ?? 10);
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const file = args.find((arg) => !arg.startsWith('--'))?.replaceAll('\\', '/');

if (!file || !file.startsWith('tests/sprint/') || !existsSync(file)) {
  console.error('Give one existing file under tests/sprint/, for example:\n  npm run promote -- tests/sprint/slow-account.spec.ts');
  process.exit(2);
}

const source = readFileSync(file, 'utf8');
if (/\btest\.(fail|fixme|skip)\b/.test(source)) {
  console.log(`NOT YET  ${file}\n  It has a test marked fail, fixme or skip. A test that documents an open defect stays in the sprint suite.`);
  process.exit(1);
}

const out = path.join('test-results', 'promotion.json');
rmSync(out, { force: true });
try {
  execFileSync(
    'npx',
    ['playwright', 'test', file, '--project', 'sprint', `--repeat-each=${RUNS}`, '--retries=0', '--reporter=json'],
    { env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: out }, stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32' },
  );
} catch {
  // A failing test makes Playwright exit with 1. The report below says what happened.
}
if (!existsSync(out)) {
  console.error('The run produced no report, so nothing can be said about this file.');
  process.exit(2);
}

// Count the runs of this file's own tests only; the login step that runs first is not one.
const runs = [];
const walk = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const run of spec.tests) if (run.projectName === 'sprint') runs.push(run.status);
  }
  for (const child of suite.suites ?? []) walk(child);
};
JSON.parse(readFileSync(out, 'utf8')).suites.forEach(walk);
const passed = runs.filter((status) => status === 'expected').length;
const steady = runs.length > 0 && passed === runs.length;
console.log(`${steady ? 'READY  ' : 'NOT YET'}  ${file}\n  ${passed} of ${runs.length} runs passed (${RUNS} runs of each test, no retries).`);
if (!steady) process.exit(1);

if (apply) {
  const target = file.replace('tests/sprint/', 'tests/stable/');
  if (existsSync(target)) {
    console.error(`  ${target} already exists. Nothing was moved.`);
    process.exit(2);
  }
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(file, source.replaceAll("'@sprint'", "'@stable'"));
  renameSync(file, target);
  console.log(`  Moved to ${target} and tagged @stable. Review the change, run npm run lint:tags, and open a pull request.`);
} else {
  console.log('  Run again with --apply to move it to tests/stable/.');
}
