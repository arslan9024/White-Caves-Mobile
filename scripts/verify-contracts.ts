import fs from 'node:fs';
import path from 'node:path';

const REQUIRED_CONTRACTS = [
  'shared/contracts/openapi.json',
  'shared/contracts/akoyaPmsCodec.fp.ts',
  'shared/contracts/ports.manifest.json',
];

for (const relPath of REQUIRED_CONTRACTS) {
  const fullPath = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`Missing synced contract: ${relPath}`);
    process.exit(1);
  }
}

console.log('All shared/contracts artifacts verified.');
