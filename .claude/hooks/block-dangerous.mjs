import fs from 'node:fs';

const input = fs.readFileSync(0, 'utf8');
let cmd = '';
try {
  const data = JSON.parse(input);
  cmd = data?.tool_input?.command ?? '';
} catch {
  process.exit(0);
}

const blocked = [
  { pattern: /\bgit\s+push\b/i, label: 'git push' },
  { pattern: /\bcontent:publish\b/i, label: 'content:publish' },
  { pattern: /\brelease\b[^\n]*--apply\b/i, label: 'release --apply' },
];

for (const { pattern, label } of blocked) {
  if (pattern.test(cmd)) {
    process.stderr.write(`Bloqueado por hook PreToolUse: ${label} exige aprovação humana explícita.\n`);
    process.exit(2);
  }
}

process.exit(0);
