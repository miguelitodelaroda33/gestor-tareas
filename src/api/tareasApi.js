const URL_API = 'https://6b07eeb958419b87a438d992.mockapi.io';

export async function obtenerTareas() {
  const respuesta = await fetch(`${URL_API}/tareas`);
  return await respuesta.json();
}

export async function obtenerTareaPorId(id) {
  const respuesta = await fetch(`${URL_API}/tareas/${id}`);
  return await respuesta.json();
}

export async function obtenerTareasCompletadas() {
  const respuesta = await fetch(`${URL_API}/tareas?completada=true`);
  if (!respuesta.ok) {
    return [];
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    return [];
  }
  return datos;
}

export async function obtenerTareasPendientes() {
  const respuesta = await fetch(`${URL_API}/tareas?completada=false`);
  if (!respuesta.ok) {
    return [];
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    return [];
  }
  return datos;
}

export async function obtenerTareasUrgentes() {
  const respuesta = await fetch(`${URL_API}/tareas?prioridad=alta`);
  if (!respuesta.ok) {
    return [];
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    return [];
  }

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

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    return [];
  }
  return datos;
}

export async function eliminarTarea(id) {
  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'DELETE',
  });
  return await respuesta.json();
}

export async function crearTarea(nuevaTarea) {
  const respuesta = await fetch(`${URL_API}/tareas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevaTarea),
  });
  return await respuesta.json();
}

export async function actualizarTareaCompleta(id, tareaEditada) {
  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tareaEditada),
  });
  return await respuesta.json();
}

export async function cambiarEstadoTarea(id, estado) {
  try {
    await fetch(`${URL_API}/tareas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completada: estado }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para cambiar el estado de la tarea:', error);
  }

  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completada: estado }),
  });
  return await respuesta.json();
}

export async function marcarTareaUrgente(id) {
  try {
    await fetch(`${URL_API}/tareas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prioridad: 'alta' }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para marcar la tarea como urgente:', error);
  }

  const respuesta = await fetch(`${URL_API}/tareas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prioridad: 'alta' }),
  });
  return await respuesta.json();
}
