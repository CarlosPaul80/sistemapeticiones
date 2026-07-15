# Guía rápida de pruebas en Postman

Esta guía permite revisar el backend NestJS sin interfaz gráfica.

- Base URL: `http://localhost:3000`
- Inicio: `npm install` y luego `npm start`
- Los tres `POST` usan los datos fijos de la consigna y no necesitan body.

## 1. Comprobar que NestJS está activo

```http
GET http://localhost:3000/
```

La respuesta muestra las tecnologías, el orden del flujo, los endpoints y los archivos principales que debe revisar el profesor.

## 2. Reiniciar la demostración

```http
DELETE http://localhost:3000/api/reset
```

Respuesta esperada:

```json
{
  "exito": true,
  "mensaje": "Base de datos reiniciada correctamente"
}
```

## 3. Probar la precondición de Petición 2

Antes de crear la carrera:

```http
POST http://localhost:3000/api/peticion2
```

Debe responder HTTP `422` porque P1 todavía no se ejecutó. No debe escribir datos parciales.

## 4. Petición 1: carrera y materias

```http
POST http://localhost:3000/api/peticion1
```

Resultado esperado:

- Carrera: `Desarrollo de Software`.
- Materias: `Programación 1`, `Programación 2` y `Base de Datos`.
- HTTP `200` y `exito: true`.

La transacción está en `PrismaUnidadTrabajoAdapter` y las reglas están en `PeticionesService.ejecutarPeticion1`.

## 5. Probar la precondición de Petición 3

Después de P1, pero antes de P2:

```http
POST http://localhost:3000/api/peticion3
```

Debe responder HTTP `422`: las materias existen, pero todavía no hay ciclo ni matrículas activas.

## 6. Petición 2: ciclo, estudiantes y matrículas

```http
POST http://localhost:3000/api/peticion2
```

Resultado esperado:

- Ciclo `2026-2027` activo.
- 5 estudiantes asociados a la carrera.
- 5 matrículas activas con lugar asignado.
- HTTP `200` y `exito: true`.

## 7. Petición 3: laboratorios

```http
POST http://localhost:3000/api/peticion3
```

Asignaciones esperadas:

| Materia | Laboratorio | Capacidad |
|---|---|---:|
| Programación 1 | Lab. Informática A | 30 |
| Programación 2 | Lab. Informática B | 25 |
| Base de Datos | Lab. Redes | 20 |

## 8. Comprobar resultados

```http
GET http://localhost:3000/api/data/carreras
GET http://localhost:3000/api/data/materias
GET http://localhost:3000/api/data/ciclos
GET http://localhost:3000/api/data/estudiantes
GET http://localhost:3000/api/data/matriculas
GET http://localhost:3000/api/data/laboratorios
GET http://localhost:3000/api/stats
```

Conteos finales:

| Tabla | Cantidad |
|---|---:|
| Carrera | 1 |
| Materia | 3 |
| Ciclo | 1 |
| Estudiante | 5 |
| Matrícula | 5 |
| Asignación de laboratorio | 3 |

## 9. Probar idempotencia

Repita P1, P2 y P3. Los conteos deben permanecer iguales porque se reutilizan o actualizan los registros existentes.

## Verificación automática equivalente

```bash
npm test
```

La prueba E2E ejecuta este flujo, comprueba los errores `422`, las relaciones y la repetición sin duplicados.
