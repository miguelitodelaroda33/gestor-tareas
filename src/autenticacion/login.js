import { obtenerUsuarios } from '../api/usuariosApi.js';
import { validarYRegistrarUsuario } from './registro.js';
import { mostrarAviso } from '../utilidades/notificaciones.js';

const CLAVE_SESION = 'gestor-tareas-session';
let modoAutenticacion = 'login';

export function comprobarSesionActiva() {
  return Boolean(sessionStorage.getItem(CLAVE_SESION));
}

export function mostrarLogin() {
  const loginVista = document.getElementById('login-view');
  const appVista = document.getElementById('app-view');
  const formulario = document.getElementById('auth-form');

  appVista.classList.add('hidden');
  loginVista.classList.remove('hidden');
  formulario.reset();
  modoAutenticacion = 'login';
  document.getElementById('auth-title').textContent = 'Bienvenido de nuevo';
  document.getElementById('auth-submit').textContent = 'Iniciar sesión';
  document.getElementById('auth-switch-prefix').textContent = '¿Nuevo por aquí?';
  document.getElementById('auth-switch').textContent = 'Crear una cuenta';
  document.getElementById('auth-email-field').classList.add('hidden');
  document.getElementById('auth-password').autocomplete = 'current-password';
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  mostrarLogin();
}

function mostrarError(mensaje) {
  document.getElementById('auth-message').textContent = mensaje;
  mostrarAviso(mensaje, true);
}

export function configurarAutenticacion(alIniciarSesion) {
  const formulario = document.getElementById('auth-form');
  const botonAlternar = document.getElementById('auth-switch');
  const campoCorreo = document.getElementById('auth-email-field');
  const entradaCorreo = document.getElementById('auth-email');
  const entradaContrasena = document.getElementById('auth-password');

  document.getElementById('logout-button').addEventListener('click', cerrarSesion);

  botonAlternar.addEventListener('click', () => {
    if (modoAutenticacion === 'login') {
      modoAutenticacion = 'registro';
      document.getElementById('auth-title').textContent = 'Crea tu cuenta';
      document.getElementById('auth-submit').textContent = 'Crear cuenta';
      document.getElementById('auth-switch-prefix').textContent = '¿Ya tienes cuenta?';
      botonAlternar.textContent = 'Inicia sesión';
      campoCorreo.classList.remove('hidden');
      entradaContrasena.autocomplete = 'new-password';
    } else {
      modoAutenticacion = 'login';
      document.getElementById('auth-title').textContent = 'Bienvenido de nuevo';
      document.getElementById('auth-submit').textContent = 'Iniciar sesión';
      document.getElementById('auth-switch-prefix').textContent = '¿Nuevo por aquí?';
      botonAlternar.textContent = 'Crear una cuenta';
      campoCorreo.classList.add('hidden');
      entradaContrasena.autocomplete = 'current-password';
    }
    document.getElementById('auth-message').textContent = '';
    entradaCorreo.value = '';
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const entradaUsuario = document.getElementById('auth-username').value;
    const identificador = entradaUsuario.trim();
    const contrasena = entradaContrasena.value;

    if (!identificador || !contrasena) {
      mostrarError('Completa usuario y contraseña.');
      return;
    }

    try {
      if (modoAutenticacion === 'registro') {
        const usuario = await validarYRegistrarUsuario(
          entradaUsuario,
          entradaCorreo.value,
          contrasena,
        );
        sessionStorage.setItem(CLAVE_SESION, usuario);
      } else if (identificador.toLowerCase() === 'admin' && contrasena === 'admin') {
        sessionStorage.setItem(CLAVE_SESION, 'admin');
      } else {
        const usuarios = await obtenerUsuarios();
        const identificadorNormalizado = identificador.toLowerCase();
        let usuarioEncontrado = null;

        for (let indice = 0; indice < usuarios.length; indice += 1) {
          const usuarioGuardado = usuarios[indice].usuario;
          const correoGuardado = usuarios[indice].email;
          const coincideUsuario = usuarioGuardado
            && usuarioGuardado.toLowerCase() === identificadorNormalizado;
          const coincideCorreo = correoGuardado
            && correoGuardado.toLowerCase() === identificadorNormalizado;

          if ((coincideUsuario || coincideCorreo) && usuarios[indice].password === contrasena) {
            usuarioEncontrado = usuarios[indice];
            break;
          }
        }

        if (!usuarioEncontrado) {
          mostrarError('Usuario, correo o contraseña incorrectos.');
          return;
        }
        sessionStorage.setItem(CLAVE_SESION, usuarioEncontrado.usuario);
      }

      document.getElementById('auth-message').textContent = '';
      alIniciarSesion();
    } catch (error) {
      console.error('Error durante la autenticación con MockAPI:', error);
      if (error instanceof Error && error.message !== 'Failed to fetch') {
        mostrarError(error.message);
      } else {
        mostrarError('No se pudo completar la autenticación. Comprueba tu conexión e inténtalo de nuevo.');
      }
    }
  });
}
