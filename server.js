const express = require('express');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const {
    ejecutarPeticion1,
    ejecutarPeticion2,
    ejecutarPeticion3
} = require('./peticiones');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Las tres rutas de la tarea. La lógica y las transacciones están en peticiones.js.
function rutaPeticion(nombre, ejecutar) {
    return async (_req, res) => {
        try {
            const resultado = await ejecutar(prisma);
            const estadoHttp = resultado.exito ? 200 : 422;
            res.status(estadoHttp).json(resultado);
        } catch (error) {
            console.error(`${nombre}:`, error);
            res.status(500).json({
                exito: false,
                error: 'Error interno al ejecutar la petición',
                pasos: [{ tipo: 'check-fail', icono: '❌', texto: error.message }]
            });
        }
    };
}

app.post('/api/peticion1', rutaPeticion('Petición 1', ejecutarPeticion1));
app.post('/api/peticion2', rutaPeticion('Petición 2', ejecutarPeticion2));
app.post('/api/peticion3', rutaPeticion('Petición 3', ejecutarPeticion3));

// Consultas usadas únicamente para mostrar los resultados en la interfaz.
const consultas = {
    carreras: () => prisma.carrera.findMany({
        include: { materias: true },
        orderBy: { id: 'asc' }
    }),
    materias: () => prisma.materia.findMany({
        include: { carrera: true },
        orderBy: { id: 'asc' }
    }),
    ciclos: () => prisma.ciclo.findMany({ orderBy: { id: 'asc' } }),
    estudiantes: () => prisma.estudiante.findMany({
        include: { carrera: true },
        orderBy: { id: 'asc' }
    }),
    matriculas: () => prisma.matricula.findMany({
        include: { estudiante: true, ciclo: true },
        orderBy: { id: 'asc' }
    }),
    laboratorios: () => prisma.asignacionLaboratorio.findMany({
        include: { materia: true, ciclo: true },
        orderBy: { id: 'asc' }
    })
};

app.get('/api/data/:entidad', async (req, res) => {
    const consultar = consultas[req.params.entidad];
    if (!consultar) {
        return res.status(404).json({ error: 'Entidad no encontrada' });
    }

    try {
        res.json(await consultar());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/stats', async (_req, res) => {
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

// Herramienta local para repetir la demostración desde una base vacía.
app.delete('/api/reset', async (_req, res) => {
    try {
        await prisma.$transaction([
            prisma.asignacionLaboratorio.deleteMany(),
            prisma.matricula.deleteMany(),
            prisma.estudiante.deleteMany(),
            prisma.ciclo.deleteMany(),
            prisma.materia.deleteMany(),
            prisma.carrera.deleteMany()
        ]);
        res.json({ exito: true, mensaje: 'Base de datos reiniciada correctamente' });
    } catch (error) {
        res.status(500).json({ exito: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log('Código de la tarea: peticiones.js');
    console.log('Modelo de datos: prisma/schema.prisma');
});

async function cerrar() {
    await prisma.$disconnect();
    process.exit();
}

process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
