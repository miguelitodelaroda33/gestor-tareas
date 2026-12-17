import dayjs from 'dayjs';
import 'dayjs/locale/es';

dayjs.locale('es');

export function formatearFecha(fecha) {
  if (!fecha) {
    return 'Sin fecha';
  }
  return dayjs(fecha).format('DD/MM/YYYY');
}
