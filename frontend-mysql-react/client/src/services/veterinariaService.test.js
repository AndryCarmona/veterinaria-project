import { webcrypto } from 'crypto';
import { createMascota, guardarCita, guardarCliente, updateMascota } from './veterinariaService';

beforeAll(() => {
  Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto });
});

const cita = {
  id_cita: 'cita-1',
  mascota_id: 'luna',
  fecha: '2026-12-10',
  hora: '09:30',
  motivo: 'Consulta general',
  estado: 'Programada',
};

const datos = {
  mascotas: [{ id_mascota: 'luna' }, { id_mascota: 'milo' }],
  citas: [cita],
};

const conflicto = {
  campos: { hora: 'Esta mascota ya tiene una cita programada en esa fecha y hora' },
};

test('rechaza el alta de otra cita programada para la misma mascota, fecha y hora', () => {
  expect(() => guardarCita(datos, cita)).toThrow(expect.objectContaining(conflicto));
  expect(datos.citas).toEqual([cita]);
});

test('rechaza mover una cita programada a un horario ocupado por la misma mascota', () => {
  const otra = { ...cita, id_cita: 'cita-2', hora: '10:00' };
  const agenda = { ...datos, citas: [cita, otra] };

  expect(() => guardarCita(agenda, { ...otra, hora: cita.hora }, otra.id_cita))
    .toThrow(expect.objectContaining(conflicto));
  expect(agenda.citas[1]).toEqual(otra);
});

test('permite editar una cita sin cambiar su horario', () => {
  const cambios = { ...cita, motivo: 'Revisión' };
  const resultado = guardarCita(datos, cambios, cita.id_cita);

  expect(resultado.datos.citas).toEqual([cambios]);
});

test.each(['Cancelada', 'Atendida'])('una cita %s permite reutilizar el horario', (estado) => {
  const agenda = { ...datos, citas: [{ ...cita, estado }] };
  const resultado = guardarCita(agenda, cita);

  expect(resultado.datos.citas).toEqual([
    { ...cita, estado },
    { ...cita, id_cita: resultado.id },
  ]);
});

test.each(['Cancelada', 'Atendida'])('permite editar una cita %s a la hora de una programada', (estado) => {
  const historica = { ...cita, id_cita: 'cita-2', hora: '08:00', estado };
  const agenda = { ...datos, citas: [cita, historica] };
  const cambios = { ...historica, hora: cita.hora };
  const resultado = guardarCita(agenda, cambios, historica.id_cita);

  expect(resultado.datos.citas).toEqual([cita, cambios]);
});

test('permite programar otra mascota a la misma hora', () => {
  const resultado = guardarCita(datos, { ...cita, mascota_id: 'milo' });

  expect(resultado.datos.citas).toEqual([
    cita,
    { ...cita, id_cita: resultado.id, mascota_id: 'milo' },
  ]);
});

const cliente = { id_cliente: 'cliente-1', nombre: 'Ana', telefono: '5512345678', correo: '' };
const mascota = {
  id_mascota: 'mascota-1',
  nombre: 'Luna',
  especie_id: 'gato',
  sexo: 'Hembra',
  cliente_id: cliente.id_cliente,
  edad: 0,
  peso: 4.2,
  ruac: 'RUAC-123',
};
const clinica = { clientes: [cliente], mascotas: [mascota], citas: [] };

describe.each([
  ['alta de cliente', (nombre) => guardarCliente(clinica, { ...cliente, nombre }).datos.clientes.at(-1)],
  ['edición de cliente', (nombre) => guardarCliente(clinica, { ...cliente, nombre }, cliente.id_cliente).datos.clientes[0]],
  ['alta de mascota', (nombre) => createMascota(clinica, { ...mascota, nombre, ruac: '' }).datos.mascotas.at(-1)],
  ['edición de mascota', (nombre) => updateMascota(clinica, mascota.id_mascota, { ...mascota, nombre }).datos.mascotas[0]],
])('%s', (_, guardarNombre) => {
  test.each(['María José', 'Ana-María', "O'Connor", 'O’Connor', 'Muñoz'])('acepta y recorta %s', (nombre) => {
    expect(guardarNombre('  ' + nombre + '  ').nombre).toBe(nombre);
  });

  test.each(['Luna2', 'Luna٢'])('rechaza los números de %s', (nombre) => {
    expect(() => guardarNombre(nombre)).toThrow(expect.objectContaining({
      campos: { nombre: 'El nombre no puede contener números' },
    }));
  });

  test.each(['', '   ', "-’'"])('rechaza un nombre sin letras (%j)', (nombre) => {
    expect(() => guardarNombre(nombre)).toThrow(expect.objectContaining({
      campos: { nombre: 'Escribe un nombre que contenga letras.' },
    }));
  });
});

describe.each([
  ['alta', (cambios) => createMascota(clinica, { ...mascota, ruac: '', ...cambios }).datos.mascotas.at(-1)],
  ['edición', (cambios) => updateMascota(clinica, mascota.id_mascota, { ...mascota, ...cambios }).datos.mascotas[0]],
])('peso y edad en %s de mascota', (_, guardarMascota) => {
  test.each(['-1', '0', '', 'Infinity', NaN])('rechaza el peso %j', (peso) => {
    expect(() => guardarMascota({ peso })).toThrow(expect.objectContaining({
      campos: { peso: 'Ingresa un peso mayor a 0 kg' },
    }));
  });

  test.each(['0.5', '4.2'])('guarda %s kg y 0 años', (peso) => {
    expect(guardarMascota({ peso, edad: '0' })).toMatchObject({ peso: Number(peso), edad: 0 });
  });

  test.each(['-1', '1.5'])('rechaza %s años', (edad) => {
    expect(() => guardarMascota({ edad })).toThrow(expect.objectContaining({
      campos: { edad: 'Ingresa un número entero de 0 o más.' },
    }));
  });

  test('exige especie y propietario', () => {
    expect(() => guardarMascota({ especie_id: '', cliente_id: '' })).toThrow(expect.objectContaining({
      campos: { especie_id: 'Selecciona una especie.', cliente_id: 'Selecciona un propietario.' },
    }));
  });
});

test('acepta dígitos en teléfono y RUAC y rechaza un RUAC duplicado con otras mayúsculas', () => {
  expect(guardarCliente(clinica, cliente).datos.clientes.at(-1).telefono).toBe('5512345678');
  expect(createMascota(clinica, { ...mascota, ruac: 'RUAC-456' }).datos.mascotas.at(-1).ruac).toBe('RUAC-456');
  expect(() => createMascota(clinica, { ...mascota, ruac: 'ruac-123' })).toThrow(expect.objectContaining({
    campos: { ruac: 'Este RUAC ya está registrado.' },
  }));
});
