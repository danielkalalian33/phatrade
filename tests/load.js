/**
 * The site scripts are classic <script> files (no ES exports), so tests
 * evaluate the file and pick out the names they need.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function load(file, names) {
  const code = readFileSync(resolve(ROOT, file), 'utf-8');
  return new Function(`${code}\n;return { ${names.join(', ')} };`)();
}
