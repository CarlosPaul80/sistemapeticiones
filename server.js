// ============================================
// SERVIDOR EXPRESS — Sistema de Gestión Académica
// ============================================
const express = require('express');
const cors = require('cors');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// UTILIDADES
// ============================================
function logServer(msg) {
    const ts = new Date().toLocaleTimeString('es-ES');
    console.log(`[${ts}] ${msg}`);
}

// ============================================
// GET /api/stats — Estadísticas del dashboard
// ============================================
app.get('/api/stats', async (req, res) => {
    try {
        const [carreras, materias, estudiantes, labs] = await Promise.all([
            prisma.carrera.count(),
            prisma.materia.count(),
            prisma.estudiante.count(),
            prisma.asignacionLaboratorio.count()
        ]);
        res.json({ carreras, materias, estudiantes, labs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// GET /api/data/:entidad — Consultar datos
// ============================================
app.get('/api/data/carreras', async (req, res) => {
    try {
        const data = await prisma.carrera.findMany({ include: { materias: true } });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/data/materias', async (req, res) => {
    try {
        const data = await prisma.materia.findMany({ include: { carrera: true } });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/data/ciclos', async (req, res) => {
    try {
        const data = await prisma.ciclo.findMany();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/data/estudiantes', async (req, res) => {
    try {
        const data = await prisma.estudiante.findMany({ include: { carrera: true } });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/data/matriculas', async (req, res) => {
    try {
        const data = await prisma.matricula.findMany({
            include: { estudiante: true, ciclo: true }
        });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/data/laboratorios', async (req, res) => {
    try {
        const data = await prisma.asignacionLaboratorio.findMany({
            include: { materia: true, ciclo: true }
        });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// POST /api/peticion1 — Registro de Carrera y Materias
// ============================================
app.post('/api/peticion1', async (req, res) => {
    const pasos = [];
    try {
        logServer('Petición 1 iniciada');

        // Paso 1: Verificar si la carrera ya existe
        const existente = await prisma.carrera.findUnique({
            where: { nombre: 'Desarrollo de Software' }
        });

        if (existente) {
            pasos.push({ tipo: 'check-fail', icono: '⚠️', texto: `La carrera "Desarrollo de Software" ya existe (ID: ${existente.id})` });
            return res.json({ exito: false, pasos, error: 'La carrera ya existe' });
        }

        pasos.push({ tipo: 'check-ok', icono: '✅', texto: 'Carrera no existe en la base de datos. Se procede a crear.' });

        // Paso 2: Crear la carrera con sus materias (transacción)
        const resultado = await prisma.$transaction(async (tx) => {
            const carrera = await tx.carrera.create({
                data: {
                    nombre: 'Desarrollo de Software',
                    estado: 'Activa'
                }
            });

            pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Carrera creada con ID: ${carrera.id}` });

            const nombresMaterias = ['Programación 1', 'Programación 2', 'Base de Datos'];
            const materias = [];

            for (const nombre of nombresMaterias) {
                const materia = await tx.materia.create({
                    data: { nombre, carreraId: carrera.id }
                });
                materias.push(materia);
                pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Materia "${nombre}" registrada (ID: ${materia.id})` });
            }

            return { carrera, materias };
        });

        pasos.push({
            tipo: 'result', icono: '🎉',
            texto: `Carrera registrada con ${resultado.materias.length} materias. Datos persistidos en SQLite.`
        });

        logServer('Petición 1 completada exitosamente');
        res.json({ exito: true, pasos, data: resultado });

    } catch (error) {
        logServer(`Error en Petición 1: ${error.message}`);
        pasos.push({ tipo: 'check-fail', icono: '❌', texto: `Error: ${error.message}` });
        res.status(500).json({ exito: false, pasos, error: error.message });
    }
});

// ============================================
// POST /api/peticion2 — Ciclo, Estudiantes, Matrículas
// ============================================
app.post('/api/peticion2', async (req, res) => {
    const pasos = [];
    try {
        logServer('Petición 2 iniciada');

        // Paso 1: Verificar que existe la carrera
        const carrera = await prisma.carrera.findFirst({
            where: { nombre: 'Desarrollo de Software' }
        });

        if (!carrera) {
            pasos.push({ tipo: 'check-fail', icono: '❌', texto: 'No existe la carrera "Desarrollo de Software". Ejecute la Petición 1 primero.' });
            return res.json({ exito: false, pasos, error: 'Carrera no existe', validaciones: { carrera: false } });
        }
        pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Carrera encontrada: "${carrera.nombre}" (ID: ${carrera.id})` });

        // Paso 2: Verificar si el ciclo ya existe
        const cicloExistente = await prisma.ciclo.findUnique({
            where: { periodo: '2026-2027' }
        });

        if (cicloExistente) {
            pasos.push({ tipo: 'check-fail', icono: '⚠️', texto: `El ciclo 2026-2027 ya existe (ID: ${cicloExistente.id})` });
            return res.json({ exito: false, pasos, error: 'Ciclo ya existe' });
        }

        // Transacción: crear ciclo, estudiantes y matrículas
        const resultado = await prisma.$transaction(async (tx) => {
            // Crear ciclo
            const ciclo = await tx.ciclo.create({
                data: {
                    periodo: '2026-2027',
                    estado: 'Activo',
                    fechaInicio: '2026-09-01',
                    fechaFin: '2027-07-31'
                }
            });
            pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Ciclo 2026-2027 creado y activado (ID: ${ciclo.id})` });

            // Crear estudiantes
            const nombresEstudiantes = [
                'María García López',
                'Carlos Andrade Rivera',
                'Ana Martínez Solís',
                'Luis Fernández Cruz',
                'Sofía Ramírez Peña'
            ];

            const estudiantes = [];
            for (const nombre of nombresEstudiantes) {
                const est = await tx.estudiante.create({
                    data: { nombre, carreraId: carrera.id }
                });
                estudiantes.push(est);
                pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Estudiante "${nombre}" registrado (ID: ${est.id})` });
            }

            // Crear matrículas con asignación de lugar
            const lugares = ['Aula A-101', 'Aula A-102', 'Aula B-201', 'Aula B-202', 'Aula C-301'];
            const matriculas = [];

            for (let i = 0; i < estudiantes.length; i++) {
                const mat = await tx.matricula.create({
                    data: {
                        estudianteId: estudiantes[i].id,
                        cicloId: ciclo.id,
                        estado: 'Activa',
                        lugar: lugares[i % lugares.length]
                    }
                });
                matriculas.push(mat);
                pasos.push({
                    tipo: 'check-ok', icono: '✅',
                    texto: `Matrícula #${mat.id} creada — ${nombresEstudiantes[i]} → ${lugares[i % lugares.length]}`
                });
            }

            return { ciclo, estudiantes, matriculas };
        });

        pasos.push({
            tipo: 'result', icono: '🎉',
            texto: `Ciclo 2026-2027 activo, ${resultado.estudiantes.length} estudiantes matriculados con lugar asignado. Datos persistidos en SQLite.`
        });

        logServer('Petición 2 completada exitosamente');
        res.json({
            exito: true, pasos, data: resultado,
            validaciones: { carrera: true, estudiantes: true, matriculas: true }
        });

    } catch (error) {
        logServer(`Error en Petición 2: ${error.message}`);
        pasos.push({ tipo: 'check-fail', icono: '❌', texto: `Error: ${error.message}` });
        res.status(500).json({ exito: false, pasos, error: error.message });
    }
});

// ============================================
// POST /api/peticion3 — Asignación de Laboratorios
// ============================================
app.post('/api/peticion3', async (req, res) => {
    const pasos = [];
    const validaciones = { ciclo: false, matriculas: false, materias: false };

    try {
        logServer('Petición 3 iniciada');

        // Paso 1: Verificar ciclo activo
        const ciclo = await prisma.ciclo.findFirst({
            where: { estado: 'Activo' }
        });

        if (!ciclo) {
            pasos.push({ tipo: 'check-fail', icono: '❌', texto: 'No existe un ciclo activo. Ejecute la Petición 2 primero.' });
        } else {
            validaciones.ciclo = true;
            pasos.push({ tipo: 'check-ok', icono: '✅', texto: `Ciclo activo encontrado: "${ciclo.periodo}" (ID: ${ciclo.id})` });
        }

        // Paso 2: Verificar matrículas activas
        const matriculasActivas = await prisma.matricula.count({
            where: { estado: 'Activa' }
        });

        if (matriculasActivas === 0) {
            pasos.push({ tipo: 'check-fail', icono: '❌', texto: 'No existen matrículas activas. Ejecute la Petición 2 primero.' });
        } else {
            validaciones.matriculas = true;
            pasos.push({ tipo: 'check-ok', icono: '✅', texto: `${matriculasActivas} matrículas activas encontradas` });
        }

        // Paso 3: Verificar materias
        const materias = await prisma.materia.findMany();

        if (materias.length === 0) {
            pasos.push({ tipo: 'check-fail', icono: '❌', texto: 'No existen materias registradas. Ejecute la Petición 1 primero.' });
        } else {
            validaciones.materias = true;
            pasos.push({
                tipo: 'check-ok', icono: '✅',
                texto: `${materias.length} materias encontradas: ${materias.map(m => m.nombre).join(', ')}`
            });
        }

        // Si alguna validación falla, abortar
        if (!validaciones.ciclo || !validaciones.matriculas || !validaciones.materias) {
            pasos.push({ tipo: 'check-fail', icono: '🚫', texto: 'ABORTADO: No se cumplen las precondiciones necesarias.' });
            return res.json({ exito: false, pasos, validaciones, error: 'Precondiciones no cumplidas' });
        }

        // Verificar si ya existen asignaciones
        const asignExistente = await prisma.asignacionLaboratorio.findFirst({
            where: { cicloId: ciclo.id }
        });

        if (asignExistente) {
            pasos.push({ tipo: 'check-fail', icono: '⚠️', texto: 'Ya existen asignaciones de laboratorio para este ciclo.' });
            return res.json({ exito: false, pasos, validaciones, error: 'Asignaciones ya existen' });
        }

        // Crear asignaciones de laboratorio
        const labNames = ['Lab. Informática A', 'Lab. Informática B', 'Lab. Redes y Conectividad'];
        const capacidades = [30, 25, 20];

        const resultado = await prisma.$transaction(async (tx) => {
            const asignaciones = [];
            for (let i = 0; i < materias.length; i++) {
                const asig = await tx.asignacionLaboratorio.create({
                    data: {
                        laboratorio: labNames[i % labNames.length],
                        materiaId: materias[i].id,
                        cicloId: ciclo.id,
                        capacidad: capacidades[i % capacidades.length],
                        estado: 'Asignado'
                    }
                });
                asignaciones.push(asig);
                pasos.push({
                    tipo: 'check-ok', icono: '✅',
                    texto: `Laboratorio "${labNames[i % labNames.length]}" asignado a "${materias[i].nombre}" (Capacidad: ${capacidades[i % capacidades.length]})`
                });
            }
            return asignaciones;
        });

        pasos.push({
            tipo: 'result', icono: '🎉',
            texto: `${resultado.length} laboratorios asignados exitosamente para el ciclo ${ciclo.periodo}. Datos persistidos en SQLite.`
        });

        logServer('Petición 3 completada exitosamente');
        res.json({ exito: true, pasos, validaciones, data: resultado });

    } catch (error) {
        logServer(`Error en Petición 3: ${error.message}`);
        pasos.push({ tipo: 'check-fail', icono: '❌', texto: `Error: ${error.message}` });
        res.status(500).json({ exito: false, pasos, validaciones, error: error.message });
    }
});

// ============================================
// DELETE /api/reset — Reiniciar la base de datos
// ============================================
app.delete('/api/reset', async (req, res) => {
    try {
        await prisma.$transaction([
            prisma.asignacionLaboratorio.deleteMany(),
            prisma.matricula.deleteMany(),
            prisma.estudiante.deleteMany(),
            prisma.ciclo.deleteMany(),
            prisma.materia.deleteMany(),
            prisma.carrera.deleteMany()
        ]);
        logServer('Base de datos reiniciada');
        res.json({ exito: true, mensaje: 'Base de datos reiniciada correctamente' });
    } catch (error) {
        res.status(500).json({ exito: false, error: error.message });
    }
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📦 Base de datos: SQLite (prisma/dev.db)`);
    console.log(`📂 Frontend: /public\n`);
});

// Manejar cierre limpio
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit();
});
