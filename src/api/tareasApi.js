const URL_API = 'https://6b07eeb958419b87a438d992.mockapi.io';
const CLAVE_SESION = 'gestor-tareas-session';

function obtenerUsuarioActual() {
  return sessionStorage.getItem(CLAVE_SESION) || 'admin';
}

function filtrarTareasPorUsuario(tareas) {
  if (!Array.isArray(tareas)) {
    return [];
  }

  const usuarioActual = obtenerUsuarioActual();
  const tareasPropias = [];
  for (let indice = 0; indice < tareas.length; indice += 1) {
    const tarea = tareas[indice];
    if (usuarioActual === 'admin') {
      if (tarea.propietario === 'admin' || !tarea.propietario) {
        tareasPropias.push(tarea);
      }
    } else if (tarea.propietario === usuarioActual) {
      tareasPropias.push(tarea);
    }
  }
  return tareasPropias;
}

async function obtenerTareaPropia(id) {
  const respuesta = await fetch(`${URL_API}/tareas/${id}`);
  const tarea = await respuesta.json();
  const tareasPropias = filtrarTareasPorUsuario([tarea]);

  if (tareasPropias.length === 0) {
    throw new Error('No tienes permiso para acceder a esta tarea.');
  }
  return tarea;
}

export async function obtenerTareas() {
  const respuesta = await fetch(`${URL_API}/tareas`);
  return filtrarTareasPorUsuario(await respuesta.json());
}

export async function obtenerTareaPorId(id) {
  return await obtenerTareaPropia(id);
}

export async function obtenerTareasCompletadas() {
  const respuesta = await fetch(`${URL_API}/tareas?completada=true`);
  if (!respuesta.ok) {
    return [];
  }

  return filtrarTareasPorUsuario(await respuesta.json());
}

export async function obtenerTareasPendientes() {
  const respuesta = await fetch(`${URL_API}/tareas?completada=false`);
  if (!respuesta.ok) {
    return [];
  }

  return filtrarTareasPorUsuario(await respuesta.json());
}

export async function obtenerTareasUrgentes() {
  const respuesta = await fetch(`${URL_API}/tareas?prioridad=alta`);
  if (!respuesta.ok) {
    return [];
  }

  const datos = filtrarTareasPorUsuario(await respuesta.json());

  const tareasUrgentesPendientes = [];
  for (let indice = 0; indice < datos.length; indice += 1) {
    if (!datos[indice].completada) {
      tareasUrgentesPendientes.push(datos[indice]);
    }
  }
  return tareasUrgentesPendientes;
}

export async function buscarTareas(texto) {
  const respuesta = await fetch(`${URL_API}/tareas?titulo=${texto}`);
  if (!respuesta.ok) {
    return [];
  }

  return filtrarTareasPorUsuario(await respuesta.json());
}

export async function eliminarTarea(id) {
  await obtenerTareaPropia(id);
  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'DELETE',
  });
  return await respuesta.json();
}

export async function crearTarea(nuevaTarea) {
  const respuesta = await fetch(`${URL_API}/tareas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...nuevaTarea,
      propietario: obtenerUsuarioActual(),
    }),
  });
  return await respuesta.json();
}

export async function actualizarTareaCompleta(id, tareaEditada) {
  const tareaActual = await obtenerTareaPropia(id);
  const tareaActualizada = {
    ...tareaActual,
    ...tareaEditada,
    propietario: tareaActual.propietario || obtenerUsuarioActual(),
  };
  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tareaActualizada),
  });
  return await respuesta.json();
}

export async function cambiarEstadoTarea(id, estado) {
  const tareaActual = await obtenerTareaPropia(id);
  const tareaActualizada = {
    ...tareaActual,
    completada: estado,
    propietario: tareaActual.propietario || obtenerUsuarioActual(),
  };

  try {
    await fetch(`${URL_API}/tareas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        completada: estado,
        propietario: tareaActualizada.propietario,
      }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para cambiar el estado de la tarea:', error);
  }

  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tareaActualizada),
  });
  return await respuesta.json();
}

export async function marcarTareaUrgente(id) {
  const tareaActual = await obtenerTareaPropia(id);
  const tareaActualizada = {
    ...tareaActual,
    prioridad: 'alta',
    propietario: tareaActual.propietario || obtenerUsuarioActual(),
  };

  try {
    await fetch(`${URL_API}/tareas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prioridad: 'alta',
        propietario: tareaActualizada.propietario,
      }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para marcar la tarea como urgente:', error);
  }

  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tareaActualizada),
  });
  return await respuesta.json();
}
