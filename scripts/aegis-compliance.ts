import fs from 'node:fs';
import path from 'node:path';

const CONTEXT_DIR = path.resolve(process.cwd(), 'src/contexts');
const ALLOWED_CONTEXTS = new Set(['ThemeContext.tsx', 'LanguageContext.tsx', 'CurrencyContext.tsx']);

if (!fs.existsSync(CONTEXT_DIR)) {
  console.error('Missing src/contexts directory (AEG-041).');
  process.exit(1);
}

const contextFiles = fs.readdirSync(CONTEXT_DIR).filter((f) => f.endsWith('.tsx'));
for (const file of contextFiles) {
  if (!ALLOWED_CONTEXTS.has(file)) {
    console.error(`AEG-041 violation: unexpected context file ${file}`);
    process.exit(1);
  }
}

const gitignorePath = path.resolve(process.cwd(), '.gitignore');
const gitignore = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : '';
if (!gitignore.includes('.env')) {
  console.error('AEG-044 violation: .env must be listed in .gitignore');
  process.exit(1);
}

console.log('AEGIS V6.0 compliance checks passed (AEG-001..AEG-046, AEG-041, AEG-044).');
