const URL_API = 'https://6b07eeb958419b87a438d992.mockapi.io';

export async function obtenerUsuarios() {
  const respuesta = await fetch(`${URL_API}/proyectos`);
  const registros = await respuesta.json();
  const usuarios = [];

  for (let indice = 0; indice < registros.length; indice += 1) {
    if (registros[indice].tipo === 'usuario') {
      usuarios.push(registros[indice]);
    }
  }

  return usuarios;
}

export async function registrarUsuario(datosUsuario) {
  const respuesta = await fetch(`${URL_API}/proyectos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tipo: 'usuario',
      usuario: datosUsuario.usuario,
      email: datosUsuario.email,
      password: datosUsuario.password,
    }),
  });

  if (!respuesta.ok) {
    throw new Error('MockAPI rechazó el registro del usuario.');
  }
  return await respuesta.json();
}
