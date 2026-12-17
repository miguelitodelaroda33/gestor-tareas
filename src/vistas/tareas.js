import {
  obtenerTareas,
  obtenerTareaPorId,
  obtenerTareasCompletadas,
  obtenerTareasPendientes,
  obtenerTareasUrgentes,
  buscarTareas,
  eliminarTarea,
  crearTarea,
  actualizarTareaCompleta,
  cambiarEstadoTarea,
  marcarTareaUrgente,
} from '../api/tareasApi.js';
import { formatearFecha } from '../utilidades/fechas.js';
import { mostrarAviso, mostrarDialogo } from '../utilidades/notificaciones.js';

const listaTareas = document.getElementById('lista-tareas-items');
let vistaActual = 'todas';

function marcarBotonActivo(botonSeleccionado) {
  const botones = [
    document.getElementById('btn-todas'),
    document.getElementById('btn-pendientes'),
    document.getElementById('btn-completadas'),
    document.getElementById('btn-urgentes'),
  ];

  for (let indice = 0; indice < botones.length; indice += 1) {
    botones[indice].classList.remove('selected');
  }
  botonSeleccionado.classList.add('selected');
}

export async function recargarVistaActual(actualizarCalendario) {
  let tareas;
  if (vistaActual === 'pendientes') {
    tareas = await obtenerTareasPendientes();
    marcarBotonActivo(document.getElementById('btn-pendientes'));
  } else if (vistaActual === 'completadas') {
    tareas = await obtenerTareasCompletadas();
    marcarBotonActivo(document.getElementById('btn-completadas'));
  } else if (vistaActual === 'urgentes') {
    tareas = await obtenerTareasUrgentes();
    marcarBotonActivo(document.getElementById('btn-urgentes'));
  } else {
    tareas = await obtenerTareas();
    marcarBotonActivo(document.getElementById('btn-todas'));
  }
  pintarTareas(tareas, actualizarCalendario);
}

function pintarTareas(tareas, actualizarCalendario) {
  listaTareas.innerHTML = '';
  if (!Array.isArray(tareas) || tareas.length === 0) {
    listaTareas.innerHTML = '<p class="empty-state">No hay tareas en esta vista.</p>';
    return;
  }

  for (let indice = 0; indice < tareas.length; indice += 1) {
    const tarea = tareas[indice];
    const tarjeta = document.createElement('article');
    tarjeta.className = 'card task-card';
    if (tarea.completada) {
      tarjeta.classList.add('tarea-completada');
    }
    tarjeta.innerHTML = `
      <div class="task-copy">
        <strong class="task-title"></strong>
        <div class="task-details">
          <span class="badge-prioridad task-priority"></span>
          <span class="task-date"></span>
        </div>
      </div>
      <div class="actions">
        <button class="button-quiet btn-hecha" type="button"></button>
        <button class="button-quiet btn-urgente" type="button">Urgente</button>
        <button class="button-quiet btn-editar" type="button">Editar</button>
        <button class="button-danger btn-borrar" type="button" aria-label="Borrar tarea">×</button>
      </div>`;

    const tituloTarea = tarjeta.querySelector('.task-title');
    const prioridadTarea = tarjeta.querySelector('.task-priority');
    const botonCompletada = tarjeta.querySelector('.btn-hecha');
    tituloTarea.textContent = tarea.titulo;
    prioridadTarea.textContent = tarea.prioridad;
    tarjeta.querySelector('.task-date').textContent = formatearFecha(tarea.fechaLimite);

    if (tarea.completada) {
      tituloTarea.classList.add('completada');
      botonCompletada.textContent = 'Reabrir';
    } else {
      botonCompletada.textContent = 'Hecha';
    }

    if (tarea.prioridad === 'alta') {
      prioridadTarea.classList.add('prioridad-alta');
    } else if (tarea.prioridad === 'baja') {
      prioridadTarea.classList.add('prioridad-baja');
    } else if (tarea.prioridad === 'media') {
      prioridadTarea.classList.add('prioridad-media');
    }

    botonCompletada.addEventListener('click', async () => {
      await cambiarEstadoTarea(tarea.id, !tarea.completada);
      if (tarea.completada) {
        mostrarAviso('Tarea reabierta');
      } else {
        mostrarAviso('Tarea completada');
      }
      await recargarVistaActual(actualizarCalendario);
      await actualizarCalendario();
    });

    tarjeta.querySelector('.btn-urgente').addEventListener('click', async () => {
      await marcarTareaUrgente(tarea.id);
      mostrarAviso('Tarea marcada como urgente');
      await recargarVistaActual(actualizarCalendario);
      await actualizarCalendario();
    });

    tarjeta.querySelector('.btn-editar').addEventListener('click', async () => {
      const tareaCompleta = await obtenerTareaPorId(tarea.id);
      document.getElementById('tarea-id').value = tareaCompleta.id;
      document.getElementById('input-titulo').value = tareaCompleta.titulo;
      document.getElementById('select-prioridad').value = tareaCompleta.prioridad;
      document.getElementById('input-fecha').value = tareaCompleta.fechaLimite.split('T')[0];
      document.getElementById('btn-cancelar-edicion').classList.remove('hidden');
      document.getElementById('nav-crear-tarea').click();
      document.getElementById('input-titulo').focus();
    });

    tarjeta.querySelector('.btn-borrar').addEventListener('click', async () => {
      const alerta = await mostrarDialogo({
        title: '¿Eliminar tarea?',
        icon: 'warning',
        showCancelButton: true,
      });
      if (alerta.isConfirmed) {
        await eliminarTarea(tarea.id);
        mostrarAviso('Tarea eliminada');
        await recargarVistaActual(actualizarCalendario);
        await actualizarCalendario();
      }
    });

    listaTareas.appendChild(tarjeta);
  }
}

export function configurarTareas(actualizarCalendario) {
  const formulario = document.getElementById('form-tarea');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const id = document.getElementById('tarea-id').value;
    const datos = {
      titulo: document.getElementById('input-titulo').value,
      prioridad: document.getElementById('select-prioridad').value,
      fechaLimite: document.getElementById('input-fecha').value,
      completada: false,
    };

    if (!id) {
      await crearTarea(datos);
      mostrarAviso('Tarea creada');
    } else {
      await actualizarTareaCompleta(id, datos);
      mostrarAviso('Tarea actualizada');
    }

    formulario.reset();
    document.getElementById('tarea-id').value = '';
    document.getElementById('btn-cancelar-edicion').classList.add('hidden');
    await recargarVistaActual(actualizarCalendario);
    await actualizarCalendario();
  });

  document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
    formulario.reset();
    document.getElementById('tarea-id').value = '';
    document.getElementById('btn-cancelar-edicion').classList.add('hidden');
  });

  const filtros = [
    { id: 'btn-todas', vista: 'todas' },
    { id: 'btn-pendientes', vista: 'pendientes' },
    { id: 'btn-completadas', vista: 'completadas' },
    { id: 'btn-urgentes', vista: 'urgentes' },
  ];

  for (let indice = 0; indice < filtros.length; indice += 1) {
    document.getElementById(filtros[indice].id).addEventListener('click', () => {
      vistaActual = filtros[indice].vista;
      recargarVistaActual(actualizarCalendario);
    });
  }

  document.getElementById('input-buscar').addEventListener('input', async (evento) => {
    const texto = evento.target.value;
    if (!texto) {
      await recargarVistaActual(actualizarCalendario);
    } else {
      pintarTareas(await buscarTareas(texto), actualizarCalendario);
    }
  });
}
