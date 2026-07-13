# Sistema de Peticiones Académicas

## Profesor: empiece aquí

La lógica completa de la tarea está en **[`peticiones.js`](./peticiones.js)**. Ese archivo contiene las tres peticiones, sus validaciones y las tres transacciones de base de datos.

Para una revisión rápida solo hacen falta estos archivos:

1. [`peticiones.js`](./peticiones.js): lógica de Petición 1, 2 y 3.
2. [`prisma/schema.prisma`](./prisma/schema.prisma): tablas y relaciones de SQLite.
3. [`server.js`](./server.js): conexión de cada función con su endpoint HTTP.

La carpeta `public/` contiene únicamente la interfaz visual. No contiene reglas de negocio.

## Correspondencia con el PDF

| Orden | Endpoint | Validación o requisito | Acción dentro de la transacción | Resultado esperado |
|---|---|---|---|---|
| 1 | `POST /api/peticion1` | Carrera “Desarrollo de Software” | Crear/reutilizar la carrera y asociar Programación 1, Programación 2 y Base de Datos | 1 carrera y 3 materias |
| 2 | `POST /api/peticion2` | La carrera debe existir | Crear/activar el ciclo 2026-2027, registrar 5 estudiantes y dejar 5 matrículas activas con lugar | 1 ciclo, 5 estudiantes y 5 matrículas |
| 3 | `POST /api/peticion3` | El ciclo 2026-2027 debe estar activo; debe haber matrículas activas de ese ciclo y carrera; las materias deben existir en la carrera | Asignar un laboratorio específico a cada materia | 3 asignaciones |

La Petición 2 sigue la explicación del PDF: **la carrera es la validación previa**; el ciclo, los estudiantes y las matrículas son creados o comprobados por la propia petición.

## Dónde están las transacciones

Busque `prisma.$transaction` en [`peticiones.js`](./peticiones.js):

- `ejecutarPeticion1`: carrera y materias se guardan juntas.
- `ejecutarPeticion2`: ciclo, estudiantes, matrículas y lugares se guardan juntos.
- `ejecutarPeticion3`: las tres asignaciones de laboratorio se guardan juntas.

Si ocurre un error, Prisma revierte toda la operación y evita datos incompletos. Se usa `upsert` en los registros relacionados para que repetir los botones de forma secuencial no cree duplicados: crea el registro si falta y lo actualiza o reutiliza si ya existe.

## Por qué existe la carpeta `prisma`

La carpeta [`prisma/`](./prisma/) **no contiene las peticiones**. Se usa porque Prisma conecta Node.js con SQLite:

- `schema.prisma`: define tablas, campos, claves foráneas y restricciones únicas.
- `migrations/`: conserva el SQL necesario para crear la base de datos.
- `dev.db`: se genera localmente al iniciar el proyecto y no se sube a GitHub.

La aplicación usa una sola base SQLite: `prisma/dev.db`.

## Ejecución

```bash
npm install
npm start
```

`npm install` prepara Prisma y crea la base si hace falta. `npm start` comprueba de nuevo la base e inicia el servidor. No es necesario crear un archivo `.env`.

Como indica el PDF, después de ejecutar `npm install` también puede iniciarse directamente con `node server.js`.

Abra [http://localhost:3000](http://localhost:3000) y ejecute los botones en orden: **Petición 1 → Petición 2 → Petición 3**.

Resultados finales esperados:

- 1 carrera.
- 3 materias.
- 1 ciclo activo.
- 5 estudiantes.
- 5 matrículas activas con lugar.
- 3 asignaciones de laboratorio.

El botón **Reiniciar BD** permite repetir la demostración desde cero.

## Alcance

Este es un prototipo académico con los datos fijos indicados en la tarea. El laboratorio se registra por nombre y capacidad; la consigna no solicita horarios ni control de disponibilidad.
