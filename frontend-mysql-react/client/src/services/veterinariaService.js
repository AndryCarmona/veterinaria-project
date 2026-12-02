export const STORAGE_KEY = 'veterinaria:recepcion:v1';
export const ESTADOS = ['Programada', 'Atendida', 'Cancelada'];

const especies = [
  { id_especie: 'perro', tipoEspecie: 'Perro' },
  { id_especie: 'gato', tipoEspecie: 'Gato' },
  { id_especie: 'otra', tipoEspecie: 'Otra' },
];

export const getEspecies = () => especies;
export const getMascotas = (datos) => datos.mascotas;
export const getClientes = (datos) => datos.clientes;
export const getSeguimientos = (datos) => datos.seguimientos ?? [];

export function fechaLocal(fecha = new Date()) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  const anio = String(fecha.getFullYear()).padStart(4, '0');
  return `${anio}-${mes}-${dia}`;
}

export function fechaVisible(fecha, opciones = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('es-MX', opciones).format(fechaDesdeTexto(fecha));
}

function fechaDesdeTexto(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const resultado = new Date(0);
  resultado.setHours(12, 0, 0, 0);
  resultado.setFullYear(anio, mes - 1, dia);
  return resultado;
}

export function ordenarCitas(citas) {
  return [...citas].sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
}

export function estadoSeguimiento(datos, seguimiento) {
  const cita = datos.citas.find(({ id_cita, mascota_id }) =>
    id_cita === seguimiento.cita_id && mascota_id === seguimiento.mascota_id);
  if (cita?.estado === 'Programada') return 'Agendado';
  if (cita?.estado === 'Atendida') return 'Completado';
  return 'Pendiente';
}

export function seguimientosParaInicio(datos, ahora = new Date()) {
  const hoy = fechaLocal(ahora);
  const limite = fechaDesdeTexto(hoy);
  limite.setDate(limite.getDate() + 7);
  const hasta = fechaLocal(limite);
  return getSeguimientos(datos)
    .filter((seguimiento) => seguimiento.fecha <= hasta && estadoSeguimiento(datos, seguimiento) === 'Pendiente')
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((seguimiento) => ({
      ...seguimiento,
      aviso: seguimiento.fecha < hoy ? 'Vencido' : seguimiento.fecha === hoy ? 'Hoy' : 'Próximo',
    }));
}

export function coincideBusqueda(consulta, ...valores) {
  const normalizar = (valor) => (valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return valores.some((valor) => normalizar(valor).includes(normalizar(consulta.trim())));
}

function ejemplos() {
  const ahora = new Date();
  const dia = (avance) => fechaLocal(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + avance));
  return {
    seguimientos: [],
    clientes: [
      { id_cliente: 'cliente-ana', nombre: 'Ana García', telefono: '55 1234 0182', correo: 'ana@example.com' },
      { id_cliente: 'cliente-carlos', nombre: 'Carlos Mendoza', telefono: '55 1234 0246', correo: 'carlos@example.com' },
      { id_cliente: 'cliente-sofia', nombre: 'Sofía Ramírez', telefono: '55 1234 0379', correo: '' },
      { id_cliente: 'cliente-diego', nombre: 'Diego Torres', telefono: '55 1234 0483', correo: '' },
    ],
    mascotas: [
      { id_mascota: 'mascota-luna', nombre: 'Luna', sexo: 'Hembra', edad: 3, ruac: 'RUAC-0241', peso: 18.5, cliente_id: 'cliente-ana', especie_id: 'perro' },
      { id_mascota: 'mascota-milo', nombre: 'Milo', sexo: 'Macho', edad: 2, ruac: '', peso: 4.2, cliente_id: 'cliente-carlos', especie_id: 'gato' },
      { id_mascota: 'mascota-nala', nombre: 'Nala', sexo: 'Hembra', edad: 4, ruac: 'RUAC-0358', peso: 5.1, cliente_id: 'cliente-sofia', especie_id: 'gato' },
      { id_mascota: 'mascota-toby', nombre: 'Toby', sexo: 'Macho', edad: 6, ruac: 'RUAC-0428', peso: 12, cliente_id: 'cliente-diego', especie_id: 'perro' },
      { id_mascota: 'mascota-oliva', nombre: 'Oliva', sexo: 'Hembra', edad: 1, ruac: '', peso: 8.4, cliente_id: 'cliente-ana', especie_id: 'perro' },
    ],
    citas: [
      { id_cita: 'cita-luna', mascota_id: 'mascota-luna', fecha: dia(0), hora: '09:30', motivo: 'Consulta general', estado: 'Programada' },
      { id_cita: 'cita-milo', mascota_id: 'mascota-milo', fecha: dia(0), hora: '11:00', motivo: 'Vacunación', estado: 'Programada' },
      { id_cita: 'cita-nala', mascota_id: 'mascota-nala', fecha: dia(1), hora: '10:00', motivo: 'Revisión de seguimiento', estado: 'Programada' },
      { id_cita: 'cita-toby', mascota_id: 'mascota-toby', fecha: dia(2), hora: '16:30', motivo: 'Desparasitación', estado: 'Programada' },
    ],
  };
}

export function guardarDatos(datos) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
  } catch {
    throw new Error('No se pudo guardar en este navegador. Revisa el acceso al almacenamiento e inténtalo de nuevo.');
  }
}

export function leerDatos() {
  let valor;
  try {
    valor = window.localStorage.getItem(STORAGE_KEY);
    if (valor !== null) {
      const datos = JSON.parse(valor);
      if (![datos?.clientes, datos?.mascotas, datos?.citas, datos?.seguimientos ?? []].every(Array.isArray)) {
        throw new Error('Formato inválido');
      }
      return { ...datos, seguimientos: getSeguimientos(datos) };
    }
  } catch {
    throw new Error('No se pudieron leer los datos de este navegador. Revisa el acceso al almacenamiento y vuelve a cargar la página.');
  }
  const datos = ejemplos();
  guardarDatos(datos);
  return datos;
}

class ErroresDeCampos extends Error {
  constructor(campos) {
    super('Revisa los campos señalados.');
    this.campos = campos;
  }
}

function validar(campos) {
  if (Object.keys(campos).length) throw new ErroresDeCampos(campos);
}

export function errorNumerosNombre(nombre) {
  if (/\p{N}/u.test(nombre)) return 'El nombre no puede contener números';
}

function errorNombre(nombre) {
  return errorNumerosNombre(nombre) || (!/\p{L}/u.test(nombre) && 'Escribe un nombre que contenga letras.');
}

export function errorPeso(valor) {
  const peso = Number(valor);
  if (!Number.isFinite(peso) || peso <= 0) return 'Ingresa un peso mayor a 0 kg';
}

function guardarRegistro(datos, coleccion, campoId, valores, id) {
  if (id && !datos[coleccion].some((registro) => registro[campoId] === id)) {
    throw new Error('Este registro ya no está disponible. Vuelve al listado e inténtalo de nuevo.');
  }
  const identificador = id || Array.from(window.crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, '0')).join('');
  const registro = { ...valores, [campoId]: identificador };
  const registros = id
    ? datos[coleccion].map((actual) => actual[campoId] === id ? registro : actual)
    : [...datos[coleccion], registro];
  return { datos: { ...datos, [coleccion]: registros }, id: identificador };
}

function guardarMascota(datos, valores, id) {
  const nombre = valores.nombre.trim();
  const ruac = valores.ruac.trim();
  const edad = Number(valores.edad);
  const peso = Number(valores.peso);
  const errores = {};
  const nombreInvalido = errorNombre(nombre);
  if (nombreInvalido) errores.nombre = nombreInvalido;
  if (!valores.sexo) errores.sexo = 'Selecciona el sexo.';
  if (valores.edad === '' || !Number.isSafeInteger(edad) || edad < 0) errores.edad = 'Ingresa un número entero de 0 o más.';
  const pesoInvalido = errorPeso(peso);
  if (pesoInvalido) errores.peso = pesoInvalido;
  if (!especies.some((especie) => especie.id_especie === valores.especie_id)) errores.especie_id = 'Selecciona una especie.';
  if (!datos.clientes.some((cliente) => cliente.id_cliente === valores.cliente_id)) errores.cliente_id = 'Selecciona un propietario.';
  if (ruac && datos.mascotas.some((mascota) => mascota.id_mascota !== id && mascota.ruac.toLowerCase() === ruac.toLowerCase())) {
    errores.ruac = 'Este RUAC ya está registrado.';
  }
  validar(errores);
  return guardarRegistro(datos, 'mascotas', 'id_mascota', { ...valores, nombre, edad, peso, ruac }, id);
}

export const createMascota = (datos, valores) => guardarMascota(datos, valores);
export const updateMascota = (datos, id, valores) => guardarMascota(datos, valores, id);

export function deleteMascota(datos, id) {
  if (getSeguimientos(datos).some(({ mascota_id }) => mascota_id === id)) {
    throw new Error('Esta mascota tiene seguimientos vinculados. Su ficha se conserva como parte del historial de seguimiento.');
  }
  if (datos.citas.some((cita) => cita.mascota_id === id)) {
    throw new Error('Esta mascota tiene citas vinculadas. Su ficha se conserva como parte del historial de la agenda.');
  }
  return { datos: { ...datos, mascotas: datos.mascotas.filter((mascota) => mascota.id_mascota !== id) } };
}

export function guardarCliente(datos, valores, id) {
  const nombre = valores.nombre.trim();
  const telefono = valores.telefono.trim();
  const correo = valores.correo.trim();
  const errores = {};
  const nombreInvalido = errorNombre(nombre);
  if (nombreInvalido) errores.nombre = nombreInvalido;
  if (!telefono) errores.telefono = 'Escribe un teléfono de contacto.';
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errores.correo = 'Ingresa un correo válido.';
  validar(errores);
  return guardarRegistro(datos, 'clientes', 'id_cliente', { nombre, telefono, correo }, id);
}

export function guardarSeguimiento(datos, mascota_id, valores, id) {
  const { fecha } = valores;
  const motivo = valores.motivo.trim();
  const seguimientos = getSeguimientos(datos);
  const actual = seguimientos.find(({ id_seguimiento, mascota_id: mascota }) =>
    id_seguimiento === id && mascota === mascota_id);
  if (!datos.mascotas.some(({ id_mascota }) => id_mascota === mascota_id) || (id && !actual)) {
    throw new Error('La ficha o el seguimiento ya no está disponible.');
  }

  const errores = {};
  if (!motivo) errores.motivo = 'Escribe el motivo del seguimiento.';
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(fecha) || fechaLocal(fechaDesdeTexto(fecha)) !== fecha) {
    errores.fecha = 'Selecciona una fecha válida para el próximo control.';
  }
  validar(errores);
  return guardarRegistro({ ...datos, seguimientos }, 'seguimientos', 'id_seguimiento',
    { mascota_id, fecha, motivo, cita_id: actual?.cita_id ?? null }, id);
}

export function guardarCita(datos, valores, id, seguimientoId) {
  const { mascota_id, fecha, hora } = valores;
  const motivo = valores.motivo.trim();
  const citaActual = id && datos.citas.find((cita) => cita.id_cita === id);
  const estado = id ? citaActual?.estado : 'Programada';
  const seguimientos = getSeguimientos(datos);
  const seguimiento = seguimientoId && seguimientos.find(({ id_seguimiento }) => id_seguimiento === seguimientoId);
  if (seguimientoId && (id || !seguimiento || estadoSeguimiento(datos, seguimiento) !== 'Pendiente')) {
    throw new Error('Este seguimiento ya no está pendiente. Consulta su estado en la ficha de la mascota.');
  }

  const errores = {};
  if (!datos.mascotas.some((mascota) => mascota.id_mascota === mascota_id)) errores.mascota_id = 'Selecciona una mascota.';
  if (seguimiento && seguimiento.mascota_id !== mascota_id) errores.mascota_id = 'Selecciona la mascota de este seguimiento.';
  if (!fecha) errores.fecha = 'Selecciona una fecha.';
  if (!hora) errores.hora = 'Selecciona una hora.';
  if (fecha && hora && estado === 'Programada' && datos.citas.some((cita) =>
    cita.id_cita !== id && cita.estado === 'Programada'
    && cita.mascota_id === mascota_id && cita.fecha === fecha && cita.hora === hora
  )) {
    errores.hora = 'Esta mascota ya tiene una cita programada en esa fecha y hora';
  }
  if (!motivo) errores.motivo = 'Escribe el motivo de la cita.';
  validar(errores);
  const resultado = guardarRegistro(datos, 'citas', 'id_cita', { mascota_id, fecha, hora, motivo, estado }, id);
  if (seguimiento) {
    resultado.datos.seguimientos = seguimientos.map((registro) => registro.id_seguimiento === seguimientoId
      ? { ...registro, cita_id: resultado.id } : registro);
  } else if (citaActual && citaActual.mascota_id !== mascota_id && seguimientos.length) {
    resultado.datos.seguimientos = seguimientos.map((registro) => registro.cita_id === id
      ? { ...registro, cita_id: null } : registro);
  }
  return resultado;
}

export function cambiarEstadoCita(datos, id, estado) {
  const cita = datos.citas.find((registro) => registro.id_cita === id);
  if (cita?.estado !== 'Programada') throw new Error('Solo se puede cambiar el estado de una cita programada.');
  return guardarRegistro(datos, 'citas', 'id_cita', { ...cita, estado }, id);
}
