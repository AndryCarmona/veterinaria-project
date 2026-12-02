import { webcrypto } from 'crypto';
import {
  cambiarEstadoCita, deleteMascota, estadoSeguimiento, guardarCita, guardarDatos, guardarSeguimiento,
  leerDatos, seguimientosParaInicio, STORAGE_KEY,
} from './veterinariaService';

beforeAll(() => {
  Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto });
});

beforeEach(() => localStorage.clear());

const datosAnteriores = {
  clientes: [{ id_cliente: 'ana', nombre: 'Ana' }],
  mascotas: [
    { id_mascota: 'luna', cliente_id: 'ana', nombre: 'Luna' },
    { id_mascota: 'milo', cliente_id: 'ana', nombre: 'Milo' },
  ],
  citas: [{ id_cita: 'previa', mascota_id: 'luna', fecha: '2026-12-28', hora: '09:30', motivo: 'Consulta', estado: 'Programada' }],
};
const control = { fecha: '2026-12-28', motivo: 'Próximo control' };
const valoresCita = { ...control, mascota_id: 'luna', hora: '11:00' };

test('incorpora la colección a datos anteriores conservando clientes, mascotas y citas', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datosAnteriores));
  const datos = leerDatos();
  expect(datos).toEqual({ ...datosAnteriores, seguimientos: [] });

  const nuevo = guardarSeguimiento(datos, 'luna', control);
  guardarDatos(nuevo.datos);
  expect(leerDatos()).toEqual({
    ...datosAnteriores,
    seguimientos: [{ ...control, id_seguimiento: nuevo.id, mascota_id: 'luna', cita_id: null }],
  });
});

test.each(['', '2026-02-29', '2026-04-31', '2026-13-01', '28/12/2026'])('rechaza la fecha inválida %j', (fecha) => {
  expect(() => guardarSeguimiento(datosAnteriores, 'luna', { ...control, fecha }))
    .toThrow(expect.objectContaining({ campos: { fecha: 'Selecciona una fecha válida para el próximo control.' } }));
});

test('exige motivo, permite editar el control y protege la ficha contra el borrado por seguimiento', () => {
  const sinCitas = { ...datosAnteriores, citas: [] };
  expect(() => guardarSeguimiento(sinCitas, 'luna', { ...control, motivo: '   ' }))
    .toThrow(expect.objectContaining({ campos: { motivo: 'Escribe el motivo del seguimiento.' } }));
  const nuevo = guardarSeguimiento(sinCitas, 'luna', control);
  const datos = guardarSeguimiento(nuevo.datos, 'luna', { fecha: '2028-02-29', motivo: '  Revisión  ' }, nuevo.id).datos;
  expect(datos.seguimientos).toEqual([
    { id_seguimiento: nuevo.id, mascota_id: 'luna', cita_id: null, fecha: '2028-02-29', motivo: 'Revisión' },
  ]);
  expect(() => deleteMascota(datos, 'luna')).toThrow('tiene seguimientos vinculados');
});

test('muestra pendientes vencidos, de hoy y hasta siete días después en orden local', () => {
  const hoy = new Date(2026, 11, 28, 23, 45);
  const fechas = ['2027-01-05', '2027-01-04', '2026-12-28', '2026-12-27'];
  const seguimientos = fechas.map((fecha) => ({ ...control, fecha, mascota_id: 'luna' }));
  const datos = { ...datosAnteriores, seguimientos: [...seguimientos, { ...seguimientos[2], cita_id: 'previa' }] };
  expect(seguimientosParaInicio(datos, hoy).map(({ fecha, aviso }) => [fecha, aviso])).toEqual([
    ['2026-12-27', 'Vencido'], ['2026-12-28', 'Hoy'], ['2027-01-04', 'Próximo'],
  ]);
});

test('mantiene el seguimiento pendiente si hay un conflicto de horario o se elige otra mascota', () => {
  const { datos, id } = guardarSeguimiento(datosAnteriores, 'luna', control);
  expect(() => guardarCita(datos, { ...valoresCita, hora: '09:30' }, undefined, id))
    .toThrow(expect.objectContaining({ campos: { hora: 'Esta mascota ya tiene una cita programada en esa fecha y hora' } }));
  expect(() => guardarCita(datos, { ...valoresCita, mascota_id: 'milo' }, undefined, id))
    .toThrow(expect.objectContaining({ campos: { mascota_id: 'Selecciona la mascota de este seguimiento.' } }));
  expect(estadoSeguimiento(datos, datos.seguimientos[0])).toBe('Pendiente');
  expect(datos.citas).toEqual(datosAnteriores.citas);
});

test('vincula una cita, permite reagendar al cancelarla y completa el seguimiento al atender', () => {
  const creado = guardarSeguimiento(datosAnteriores, 'luna', control);
  const agendado = guardarCita(creado.datos, valoresCita, undefined, creado.id);
  expect(estadoSeguimiento(agendado.datos, agendado.datos.seguimientos[0])).toBe('Agendado');
  expect(() => guardarCita(agendado.datos, { ...valoresCita, hora: '12:00' }, undefined, creado.id))
    .toThrow('Este seguimiento ya no está pendiente');

  const cancelado = cambiarEstadoCita(agendado.datos, agendado.id, 'Cancelada').datos;
  expect(estadoSeguimiento(cancelado, cancelado.seguimientos[0])).toBe('Pendiente');
  const reagendado = guardarCita(cancelado, valoresCita, undefined, creado.id);
  const completado = cambiarEstadoCita(reagendado.datos, reagendado.id, 'Atendida').datos;
  guardarDatos(completado);
  const recargado = leerDatos();
  expect(recargado.seguimientos[0]).toMatchObject({ id_seguimiento: creado.id, cita_id: reagendado.id });
  expect(recargado.citas.find(({ id_cita }) => id_cita === agendado.id).estado).toBe('Cancelada');
  expect(estadoSeguimiento(recargado, recargado.seguimientos[0])).toBe('Completado');
});

test('reasignar la cita desvincula el seguimiento sin eliminar la cita', () => {
  const creado = guardarSeguimiento(datosAnteriores, 'luna', control);
  const agendado = guardarCita(creado.datos, valoresCita, undefined, creado.id);
  const editado = guardarSeguimiento(agendado.datos, 'luna', { ...control, motivo: 'Control actualizado' }, creado.id).datos;
  expect(editado.seguimientos[0].cita_id).toBe(agendado.id);

  const reasignado = guardarCita(editado, { ...valoresCita, mascota_id: 'milo' }, agendado.id).datos;
  expect(reasignado.seguimientos[0].cita_id).toBeNull();
  expect(estadoSeguimiento(reasignado, reasignado.seguimientos[0])).toBe('Pendiente');
  expect(reasignado.citas.find(({ id_cita }) => id_cita === agendado.id).mascota_id).toBe('milo');
  const nuevo = guardarCita(reasignado, valoresCita, undefined, creado.id);
  expect(nuevo.datos.seguimientos[0].cita_id).toBe(nuevo.id);
});
