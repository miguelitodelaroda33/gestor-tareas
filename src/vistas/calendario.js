import dayjs from 'dayjs';
import { obtenerTareas } from '../api/tareasApi.js';
import { obtenerProyectos } from '../api/proyectosApi.js';

const calendario = document.getElementById('calendar-grid');
const tituloMes = document.getElementById('calendar-month');
let fechaCalendario = dayjs().startOf('month');

export async function actualizarCalendario() {
  const tareas = await obtenerTareas();
  const proyectos = await obtenerProyectos();
  tituloMes.textContent = fechaCalendario.format('MMMM YYYY');
  calendario.innerHTML = '';

  const primerDia = fechaCalendario.startOf('month');
  const desplazamiento = (primerDia.day() + 6) % 7;
  const diasDelMes = fechaCalendario.daysInMonth();
  const cantidadCeldas = Math.ceil((desplazamiento + diasDelMes) / 7) * 7;
  const hoy = dayjs().format('YYYY-MM-DD');

  for (let indice = 0; indice < cantidadCeldas; indice += 1) {
    const fecha = primerDia.subtract(desplazamiento, 'day').add(indice, 'day');
    const fechaClave = fecha.format('YYYY-MM-DD');
    const celda = document.createElement('div');
    celda.className = 'calendar-day';

    if (fecha.month() !== fechaCalendario.month()) {
      celda.classList.add('outside-month');
    }
    if (fechaClave === hoy) {
      celda.classList.add('today');
    }

    const numeroDia = document.createElement('span');
    numeroDia.className = 'day-number';
    numeroDia.textContent = fecha.format('D');
    celda.appendChild(numeroDia);

    const listaEventos = document.createElement('div');
    listaEventos.className = 'day-events';

    for (let indiceTarea = 0; indiceTarea < tareas.length; indiceTarea += 1) {
      const tarea = tareas[indiceTarea];
      if (tarea.fechaLimite && dayjs(tarea.fechaLimite).format('YYYY-MM-DD') === fechaClave) {
        const evento = document.createElement('span');
        evento.className = 'calendar-event task-event';
        if (tarea.prioridad === 'alta') {
          evento.classList.add('urgent-event');
        }
        evento.title = tarea.titulo;
        evento.textContent = tarea.titulo;
        listaEventos.appendChild(evento);
      }
    }

    for (let indiceProyecto = 0; indiceProyecto < proyectos.length; indiceProyecto += 1) {
      const proyecto = proyectos[indiceProyecto];
      let fechaProyecto = proyecto.fecha;
      if (!fechaProyecto) {
        fechaProyecto = proyecto.fechaCreacion;
      }
      if (!fechaProyecto) {
        fechaProyecto = proyecto.createdAt;
      }

      if (fechaProyecto && dayjs(fechaProyecto).format('YYYY-MM-DD') === fechaClave) {
        agregarEventoProyecto(listaEventos, proyecto.nombre);
      } else if (!fechaProyecto && fechaClave === hoy) {
        agregarEventoProyecto(listaEventos, proyecto.nombre);
      }
    }

    celda.appendChild(listaEventos);
    calendario.appendChild(celda);
  }
}

function agregarEventoProyecto(listaEventos, nombre) {
  const evento = document.createElement('span');
  evento.className = 'calendar-event project-event';
  evento.title = nombre;
  evento.textContent = `◆ ${nombre}`;
  listaEventos.appendChild(evento);
}

document.getElementById('calendar-prev').addEventListener('click', () => {
  fechaCalendario = fechaCalendario.subtract(1, 'month');
  actualizarCalendario();
});

document.getElementById('calendar-next').addEventListener('click', () => {
  fechaCalendario = fechaCalendario.add(1, 'month');
  actualizarCalendario();
});
