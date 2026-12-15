import dayjs from 'dayjs';
import 'dayjs/locale/es';
import Swal from 'sweetalert2';
import {
  obtenerTareas,
  obtenerTareaPorId,
  obtenerTareasCompletadas,
  obtenerTareasPendientes,
  obtenerTareasUrgentes,
  buscarTareas,
  eliminarTarea,
  obtenerUsuarios,
  obtenerProyectos,
  obtenerProyectoPorId,
  eliminarProyecto,
  crearTarea,
  actualizarTareaCompleta,
  cambiarEstadoTarea,
  marcarTareaUrgente,
  crearProyecto,
  registrarUsuario,
  actualizarProyectoCompleto,
  cambiarEstadoProyecto,
} from './services/api.js';
import { formatearFecha, mostrarAviso } from './utils/helpers.js';

const STORAGE_SESSION = 'gestor-tareas-session';
dayjs.locale('es');
localStorage.removeItem('gestor-tareas-users');
localStorage.removeItem('gestor-tareas-session');

const loginView = document.getElementById('login-view');
const appView = document.getElementById('app-view');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubmit = document.getElementById('auth-submit');
const authSwitch = document.getElementById('auth-switch');
const authSwitchPrefix = document.getElementById('auth-switch-prefix');
const authMessage = document.getElementById('auth-message');
const authUsername = document.getElementById('auth-username');
const authEmailField = document.getElementById('auth-email-field');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const currentUser = document.getElementById('current-user');
const listaProyectos = document.getElementById('lista-proyectos');
const listaTareas = document.getElementById('lista-tareas-items');
const navCrearProyecto = document.getElementById('nav-crear-proyecto');
const navListaProyectos = document.getElementById('nav-lista-proyectos');
const navCrearTarea = document.getElementById('nav-crear-tarea');
const navListaTareas = document.getElementById('nav-lista-tareas');
const navCalendario = document.getElementById('nav-calendario');
const seccionCrearProyecto = document.getElementById('crear-proyecto');
const seccionListaProyectos = document.getElementById('lista-proyectos-vista');
const seccionCrearTarea = document.getElementById('crear-tarea');
const seccionListaTareas = document.getElementById('lista-tareas');
const seccionCalendario = document.getElementById('calendario');
const formProyecto = document.getElementById('form-proyecto');
const formTarea = document.getElementById('form-tarea');
const btnTodas = document.getElementById('btn-todas');
const btnPendientes = document.getElementById('btn-pendientes');
const btnCompletadas = document.getElementById('btn-completadas');
const btnUrgentes = document.getElementById('btn-urgentes');
const calendarGrid = document.getElementById('calendar-grid');
const calendarMonth = document.getElementById('calendar-month');
let vistaActual = 'todas';
let authMode = 'login';
let calendarDate = dayjs().startOf('month');

function showApp() {
  loginView.classList.add('hidden');
  appView.classList.remove('hidden');
  navCrearProyecto.classList.add('active');
  navListaProyectos.classList.remove('active');
  navCrearTarea.classList.remove('active');
  navListaTareas.classList.remove('active');
  navCalendario.classList.remove('active');
  seccionCrearProyecto.classList.remove('hidden');
  seccionListaProyectos.classList.add('hidden');
  seccionCrearTarea.classList.add('hidden');
  seccionListaTareas.classList.add('hidden');
  seccionCalendario.classList.add('hidden');
  currentUser.textContent = sessionStorage.getItem(STORAGE_SESSION) || 'admin';
  cargarProyectos();
  recargarVistaActual();
  actualizarCalendario();
}

function showLogin() {
  appView.classList.add('hidden');
  loginView.classList.remove('hidden');
  authForm.reset();
  authMode = 'login';
  authTitle.textContent = 'Bienvenido de nuevo';
  authSubmit.textContent = 'Iniciar sesión';
  authSwitchPrefix.textContent = '¿Nuevo por aquí?';
  authSwitch.textContent = 'Crear una cuenta';
  authEmailField.classList.add('hidden');
  authPassword.autocomplete = 'current-password';
}

if (sessionStorage.getItem(STORAGE_SESSION)) showApp();
else showLogin();

document.getElementById('logout-button').addEventListener('click', () => {
  sessionStorage.removeItem(STORAGE_SESSION);
  showLogin();
});

authSwitch.addEventListener('click', () => {
  if (authMode === 'login') {
    authMode = 'register';
    authTitle.textContent = 'Crea tu cuenta';
    authSubmit.textContent = 'Crear cuenta';
    authSwitchPrefix.textContent = '¿Ya tienes cuenta?';
    authSwitch.textContent = 'Inicia sesión';
    authEmailField.classList.remove('hidden');
    authPassword.autocomplete = 'new-password';
  } else {
    authMode = 'login';
    authTitle.textContent = 'Bienvenido de nuevo';
    authSubmit.textContent = 'Iniciar sesión';
    authSwitchPrefix.textContent = '¿Nuevo por aquí?';
    authSwitch.textContent = 'Crear una cuenta';
    authEmailField.classList.add('hidden');
    authPassword.autocomplete = 'current-password';
  }
  authMessage.textContent = '';
  authEmail.value = '';
});

function mostrarErrorAuth(message) {
  authMessage.textContent = message;
  mostrarAviso(message, true);
}

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const usernameInput = authUsername.value;
  const identifier = usernameInput.trim();
  const password = authPassword.value;
  if (!identifier || !password) {
    mostrarErrorAuth('Completa usuario y contraseña.');
    return;
  }

  try {
    if (authMode === 'register') {
      const username = identifier;
      const email = authEmail.value;
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (/\s/.test(usernameInput)) {
        mostrarErrorAuth('El usuario no puede contener espacios.');
        return;
      }
      if (username.length < 3) {
        mostrarErrorAuth('El usuario debe tener al menos 3 caracteres.');
        return;
      }
      if (username.toLowerCase() === 'admin') {
        mostrarErrorAuth('Ese nombre de usuario está reservado.');
        return;
      }
      if (!email || !emailPattern.test(email)) {
        mostrarErrorAuth('Introduce un correo electrónico válido.');
        return;
      }
      if (password.length < 6 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
        mostrarErrorAuth('La contraseña debe tener 6 caracteres, una letra y un número.');
        return;
      }

      const users = await obtenerUsuarios();
      for (let i = 0; i < users.length; i += 1) {
        const savedUsername = users[i].usuario;
        if (savedUsername && savedUsername.toLowerCase() === username.toLowerCase()) {
          mostrarErrorAuth('Ese nombre de usuario ya está registrado.');
          return;
        }
      }
      for (let i = 0; i < users.length; i += 1) {
        const savedEmail = users[i].email;
        if (savedEmail && savedEmail.toLowerCase() === email.toLowerCase()) {
          mostrarErrorAuth('Ese correo electrónico ya está registrado.');
          return;
        }
      }

      const newUser = {
        usuario: username,
        email: email,
        password: password,
      };
      await registrarUsuario(newUser);
      sessionStorage.setItem(STORAGE_SESSION, username);
    } else if (identifier.toLowerCase() === 'admin' && password === 'admin') {
      sessionStorage.setItem(STORAGE_SESSION, 'admin');
    } else {
      const users = await obtenerUsuarios();
      const normalizedIdentifier = identifier.toLowerCase();
      let user = null;
      for (let i = 0; i < users.length; i += 1) {
        const savedUsername = users[i].usuario;
        const savedEmail = users[i].email;
        if (
          ((savedUsername && savedUsername.toLowerCase() === normalizedIdentifier)
            || (savedEmail && savedEmail.toLowerCase() === normalizedIdentifier))
          && users[i].password === password
        ) {
          user = users[i];
          break;
        }
      }
      if (!user) {
        mostrarErrorAuth('Usuario, correo o contraseña incorrectos.');
        return;
      }
      sessionStorage.setItem(STORAGE_SESSION, user.usuario);
    }

    authMessage.textContent = '';
    showApp();
  } catch (error) {
    console.error('Error durante la autenticación con MockAPI:', error);
    mostrarErrorAuth('No se pudo completar la autenticación. Comprueba tu conexión e inténtalo de nuevo.');
  }
});

navCrearProyecto.addEventListener('click', () => {
  navCrearProyecto.classList.add('active');
  navListaProyectos.classList.remove('active');
  navCrearTarea.classList.remove('active');
  navListaTareas.classList.remove('active');
  navCalendario.classList.remove('active');
  seccionCrearProyecto.classList.remove('hidden');
  seccionListaProyectos.classList.add('hidden');
  seccionCrearTarea.classList.add('hidden');
  seccionListaTareas.classList.add('hidden');
  seccionCalendario.classList.add('hidden');
});

navListaProyectos.addEventListener('click', () => {
  navCrearProyecto.classList.remove('active');
  navListaProyectos.classList.add('active');
  navCrearTarea.classList.remove('active');
  navListaTareas.classList.remove('active');
  navCalendario.classList.remove('active');
  seccionCrearProyecto.classList.add('hidden');
  seccionListaProyectos.classList.remove('hidden');
  seccionCrearTarea.classList.add('hidden');
  seccionListaTareas.classList.add('hidden');
  seccionCalendario.classList.add('hidden');
});

navCrearTarea.addEventListener('click', () => {
  navCrearProyecto.classList.remove('active');
  navListaProyectos.classList.remove('active');
  navCrearTarea.classList.add('active');
  navListaTareas.classList.remove('active');
  navCalendario.classList.remove('active');
  seccionCrearProyecto.classList.add('hidden');
  seccionListaProyectos.classList.add('hidden');
  seccionCrearTarea.classList.remove('hidden');
  seccionListaTareas.classList.add('hidden');
  seccionCalendario.classList.add('hidden');
});

navListaTareas.addEventListener('click', () => {
  navCrearProyecto.classList.remove('active');
  navListaProyectos.classList.remove('active');
  navCrearTarea.classList.remove('active');
  navListaTareas.classList.add('active');
  navCalendario.classList.remove('active');
  seccionCrearProyecto.classList.add('hidden');
  seccionListaProyectos.classList.add('hidden');
  seccionCrearTarea.classList.add('hidden');
  seccionListaTareas.classList.remove('hidden');
  seccionCalendario.classList.add('hidden');
});

navCalendario.addEventListener('click', () => {
  navCrearProyecto.classList.remove('active');
  navListaProyectos.classList.remove('active');
  navCrearTarea.classList.remove('active');
  navListaTareas.classList.remove('active');
  navCalendario.classList.add('active');
  seccionCrearProyecto.classList.add('hidden');
  seccionListaProyectos.classList.add('hidden');
  seccionCrearTarea.classList.add('hidden');
  seccionListaTareas.classList.add('hidden');
  seccionCalendario.classList.remove('hidden');
});

function marcarBotonActivo(botonSeleccionado) {
  btnTodas.classList.remove('selected');
  btnPendientes.classList.remove('selected');
  btnCompletadas.classList.remove('selected');
  btnUrgentes.classList.remove('selected');
  botonSeleccionado.classList.add('selected');
}

async function recargarVistaActual() {
  let tareas;
  if (vistaActual === 'pendientes') {
    tareas = await obtenerTareasPendientes();
    marcarBotonActivo(btnPendientes);
  } else if (vistaActual === 'completadas') {
    tareas = await obtenerTareasCompletadas();
    marcarBotonActivo(btnCompletadas);
  } else if (vistaActual === 'urgentes') {
    tareas = await obtenerTareasUrgentes();
    marcarBotonActivo(btnUrgentes);
  } else {
    tareas = await obtenerTareas();
    marcarBotonActivo(btnTodas);
  }
  pintarTareas(tareas);
}

async function cargarProyectos() {
  const proyectos = await obtenerProyectos();
  listaProyectos.innerHTML = '';
  if (!proyectos.length) {
    listaProyectos.innerHTML = '<p class="empty-state">Todavía no hay proyectos. Crea el primero.</p>';
  }

  for (let i = 0; i < proyectos.length; i += 1) {
    const proyecto = proyectos[i];
    const card = document.createElement('article');
    card.className = 'card project-card';
    card.innerHTML = `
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

    card.querySelector('.project-name').textContent = proyecto.nombre;
    const projectStatus = card.querySelector('.project-status');
    const changeStatusButton = card.querySelector('.btn-estado-proy');
    if (proyecto.activo) {
      projectStatus.classList.add('activo');
      projectStatus.textContent = 'Activo';
      changeStatusButton.textContent = 'Archivar';
    } else {
      projectStatus.classList.add('archivado');
      projectStatus.textContent = 'Archivado';
      changeStatusButton.textContent = 'Activar';
    }

    card.querySelector('.btn-ver-proy').addEventListener('click', async () => {
      const info = await obtenerProyectoPorId(proyecto.id);
      Swal.fire({
        titleText: info.nombre,
        text: `ID: ${info.id} · ${info.activo ? 'Activo' : 'Archivado'}`,
        background: '#14181f',
        color: '#f5f5f5',
        confirmButtonColor: '#d4af37',
      });
    });
    card.querySelector('.btn-estado-proy').addEventListener('click', async () => {
      await cambiarEstadoProyecto(proyecto.id, !proyecto.activo);
      mostrarAviso('Proyecto actualizado');
      await cargarProyectos();
      actualizarCalendario();
    });
    card.querySelector('.btn-editar-proy').addEventListener('click', async () => {
      const result = await Swal.fire({
        title: 'Editar proyecto',
        input: 'text',
        inputValue: proyecto.nombre,
        showCancelButton: true,
        background: '#14181f',
        color: '#f5f5f5',
        confirmButtonColor: '#d4af37',
      });
      if (result.value && result.value.trim() !== '') {
        const updatedProject = {
          nombre: result.value.trim(),
          activo: proyecto.activo,
        };
        await actualizarProyectoCompleto(proyecto.id, updatedProject);
        mostrarAviso('Nombre cambiado');
        await cargarProyectos();
        actualizarCalendario();
      }
    });
    card.querySelector('.btn-borrar-proy').addEventListener('click', async () => {
      const alert = await Swal.fire({
        title: '¿Borrar proyecto?',
        icon: 'warning',
        showCancelButton: true,
        background: '#14181f',
        color: '#f5f5f5',
        confirmButtonColor: '#d4af37',
      });
      if (alert.isConfirmed) {
        await eliminarProyecto(proyecto.id);
        mostrarAviso('Proyecto borrado');
        await cargarProyectos();
        actualizarCalendario();
      }
    });
    listaProyectos.appendChild(card);
  }
}

formProyecto.addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = document.getElementById('input-proyecto');
  await crearProyecto({ nombre: input.value, activo: true });
  input.value = '';
  mostrarAviso('Proyecto creado');
  await cargarProyectos();
  actualizarCalendario();
});

function pintarTareas(tareas) {
  listaTareas.innerHTML = '';
  if (!Array.isArray(tareas) || tareas.length === 0) {
    listaTareas.innerHTML = '<p class="empty-state">No hay tareas en esta vista.</p>';
    return;
  }

  for (let i = 0; i < tareas.length; i += 1) {
    const tarea = tareas[i];
    const card = document.createElement('article');
    card.className = 'card task-card';
    if (tarea.completada) {
      card.classList.add('tarea-completada');
    }
    card.innerHTML = `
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

    const taskTitle = card.querySelector('.task-title');
    const taskPriority = card.querySelector('.task-priority');
    const completedButton = card.querySelector('.btn-hecha');
    taskTitle.textContent = tarea.titulo;
    taskPriority.textContent = tarea.prioridad;
    card.querySelector('.task-date').textContent = formatearFecha(tarea.fechaLimite);

    if (tarea.completada) {
      taskTitle.classList.add('completada');
      completedButton.textContent = 'Reabrir';
    } else {
      completedButton.textContent = 'Completar';
    }
    if (tarea.prioridad === 'alta') {
      taskPriority.classList.add('prioridad-alta');
    } else if (tarea.prioridad === 'baja') {
      taskPriority.classList.add('prioridad-baja');
    } else if (tarea.prioridad === 'media') {
      taskPriority.classList.add('prioridad-media');
    }

    card.querySelector('.btn-hecha').addEventListener('click', async () => {
      await cambiarEstadoTarea(tarea.id, !tarea.completada);
      if (tarea.completada) {
        mostrarAviso('Tarea reabierta');
      } else {
        mostrarAviso('Tarea completada');
      }
      await recargarVistaActual();
      actualizarCalendario();
    });
    card.querySelector('.btn-urgente').addEventListener('click', async () => {
      await marcarTareaUrgente(tarea.id);
      mostrarAviso('Tarea marcada como urgente');
      await recargarVistaActual();
      actualizarCalendario();
    });
    card.querySelector('.btn-editar').addEventListener('click', async () => {
      const task = await obtenerTareaPorId(tarea.id);
      document.getElementById('tarea-id').value = task.id;
      document.getElementById('input-titulo').value = task.titulo;
      document.getElementById('select-prioridad').value = task.prioridad;
      document.getElementById('input-fecha').value = task.fechaLimite.split('T')[0];
      document.getElementById('btn-cancelar-edicion').classList.remove('hidden');
      navCrearTarea.click();
      document.getElementById('input-titulo').focus();
    });
    card.querySelector('.btn-borrar').addEventListener('click', async () => {
      const alert = await Swal.fire({
        title: '¿Eliminar tarea?',
        icon: 'warning',
        showCancelButton: true,
        background: '#14181f',
        color: '#f5f5f5',
        confirmButtonColor: '#d4af37',
      });
      if (alert.isConfirmed) {
        await eliminarTarea(tarea.id);
        mostrarAviso('Tarea eliminada');
        await recargarVistaActual();
        actualizarCalendario();
      }
    });
    listaTareas.appendChild(card);
  }
}

formTarea.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = document.getElementById('tarea-id').value;
  const data = {
    titulo: document.getElementById('input-titulo').value,
    prioridad: document.getElementById('select-prioridad').value,
    fechaLimite: document.getElementById('input-fecha').value,
    completada: false,
  };
  if (!id) {
    await crearTarea(data);
    mostrarAviso('Tarea creada');
  } else {
    await actualizarTareaCompleta(id, data);
    mostrarAviso('Tarea actualizada');
  }
  formTarea.reset();
  document.getElementById('tarea-id').value = '';
  document.getElementById('btn-cancelar-edicion').classList.add('hidden');
  await recargarVistaActual();
  actualizarCalendario();
});

document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
  formTarea.reset();
  document.getElementById('tarea-id').value = '';
  document.getElementById('btn-cancelar-edicion').classList.add('hidden');
});

btnTodas.addEventListener('click', () => {
  vistaActual = 'todas';
  recargarVistaActual();
});

btnPendientes.addEventListener('click', () => {
  vistaActual = 'pendientes';
  recargarVistaActual();
});

btnCompletadas.addEventListener('click', () => {
  vistaActual = 'completadas';
  recargarVistaActual();
});

btnUrgentes.addEventListener('click', () => {
  vistaActual = 'urgentes';
  recargarVistaActual();
});

document.getElementById('input-buscar').addEventListener('input', async (event) => {
  const text = event.target.value;
  if (!text) await recargarVistaActual();
  else pintarTareas(await buscarTareas(text));
});

async function actualizarCalendario() {
  const tasks = await obtenerTareas();
  const projects = await obtenerProyectos();
  calendarMonth.textContent = calendarDate.format('MMMM YYYY');
  calendarGrid.innerHTML = '';
  const firstDay = calendarDate.startOf('month');
  const offset = (firstDay.day() + 6) % 7;
  const daysInMonth = calendarDate.daysInMonth();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  const todayKey = dayjs().format('YYYY-MM-DD');

  for (let index = 0; index < cellCount; index += 1) {
    const date = firstDay.subtract(offset, 'day').add(index, 'day');
    const dateKey = date.format('YYYY-MM-DD');
    const cell = document.createElement('div');
    cell.className = 'calendar-day';
    if (date.month() !== calendarDate.month()) {
      cell.classList.add('outside-month');
    }
    if (dateKey === todayKey) {
      cell.classList.add('today');
    }

    const dayNumber = document.createElement('span');
    dayNumber.className = 'day-number';
    dayNumber.textContent = date.format('D');
    cell.appendChild(dayNumber);

    const eventList = document.createElement('div');
    eventList.className = 'day-events';

    for (let i = 0; i < tasks.length; i += 1) {
      const task = tasks[i];
      if (task.fechaLimite && dayjs(task.fechaLimite).format('YYYY-MM-DD') === dateKey) {
        const event = document.createElement('span');
        event.className = 'calendar-event task-event';
        if (task.prioridad === 'alta') {
          event.classList.add('urgent-event');
        }
        event.title = task.titulo;
        event.textContent = task.titulo;
        eventList.appendChild(event);
      }
    }

    for (let i = 0; i < projects.length; i += 1) {
      const project = projects[i];
      let projectDate = project.fecha;
      if (!projectDate) {
        projectDate = project.fechaCreacion;
      }
      if (!projectDate) {
        projectDate = project.createdAt;
      }

      if (projectDate && dayjs(projectDate).format('YYYY-MM-DD') === dateKey) {
        const event = document.createElement('span');
        event.className = 'calendar-event project-event';
        event.title = project.nombre;
        event.textContent = `◆ ${project.nombre}`;
        eventList.appendChild(event);
      } else if (!projectDate && dateKey === todayKey) {
        const event = document.createElement('span');
        event.className = 'calendar-event project-event';
        event.title = project.nombre;
        event.textContent = `◆ ${project.nombre}`;
        eventList.appendChild(event);
      }
    }

    cell.appendChild(eventList);
    calendarGrid.appendChild(cell);
  }
}

document.getElementById('calendar-prev').addEventListener('click', () => {
  calendarDate = calendarDate.subtract(1, 'month');
  actualizarCalendario();
});
document.getElementById('calendar-next').addEventListener('click', () => {
  calendarDate = calendarDate.add(1, 'month');
  actualizarCalendario();
});
