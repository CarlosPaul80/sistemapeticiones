import { closeSync, existsSync, mkdirSync, openSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * SQLite necesita que el archivo exista antes de `prisma migrate deploy` en
 * Windows. Este script TypeScript lo crea vacío solo cuando todavía no existe.
 */
const rutaBase = join(process.cwd(), 'prisma', 'dev.db');

if (!existsSync(rutaBase)) {
  mkdirSync(dirname(rutaBase), { recursive: true });
  closeSync(openSync(rutaBase, 'a'));
}
