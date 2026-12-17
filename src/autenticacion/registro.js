import { obtenerUsuarios, registrarUsuario } from '../api/usuariosApi.js';

const patronCorreo = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function validarYRegistrarUsuario(usuarioEntrada, correo, contrasena) {
  const usuario = usuarioEntrada.trim();

  if (/\s/.test(usuarioEntrada)) {
    throw new Error('El usuario no puede contener espacios.');
  }
  if (usuario.length < 3) {
    throw new Error('El usuario debe tener al menos 3 caracteres.');
  }
  if (usuario.toLowerCase() === 'admin') {
    throw new Error('Ese nombre de usuario está reservado.');
  }
  if (!correo || !patronCorreo.test(correo)) {
    throw new Error('Introduce un correo electrónico válido.');
  }
  if (contrasena.length < 6 || !/\p{L}/u.test(contrasena) || !/\d/.test(contrasena)) {
    throw new Error('La contraseña debe tener 6 caracteres, una letra y un número.');
  }

  const usuarios = await obtenerUsuarios();
  for (let indice = 0; indice < usuarios.length; indice += 1) {
    const usuarioGuardado = usuarios[indice].usuario;
    if (usuarioGuardado && usuarioGuardado.toLowerCase() === usuario.toLowerCase()) {
      throw new Error('Ese nombre de usuario ya está registrado.');
    }
  }

  for (let indice = 0; indice < usuarios.length; indice += 1) {
    const correoGuardado = usuarios[indice].email;
    if (correoGuardado && correoGuardado.toLowerCase() === correo.toLowerCase()) {
      throw new Error('Ese correo electrónico ya está registrado.');
    }
  }

  await registrarUsuario({
    usuario: usuario,
    email: correo,
    password: contrasena,
  });
  return usuario;
}
