const URL_API = 'https://6b07eeb958419b87a438d992.mockapi.io';

export async function obtenerProyectos() {
  const respuesta = await fetch(`${URL_API}/proyectos`);
  const registros = await respuesta.json();
  const proyectos = [];

  for (let indice = 0; indice < registros.length; indice += 1) {
    if (registros[indice].tipo !== 'usuario') {
      proyectos.push(registros[indice]);
    }
  }

  return proyectos;
}

export async function obtenerProyectoPorId(id) {
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`);
  return await respuesta.json();
}

export async function eliminarProyecto(id) {
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'DELETE',
  });
  return await respuesta.json();
}

export async function crearProyecto(nuevoProyecto) {
  const respuesta = await fetch(`${URL_API}/proyectos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevoProyecto),
  });
  return await respuesta.json();
}

export async function actualizarProyectoCompleto(id, proyectoEditado) {
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(proyectoEditado),
  });
  return await respuesta.json();
}

export async function cambiarEstadoProyecto(id, activo) {
  try {
    await fetch(`${URL_API}/proyectos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: activo }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para cambiar el estado del proyecto:', error);
  }

  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activo: activo }),
  });
  return await respuesta.json();
}
