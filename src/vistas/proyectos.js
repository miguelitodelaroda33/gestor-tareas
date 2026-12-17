import {
  obtenerProyectos,
  obtenerProyectoPorId,
  eliminarProyecto,
  crearProyecto,
  actualizarProyectoCompleto,
  cambiarEstadoProyecto,
} from '../api/proyectosApi.js';
import { mostrarAviso, mostrarDialogo } from '../utilidades/notificaciones.js';

const listaProyectos = document.getElementById('lista-proyectos');

export async function cargarProyectos(actualizarCalendario) {
  const proyectos = await obtenerProyectos();
  listaProyectos.innerHTML = '';
  if (!proyectos.length) {
    listaProyectos.innerHTML = '<p class="empty-state">Todavía no hay proyectos. Crea el primero.</p>';
  }

  for (let indice = 0; indice < proyectos.length; indice += 1) {
    const proyecto = proyectos[indice];
    const tarjeta = document.createElement('article');
    tarjeta.className = 'card project-card';
    tarjeta.innerHTML = `
      <div class="project-info">
        <span class="project-mark" aria-hidden="true"></span>
        <div>
          <strong class="project-name"></strong>
          <span class="badge-estado project-status"></span>
        </div>
      </div>
      <div class="actions">
        <button class="button-quiet btn-ver-proy" type="button">Ver</button>
        <button class="button-quiet btn-estado-proy" type="button"></button>
        <button class="button-quiet btn-editar-proy" type="button">Editar</button>
        <button class="button-danger btn-borrar-proy" type="button" aria-label="Borrar proyecto">×</button>
      </div>`;

    tarjeta.querySelector('.project-name').textContent = proyecto.nombre;
    const estadoProyecto = tarjeta.querySelector('.project-status');
    const botonEstado = tarjeta.querySelector('.btn-estado-proy');
    if (proyecto.activo) {
      estadoProyecto.textContent = 'Activo';
      botonEstado.textContent = 'Archivar';
    } else {
      estadoProyecto.classList.add('archivado');
      estadoProyecto.textContent = 'Archivado';
      botonEstado.textContent = 'Activar';
    }

    tarjeta.querySelector('.btn-ver-proy').addEventListener('click', async () => {
      const informacion = await obtenerProyectoPorId(proyecto.id);
      await mostrarDialogo({
        titleText: informacion.nombre,
        text: `ID: ${informacion.id} · ${informacion.activo ? 'Activo' : 'Archivado'}`,
      });
    });

    botonEstado.addEventListener('click', async () => {
      await cambiarEstadoProyecto(proyecto.id, !proyecto.activo);
      mostrarAviso('Proyecto actualizado');
      await cargarProyectos(actualizarCalendario);
      await actualizarCalendario();
    });

    tarjeta.querySelector('.btn-editar-proy').addEventListener('click', async () => {
      const resultado = await mostrarDialogo({
        title: 'Editar proyecto',
        input: 'text',
        inputValue: proyecto.nombre,
        showCancelButton: true,
      });
      if (resultado.value && resultado.value.trim() !== '') {
        await actualizarProyectoCompleto(proyecto.id, {
          nombre: resultado.value.trim(),
          activo: proyecto.activo,
        });
        mostrarAviso('Nombre cambiado');
        await cargarProyectos(actualizarCalendario);
        await actualizarCalendario();
      }
    });

    tarjeta.querySelector('.btn-borrar-proy').addEventListener('click', async () => {
      const alerta = await mostrarDialogo({
        title: '¿Borrar proyecto?',
        icon: 'warning',
        showCancelButton: true,
      });
      if (alerta.isConfirmed) {
        await eliminarProyecto(proyecto.id);
        mostrarAviso('Proyecto borrado');
        await cargarProyectos(actualizarCalendario);
        await actualizarCalendario();
      }
    });
    listaProyectos.appendChild(tarjeta);
  }
}

export function configurarFormularioProyecto(actualizarCalendario) {
  document.getElementById('form-proyecto').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const entrada = document.getElementById('input-proyecto');
    await crearProyecto({ nombre: entrada.value, activo: true });
    entrada.value = '';
    mostrarAviso('Proyecto creado');
    await cargarProyectos(actualizarCalendario);
    await actualizarCalendario();
  });
}
