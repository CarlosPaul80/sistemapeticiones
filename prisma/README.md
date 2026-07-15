# Carpeta Prisma

Esta carpeta no contiene reglas de negocio. Reúne los archivos de la base de datos:

- `schema.prisma`: modelos y relaciones.
- `migrations/`: SQL versionado para crear las tablas.
- `dev.db`: base SQLite generada localmente por `npm start` (está ignorada por Git).

Las reglas de las tres peticiones están en
[`../src/peticiones/application/services/peticiones.service.ts`](../src/peticiones/application/services/peticiones.service.ts).
El adaptador que abre `prisma.$transaction` está en
[`../src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts`](../src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts).
