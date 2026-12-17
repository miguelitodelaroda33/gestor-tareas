import Toastify from 'toastify-js';
import Swal from 'sweetalert2';

export function mostrarAviso(mensaje, esError = false) {
  let color = '#16a34a';
  if (esError) {
    color = '#dc2626';
  }

  Toastify({
    text: mensaje,
    duration: 2500,
    gravity: 'bottom',
    position: 'right',
    style: {
      background: color,
    },
  }).showToast();
}

export function mostrarDialogo(opciones) {
  return Swal.fire({
    background: '#14181f',
    color: '#f5f5f5',
    confirmButtonColor: '#d4af37',
    ...opciones,
  });
}
