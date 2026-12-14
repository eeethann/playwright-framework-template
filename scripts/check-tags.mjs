#!/usr/bin/env node
// Checks that every test carries its labels, so no test can slip outside the suite model:
//   - exactly one suite tag (@stable or @sprint), and it matches the folder the file is in
//   - exactly one tier tag (@C0, @C1 or @C2)
// Run with: npm run lint:tags. The pipeline runs it before any test.
import { execFileSync } from 'node:child_process';

const SUITES = ['stable', 'sprint'];
const TIERS = ['C0', 'C1', 'C2'];

const listing = execFileSync('npx', ['playwright', 'test', '--list', '--reporter=json'], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
  shell: process.platform === 'win32',
});
const report = JSON.parse(listing.slice(listing.indexOf('{')));

const specs = [];
const walk = (suite) => {
  for (const spec of suite.specs ?? []) specs.push(spec);
  for (const child of suite.suites ?? []) walk(child);
};
report.suites.forEach(walk);

const problems = [];
const counts = {};
const seen = new Set();
for (const spec of specs) {
  const file = spec.file.replaceAll('\\', '/');
  const where = `${file}:${spec.line}`;
  // Tests made in a loop share a line, so the title is part of what makes a test distinct.
  const key = `${where} ${spec.title}`;
  if (file.endsWith('.setup.ts') || seen.has(key)) continue;
  seen.add(key);

  const tags = spec.tags.map((tag) => tag.replace(/^@/, ''));
  const suites = tags.filter((tag) => SUITES.includes(tag));
  const tiers = tags.filter((tag) => TIERS.includes(tag));
  const say = (text) => problems.push(`${where}  "${spec.title}": ${text}`);

  if (suites.length !== 1) say(`needs exactly one of @stable or @sprint, has ${suites.length}`);
  if (tiers.length !== 1) say(`needs exactly one of @C0, @C1 or @C2, has ${tiers.length}`);
  if (suites.length === 1 && !file.startsWith(`${suites[0]}/`)) {
    say(`is tagged @${suites[0]} but is not in tests/${suites[0]}/`);
  }
  if (suites.length === 1 && tiers.length === 1) {
    const key = `${suites[0]} ${tiers[0]}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
}

for (const suite of SUITES) {
  const row = TIERS.map((tier) => `${tier}: ${counts[`${suite} ${tier}`] ?? 0}`).join('   ');
  console.log(`${suite.padEnd(7)} ${row}`);
}
if (problems.length) {
  console.error(`\n${problems.length} test(s) with wrong labels:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`\nAll ${seen.size} tests are labelled correctly.`);
