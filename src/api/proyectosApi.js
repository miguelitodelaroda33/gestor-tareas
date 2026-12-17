const URL_API = 'https://6b07eeb958419b87a438d992.mockapi.io';
const CLAVE_SESION = 'gestor-tareas-session';

function obtenerUsuarioActual() {
  return sessionStorage.getItem(CLAVE_SESION) || 'admin';
}

function perteneceAlUsuario(proyecto, usuarioActual) {
  if (usuarioActual === 'admin') {
    return proyecto.propietario === 'admin' || !proyecto.propietario;
  }
  return proyecto.propietario === usuarioActual;
}

async function obtenerProyectoPropio(id) {
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`);
  const proyecto = await respuesta.json();
  const usuarioActual = obtenerUsuarioActual();

  if (proyecto.tipo === 'usuario' || !perteneceAlUsuario(proyecto, usuarioActual)) {
    throw new Error('No tienes permiso para acceder a este proyecto.');
  }
  return proyecto;
}

export async function obtenerProyectos() {
  const respuesta = await fetch(`${URL_API}/proyectos`);
  const registros = await respuesta.json();
  const proyectos = [];
  const usuarioActual = obtenerUsuarioActual();

  for (let indice = 0; indice < registros.length; indice += 1) {
    const proyecto = registros[indice];
    if (proyecto.tipo !== 'usuario') {
      if (perteneceAlUsuario(proyecto, usuarioActual)) {
        proyectos.push(proyecto);
      }
    }
  }

  return proyectos;
}

export async function obtenerProyectoPorId(id) {
  return await obtenerProyectoPropio(id);
}

export async function eliminarProyecto(id) {
  await obtenerProyectoPropio(id);
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'DELETE',
  });
  return await respuesta.json();
}

export async function crearProyecto(nuevoProyecto) {
  const respuesta = await fetch(`${URL_API}/proyectos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...nuevoProyecto,
      propietario: obtenerUsuarioActual(),
    }),
  });
  return await respuesta.json();
}

export async function actualizarProyectoCompleto(id, proyectoEditado) {
  const proyectoActual = await obtenerProyectoPropio(id);
  const proyectoActualizado = {
    ...proyectoActual,
    ...proyectoEditado,
    propietario: proyectoActual.propietario || obtenerUsuarioActual(),
  };
  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(proyectoActualizado),
  });
  return await respuesta.json();
}

export async function cambiarEstadoProyecto(id, activo) {
  const proyectoActual = await obtenerProyectoPropio(id);
  const proyectoActualizado = {
    ...proyectoActual,
    activo: activo,
    propietario: proyectoActual.propietario || obtenerUsuarioActual(),
  };

  try {
    await fetch(`${URL_API}/proyectos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        activo: activo,
        propietario: proyectoActualizado.propietario,
      }),
    });
  } catch (error) {
    console.error('No se pudo enviar PATCH para cambiar el estado del proyecto:', error);
  }

  const respuesta = await fetch(`${URL_API}/proyectos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(proyectoActualizado),
  });
  return await respuesta.json();
}
