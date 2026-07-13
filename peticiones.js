// ============================================================
// CÓDIGO PRINCIPAL DE LA TAREA
// Cada función corresponde a una petición del PDF.
// Las tres operaciones usan prisma.$transaction.
// ============================================================

const DATOS_TAREA = {
    carrera: 'Desarrollo de Software',
    ciclo: {
        periodo: '2026-2027',
        estado: 'Activo',
        fechaInicio: '2026-09-01',
        fechaFin: '2027-07-31'
    },
    materias: [
        { nombre: 'Programación 1', laboratorio: 'Lab. Informática A', capacidad: 30 },
        { nombre: 'Programación 2', laboratorio: 'Lab. Informática B', capacidad: 25 },
        { nombre: 'Base de Datos', laboratorio: 'Lab. Redes y Conectividad', capacidad: 20 }
    ],
    estudiantes: [
        { nombre: 'María García López', lugar: 'Aula A-101' },
        { nombre: 'Carlos Andrade Rivera', lugar: 'Aula A-102' },
        { nombre: 'Ana Martínez Solís', lugar: 'Aula B-201' },
        { nombre: 'Luis Fernández Cruz', lugar: 'Aula B-202' },
        { nombre: 'Sofía Ramírez Peña', lugar: 'Aula C-301' }
    ]
};

const pasoOk = (texto) => ({ tipo: 'check-ok', icono: '✅', texto });
const pasoError = (texto) => ({ tipo: 'check-fail', icono: '❌', texto });
const pasoResultado = (texto) => ({ tipo: 'result', icono: '🎉', texto });

// ------------------------------------------------------------
// PETICIÓN 1
// Carrera: Desarrollo de Software
// Materias: Programación 1, Programación 2 y Base de Datos
// ------------------------------------------------------------
async function ejecutarPeticion1(prisma) {
    const resultado = await prisma.$transaction(async (tx) => {
        const carreraPrevia = await tx.carrera.findUnique({
            where: { nombre: DATOS_TAREA.carrera }
        });

        // upsert crea el dato si falta y lo reutiliza si ya existe.
        const carrera = await tx.carrera.upsert({
            where: { nombre: DATOS_TAREA.carrera },
            update: { estado: 'Activa' },
            create: { nombre: DATOS_TAREA.carrera, estado: 'Activa' }
        });

        const materias = [];
        for (const datoMateria of DATOS_TAREA.materias) {
            const materia = await tx.materia.upsert({
                where: {
                    nombre_carreraId: {
                        nombre: datoMateria.nombre,
                        carreraId: carrera.id
                    }
                },
                update: { nombre: datoMateria.nombre },
                create: { nombre: datoMateria.nombre, carreraId: carrera.id }
            });
            materias.push(materia);
        }

        return { carrera, materias, carreraPrevia };
    });

    const accionCarrera = resultado.carreraPrevia
        ? 'La carrera ya existía y se reutilizó sin duplicarla.'
        : 'La carrera Desarrollo de Software fue creada.';

    return {
        exito: true,
        pasos: [
            pasoOk(accionCarrera),
            pasoOk('Se comprobaron las 3 materias asociadas a la carrera.'),
            pasoResultado('Petición 1 completada dentro de una transacción.')
        ],
        data: { carrera: resultado.carrera, materias: resultado.materias }
    };
}

// ------------------------------------------------------------
// PETICIÓN 2
// Valida la carrera y deja creados/activos el ciclo, los
// estudiantes y las matrículas con su lugar asignado.
// ------------------------------------------------------------
async function ejecutarPeticion2(prisma) {
    const resultado = await prisma.$transaction(async (tx) => {
        // Esta es la validación previa indicada por el PDF.
        const carrera = await tx.carrera.findUnique({
            where: { nombre: DATOS_TAREA.carrera }
        });

        if (!carrera) {
            return { carrera: null };
        }

        const ciclo = await tx.ciclo.upsert({
            where: { periodo: DATOS_TAREA.ciclo.periodo },
            update: DATOS_TAREA.ciclo,
            create: DATOS_TAREA.ciclo
        });

        const estudiantes = [];
        const matriculas = [];

        for (const datoEstudiante of DATOS_TAREA.estudiantes) {
            let estudiante = await tx.estudiante.findFirst({
                where: {
                    nombre: datoEstudiante.nombre,
                    carreraId: carrera.id
                },
                orderBy: { id: 'asc' }
            });

            if (!estudiante) {
                estudiante = await tx.estudiante.create({
                    data: { nombre: datoEstudiante.nombre, carreraId: carrera.id }
                });
            }

            const matricula = await tx.matricula.upsert({
                where: {
                    estudianteId_cicloId: {
                        estudianteId: estudiante.id,
                        cicloId: ciclo.id
                    }
                },
                update: { estado: 'Activa', lugar: datoEstudiante.lugar },
                create: {
                    estudianteId: estudiante.id,
                    cicloId: ciclo.id,
                    estado: 'Activa',
                    lugar: datoEstudiante.lugar
                }
            });

            estudiantes.push(estudiante);
            matriculas.push(matricula);
        }

        return { carrera, ciclo, estudiantes, matriculas };
    });

    if (!resultado.carrera) {
        return {
            exito: false,
            error: 'La carrera no existe. Ejecute primero la Petición 1.',
            validaciones: { carrera: false, estudiantes: false, matriculas: false },
            pasos: [
                pasoError('No existe la carrera Desarrollo de Software.'),
                pasoError('Petición 2 abortada sin guardar datos.')
            ]
        };
    }

    const validaciones = {
        carrera: Boolean(resultado.carrera),
        estudiantes: resultado.estudiantes.length === DATOS_TAREA.estudiantes.length,
        matriculas: resultado.matriculas.length === DATOS_TAREA.estudiantes.length
            && resultado.matriculas.every((matricula) => (
                matricula.estado === 'Activa' && Boolean(matricula.lugar)
            ))
    };

    return {
        exito: true,
        validaciones,
        pasos: [
            pasoOk('La carrera Desarrollo de Software existe.'),
            pasoOk('El ciclo 2026-2027 existe y está activo.'),
            pasoOk(`${resultado.estudiantes.length} estudiantes existen en la carrera.`),
            pasoOk(`${resultado.matriculas.length} matrículas están activas y tienen lugar.`),
            pasoResultado('Petición 2 completada dentro de una transacción.')
        ],
        data: resultado
    };
}

// ------------------------------------------------------------
// PETICIÓN 3
// Antes de asignar laboratorios valida el ciclo 2026-2027,
// sus matrículas activas y las materias de la misma carrera.
// ------------------------------------------------------------
async function ejecutarPeticion3(prisma) {
    const resultado = await prisma.$transaction(async (tx) => {
        const carrera = await tx.carrera.findUnique({
            where: { nombre: DATOS_TAREA.carrera }
        });
        const ciclo = await tx.ciclo.findUnique({
            where: { periodo: DATOS_TAREA.ciclo.periodo }
        });

        const materias = carrera
            ? await tx.materia.findMany({
                where: {
                    carreraId: carrera.id,
                    nombre: { in: DATOS_TAREA.materias.map((materia) => materia.nombre) }
                }
            })
            : [];

        const matriculasActivas = ciclo && carrera
            ? await tx.matricula.count({
                where: {
                    cicloId: ciclo.id,
                    estado: 'Activa',
                    estudiante: { carreraId: carrera.id }
                }
            })
            : 0;

        const validaciones = {
            ciclo: Boolean(ciclo && ciclo.estado === 'Activo'),
            matriculas: matriculasActivas > 0,
            materias: materias.length === DATOS_TAREA.materias.length
        };

        if (!validaciones.ciclo || !validaciones.matriculas || !validaciones.materias) {
            return { ciclo, materias, matriculasActivas, validaciones, asignaciones: [] };
        }

        const materiasPorNombre = new Map(
            materias.map((materia) => [materia.nombre, materia])
        );
        const asignaciones = [];

        for (const plan of DATOS_TAREA.materias) {
            const materia = materiasPorNombre.get(plan.nombre);
            const asignacion = await tx.asignacionLaboratorio.upsert({
                where: {
                    materiaId_cicloId: {
                        materiaId: materia.id,
                        cicloId: ciclo.id
                    }
                },
                update: {
                    laboratorio: plan.laboratorio,
                    capacidad: plan.capacidad,
                    estado: 'Asignado'
                },
                create: {
                    laboratorio: plan.laboratorio,
                    materiaId: materia.id,
                    cicloId: ciclo.id,
                    capacidad: plan.capacidad,
                    estado: 'Asignado'
                }
            });
            asignaciones.push(asignacion);
        }

        return { ciclo, materias, matriculasActivas, validaciones, asignaciones };
    });

    const pasos = [
        resultado.validaciones.ciclo
            ? pasoOk('El ciclo 2026-2027 existe y está activo.')
            : pasoError('El ciclo 2026-2027 no existe o no está activo.'),
        resultado.validaciones.matriculas
            ? pasoOk(`${resultado.matriculasActivas} matrículas activas pertenecen a ese ciclo.`)
            : pasoError('No existen matrículas activas para ese ciclo.'),
        resultado.validaciones.materias
            ? pasoOk('Existen las 3 materias de Desarrollo de Software.')
            : pasoError('No existen todas las materias de Desarrollo de Software.')
    ];

    const precondicionesCumplidas = Object.values(resultado.validaciones).every(Boolean);
    if (!precondicionesCumplidas) {
        pasos.push(pasoError('Petición 3 abortada sin guardar asignaciones.'));
        return {
            exito: false,
            error: 'No se cumplen las precondiciones de la Petición 3.',
            validaciones: resultado.validaciones,
            pasos
        };
    }

    pasos.push(pasoResultado(
        `${resultado.asignaciones.length} laboratorios asignados dentro de una transacción.`
    ));

    return {
        exito: true,
        validaciones: resultado.validaciones,
        pasos,
        data: resultado.asignaciones
    };
}

module.exports = {
    DATOS_TAREA,
    ejecutarPeticion1,
    ejecutarPeticion2,
    ejecutarPeticion3
};
