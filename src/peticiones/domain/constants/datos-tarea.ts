/**
 * Datos deterministas usados para demostrar la consigna.
 *
 * El PDF exige la carrera, las materias, el ciclo y cinco estudiantes. Los
 * nombres de estudiantes, fechas, lugares y capacidades son decisiones del
 * prototipo porque la consigna no fija valores concretos para esos campos.
 */
export const DATOS_TAREA = {
  carrera: 'Desarrollo de Software',
  ciclo: {
    periodo: '2026-2027',
    estado: 'Activo',
    fechaInicio: '2026-09-01',
    fechaFin: '2027-07-31',
  },
  materias: [
    {
      nombre: 'Programación 1',
      laboratorio: 'Lab. Informática A',
      capacidad: 30,
    },
    {
      nombre: 'Programación 2',
      laboratorio: 'Lab. Informática B',
      capacidad: 25,
    },
    {
      nombre: 'Base de Datos',
      laboratorio: 'Lab. Redes',
      capacidad: 20,
    },
  ],
  estudiantes: [
    { nombre: 'María García López', lugar: 'Aula A-101' },
    { nombre: 'Carlos Andrade Rivera', lugar: 'Aula A-102' },
    { nombre: 'Ana Martínez Solís', lugar: 'Aula B-201' },
    { nombre: 'Luis Fernández Cruz', lugar: 'Aula B-202' },
    { nombre: 'Sofía Ramírez Peña', lugar: 'Aula C-301' },
  ],
  estados: {
    carrera: 'Activa',
    matricula: 'Activa',
    asignacion: 'Asignado',
  },
} as const;
