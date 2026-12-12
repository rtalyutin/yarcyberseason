import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const fileName = 'docs/reglament-mir-tankov-3x3-2026.pdf';
export const expectedHash = '84f86d2576843e69f41e14f84a88825089f17485dae7d9310caee04dd461b55a';

// This is a draft with a specific approved binary. Never serve the old rules
// under the v4 URL, even when building a preview without the source PDF.
export function regulationReady(directory = 'public', required = false) {
  const path = resolve(directory, fileName);
  if (!required && !existsSync(path)) return false;
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
  if (digest !== expectedHash) throw new Error('Не совпадает SHA-256 регламента «Мир танков» v4: ' + path);
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const dir of ['public', 'dist/client']) {
    regulationReady(dir, true);
    console.log(expectedHash, dir + '/' + fileName);
  }
}
