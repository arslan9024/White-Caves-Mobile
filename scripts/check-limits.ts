import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 350;
const TARGET_DIRS = ['app', 'src', 'scripts'];
const IGNORE_DIRS = new Set(['node_modules', '.expo', 'dist', '.git', 'legacy_pages_backup']);

function collectFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, acc);
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      acc.push(fullPath);
    }
  }
  return acc;
}

const files = TARGET_DIRS.flatMap((dir) => collectFiles(path.resolve(process.cwd(), dir)));
const violations: Array<{ file: string; lines: number }> = [];

for (const file of files) {
  const lineCount = fs.readFileSync(file, 'utf8').split(/\r?\n/).length;
  if (lineCount >= MAX_LINES) {
    violations.push({ file: path.relative(process.cwd(), file), lines: lineCount });
  }
}

console.log(`[AEG-042] Audited ${files.length} non-test source files (limit < ${MAX_LINES} lines).`);
if (violations.length > 0) {
  console.error('Line-limit violations found:', violations);
  process.exit(1);
}
console.log('All non-test source files pass AEG-042 (< 350 lines).');
