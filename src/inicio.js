import { comprobarSesionActiva, mostrarLogin, configurarAutenticacion } from './autenticacion/login.js';
import { actualizarCalendario } from './vistas/calendario.js';
import { cargarProyectos, configurarFormularioProyecto } from './vistas/proyectos.js';
import { configurarTareas, recargarVistaActual } from './vistas/tareas.js';

const vistaInicio = document.getElementById('crear-proyecto');
const vistaProyectos = document.getElementById('lista-proyectos-vista');
const vistaCrearTarea = document.getElementById('crear-tarea');
const vistaTareas = document.getElementById('lista-tareas');
const vistaCalendario = document.getElementById('calendario');
const vistas = [vistaInicio, vistaProyectos, vistaCrearTarea, vistaTareas, vistaCalendario];
const botonesNavegacion = [
  document.getElementById('nav-crear-proyecto'),
  document.getElementById('nav-lista-proyectos'),
  document.getElementById('nav-crear-tarea'),
  document.getElementById('nav-lista-tareas'),
  document.getElementById('nav-calendario'),
];

function mostrarAplicacion() {
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  document.getElementById('current-user').textContent = sessionStorage.getItem('gestor-tareas-session') || 'admin';
  mostrarVista(0);
  cargarProyectos(actualizarCalendario);
  recargarVistaActual(actualizarCalendario);
  actualizarCalendario();
}

function mostrarVista(indiceSeleccionado) {
  for (let indice = 0; indice < vistas.length; indice += 1) {
    vistas[indice].classList.add('hidden');
    botonesNavegacion[indice].classList.remove('active');
  }
  vistas[indiceSeleccionado].classList.remove('hidden');
  botonesNavegacion[indiceSeleccionado].classList.add('active');
}

for (let indice = 0; indice < botonesNavegacion.length; indice += 1) {
  botonesNavegacion[indice].addEventListener('click', () => mostrarVista(indice));
}

configurarAutenticacion(mostrarAplicacion);
configurarFormularioProyecto(actualizarCalendario);
configurarTareas(actualizarCalendario);

if (comprobarSesionActiva()) {
  mostrarAplicacion();
} else {
  mostrarLogin();
}
