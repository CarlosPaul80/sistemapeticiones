# Carpeta Prisma

Esta carpeta no contiene reglas de negocio. Reúne los archivos de la base de datos:

- `schema.prisma`: modelos y relaciones.
- `migrations/`: SQL versionado para crear las tablas.
- `dev.db`: base SQLite generada localmente por `npm start` (está ignorada por Git).

La lógica de las tres peticiones y sus transacciones está en [`../peticiones.js`](../peticiones.js).
