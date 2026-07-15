# Sistema de Peticiones Académicas

Backend exclusivo en **NestJS + TypeScript + arquitectura hexagonal**, con Prisma ORM y SQLite. Se conserva el modelo relacional de la tarea y se mantienen los requisitos funcionales de las tres peticiones del PDF. No incluye interfaz; todo el código fuente de la aplicación es TypeScript.

## Profesor: empiece aquí

La lógica completa está dentro de `src/`. Para revisarla rápidamente, siga este orden:

1. [`src/peticiones/application/services/peticiones.service.ts`](./src/peticiones/application/services/peticiones.service.ts): reglas de Petición 1, 2 y 3.
2. [`src/peticiones/application/ports/`](./src/peticiones/application/ports/): contratos de entrada, persistencia y transacción.
3. [`src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts`](./src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts): transacción real con `prisma.$transaction`.
4. [`src/peticiones/adapters/out/prisma/prisma-academico.repository.ts`](./src/peticiones/adapters/out/prisma/prisma-academico.repository.ts): operaciones Prisma (`find`, `upsert`, `count`).
5. [`src/peticiones/adapters/in/http/peticiones.controller.ts`](./src/peticiones/adapters/in/http/peticiones.controller.ts): endpoints NestJS.
6. [`prisma/schema.prisma`](./prisma/schema.prisma): tablas y relaciones, conservadas sin cambios funcionales.

El controlador no contiene reglas de negocio y el servicio no importa Prisma. Esa separación permite comprobar la arquitectura hexagonal directamente.

Material de revisión y demostración:

- [`POSTMAN_GUIDE.md`](./POSTMAN_GUIDE.md): flujo exacto, errores esperados y resultados finales.
- [`DATABASE_GRAPH.md`](./DATABASE_GRAPH.md): diagrama ER, arquitectura y flujo de las tres transacciones.
- `GET /`: catálogo JSON de tecnologías, endpoints y archivos clave.

## Peticiones de la consigna

| Petición | Precondición | Trabajo transaccional | Resultado |
|---|---|---|---|
| P1 | Ninguna; se comprueba si la carrera existe | Crear o reutilizar “Desarrollo de Software” y asegurar Programación 1, Programación 2 y Base de Datos | 1 carrera y 3 materias |
| P2 | La carrera debe existir | Crear/activar el ciclo 2026-2027, asegurar 5 estudiantes y crear matrículas activas con lugar | 1 ciclo, 5 estudiantes y 5 matrículas |
| P3 | Ciclo activo, matrículas activas y las 3 materias | Asignar un laboratorio a cada materia | 3 asignaciones |

P2 sigue la explicación del PDF: los estudiantes y las matrículas son resultados de la petición; su única precondición previa es la carrera creada por P1.

## Cómo funciona la arquitectura

```text
HTTP (controller)
       ↓
Puerto de entrada (PeticionesUseCase)
       ↓
PeticionesService  ← reglas de negocio
       ↓
UnidadTrabajoPort / RepositorioAcademicoPort
       ↑
Adaptadores Prisma
       ↓
PrismaService → SQLite
```

- `domain/`: datos y constantes, sin NestJS ni Prisma.
- `application/`: casos de uso y puertos, sin Prisma.
- `adapters/in/http/`: entrada HTTP de NestJS.
- `adapters/out/prisma/`: salida a la base de datos.
- `shared/infrastructure/prisma/`: ciclo de vida de `PrismaClient`.
- `consultas/`: endpoints auxiliares para consultar datos, estadísticas y reiniciar la demostración.

Cada método `ejecutarPeticion1/2/3` llama a `unidadTrabajo.ejecutar(...)`. El adaptador abre un único `prisma.$transaction(...)` y entrega un repositorio ligado al mismo `TransactionClient`; si algo falla, Prisma revierte toda la petición.

## Por qué `prisma/` está fuera de `src/`

Es la ubicación convencional que usa Prisma CLI:

- `schema.prisma`: modelos, relaciones y restricciones únicas.
- `migrations/`: SQL versionado para crear las tablas.
- `dev.db`: SQLite local generado al iniciar; está ignorado por Git.

La carpeta no contiene reglas de negocio. Todo el código fuente ejecutable escrito para la tarea está en archivos `.ts` dentro de `src/`.

## Ejecutar

Requiere Node.js 20 o superior.

```bash
npm install
npm start
```

El API queda disponible en `http://localhost:3000`. Ejecute **Petición 1 → Petición 2 → Petición 3** desde Postman, Insomnia o PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/peticion1
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/peticion2
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/peticion3
```

Durante desarrollo:

```bash
npm run start:dev
```

## Verificar

```bash
npm run typecheck
npm run build
npm test
npm run test:unit
npm run test:e2e
npm run db:studio
```

Las pruebas comprueban precondiciones, respuestas HTTP 422, rollback real, ejecución completa, relaciones e idempotencia al repetir cada petición.

## Endpoints

- `GET /`
- `POST /api/peticion1`
- `POST /api/peticion2`
- `POST /api/peticion3`
- `GET /api/data/:entidad`
- `GET /api/stats`
- `DELETE /api/reset`

Los tres `POST` no reciben body porque la consigna define datos fijos. Esos datos están tipados y centralizados en `src/peticiones/domain/constants/datos-tarea.ts`; por eso no se agregan DTOs de entrada artificiales.

Los nombres de estudiantes, fechas, lugares y capacidades son constantes deterministas del prototipo: el PDF exige esos datos, pero no fija sus valores concretos.
