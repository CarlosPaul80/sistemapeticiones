# Diagramas del backend

## 1. Modelo relacional Prisma

```mermaid
erDiagram
    CARRERA ||--o{ MATERIA : contiene
    CARRERA ||--o{ ESTUDIANTE : agrupa
    ESTUDIANTE ||--o{ MATRICULA : realiza
    CICLO ||--o{ MATRICULA : recibe
    MATERIA ||--o{ ASIGNACION_LABORATORIO : obtiene
    CICLO ||--o{ ASIGNACION_LABORATORIO : organiza

    CARRERA {
        int id PK
        string nombre UK
        string estado
        datetime creadoEn
    }

    MATERIA {
        int id PK
        string nombre
        int carreraId FK
    }

    CICLO {
        int id PK
        string periodo UK
        string estado
        string fechaInicio
        string fechaFin
        datetime creadoEn
    }

    ESTUDIANTE {
        int id PK
        string nombre
        int carreraId FK
        datetime creadoEn
    }

    MATRICULA {
        int id PK
        int estudianteId FK
        int cicloId FK
        string estado
        string lugar
        datetime creadoEn
    }

    ASIGNACION_LABORATORIO {
        int id PK
        string laboratorio
        int materiaId FK
        int cicloId FK
        int capacidad
        string estado
        datetime creadoEn
    }
```

El archivo evaluable es [`prisma/schema.prisma`](./prisma/schema.prisma). Las restricciones compuestas evitan duplicar materias, matrículas y asignaciones.

## 2. Arquitectura hexagonal

```mermaid
flowchart LR
    HTTP[Cliente HTTP] --> C[PeticionesController]
    C --> IN[PeticionesUseCase]
    IN --> S[PeticionesService]
    S --> U[UnidadTrabajoPort]
    S --> R[RepositorioAcademicoPort]
    U -. implementación .-> UA[PrismaUnidadTrabajoAdapter]
    R -. implementación .-> RA[PrismaAcademicoRepository]
    UA --> PS[PrismaService]
    RA --> DB[(SQLite)]
    PS --> DB
```

Reglas de dependencia:

- `domain/` no importa NestJS ni Prisma.
- Los servicios de `application/` dependen de puertos; solo usan `@Injectable` para que Nest resuelva la inyección.
- Los controladores son adaptadores de entrada.
- Prisma aparece únicamente en adaptadores de salida e infraestructura.

## 3. Flujo transaccional de P1

```mermaid
flowchart TD
    A1[Iniciar unidad de trabajo] --> B1[Buscar carrera]
    B1 --> C1[Crear o reutilizar carrera]
    C1 --> D1[Asegurar las tres materias]
    D1 --> E1[Commit]
    C1 -. error .-> R1[Rollback]
    D1 -. error .-> R1
```

## 4. Flujo transaccional de P2

```mermaid
flowchart TD
    A2[Iniciar unidad de trabajo] --> B2{¿Existe la carrera?}
    B2 -->|No| R2[Finalizar sin escrituras y responder 422]
    B2 -->|Sí| C2[Crear o activar ciclo 2026-2027]
    C2 --> D2[Asegurar cinco estudiantes]
    D2 --> E2[Crear o activar matrículas con lugar]
    E2 --> F2[Commit]
    C2 -. error .-> X2[Rollback]
    D2 -. error .-> X2
    E2 -. error .-> X2
```

## 5. Flujo transaccional de P3

```mermaid
flowchart TD
    A3[Iniciar unidad de trabajo] --> B3{¿Ciclo activo?}
    B3 --> C3{¿Matrículas activas?}
    C3 --> D3{¿Existen las tres materias?}
    B3 -->|No| R3[Finalizar sin escrituras y responder 422]
    C3 -->|No| R3
    D3 -->|No| R3
    D3 -->|Sí| E3[Asignar tres laboratorios]
    E3 --> F3[Commit]
    E3 -. error .-> X3[Rollback]
```

## 6. Archivos clave

| Responsabilidad | Archivo |
|---|---|
| Reglas P1/P2/P3 | `src/peticiones/application/services/peticiones.service.ts` |
| Puerto de entrada | `src/peticiones/application/ports/in/peticiones.use-case.ts` |
| Puertos de salida | `src/peticiones/application/ports/out/` |
| Transacción Prisma | `src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts` |
| Consultas Prisma | `src/peticiones/adapters/out/prisma/prisma-academico.repository.ts` |
| Endpoints | `src/peticiones/adapters/in/http/peticiones.controller.ts` |
| Modelo relacional | `prisma/schema.prisma` |
