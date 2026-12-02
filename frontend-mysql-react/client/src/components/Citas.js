import { useState } from 'react';
import { CalendarDays, Check, Pencil, Plus, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Accion, Campo, Dialogo, Encabezado, ErrorIntegrado, Estado, Tabla, useFormulario, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { cambiarEstadoCita, ESTADOS, fechaLocal, fechaVisible, guardarCita, ordenarCitas } from '../services/veterinariaService';

export default function Citas() {
  const { datos, cambiar } = useClinica();
  const [parametros, setParametros] = useSearchParams();
  const [confirmar, setConfirmar] = useState(null);
  const [problema, setProblema] = useState('');
  const fecha = parametros.get('fecha') || '';
  const estado = parametros.get('estado') || '';
  const nueva = parametros.get('accion') === 'agendar';
  const editada = datos.citas.find(({ id_cita }) => id_cita === parametros.get('editar'));
  const filas = ordenarCitas(datos.citas.filter((cita) => (!fecha || cita.fecha === fecha) && (!estado || cita.estado === estado)));

  function actualizar(cambios, reemplazar = false) {
    const siguientes = new URLSearchParams(parametros);
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor) siguientes.set(clave, valor);
      else siguientes.delete(clave);
    }
    setParametros(siguientes, { replace: reemplazar });
  }

  function actualizarEstado(cita, siguiente) {
    setProblema('');
    try {
      cambiar((actual) => cambiarEstadoCita(actual, cita.id_cita, siguiente),
        siguiente === 'Atendida' ? 'Cita marcada como atendida.' : 'Cita cancelada.');
      setConfirmar(null);
    } catch (error) {
      setProblema(error.message);
    }
  }

  const agendar = <Accion icono={Plus} onClick={() => actualizar({ accion: 'agendar' })}>Agendar cita</Accion>;
  const columnas = [
    {
      etiqueta: 'Mascota',
      mostrar: (cita) => {
        const mascota = datos.mascotas.find(({ id_mascota }) => id_mascota === cita.mascota_id);
        const propietario = datos.clientes.find(({ id_cliente }) => id_cliente === mascota?.cliente_id);
        return <div className="registro"><span className="medallon medallon-pequeno"><CalendarDays size={17} aria-hidden="true" /></span><div><Link className="enlace" to={`/mascotas/${cita.mascota_id}`}>{mascota?.nombre}</Link><small>{propietario?.nombre}</small></div></div>;
      },
    },
    { etiqueta: 'Fecha y hora', mostrar: (cita) => <><strong>{fechaVisible(cita.fecha)}</strong><small className="dato-secundario">{cita.hora}</small></> },
    { etiqueta: 'Motivo', mostrar: (cita) => cita.motivo },
    { etiqueta: 'Estado', mostrar: (cita) => <Estado valor={cita.estado} /> },
    {
      etiqueta: 'Acciones',
      mostrar: (cita) => (
        <div className="acciones-tabla">
          <Accion variante="editar" icono={Pencil} onClick={() => actualizar({ editar: cita.id_cita })} aria-label={`Editar cita de ${cita.motivo}`}>Editar</Accion>
          {cita.estado === 'Programada' && <>
            <Accion variante="atender" icono={Check} onClick={() => actualizarEstado(cita, 'Atendida')} aria-label={`Marcar como atendida: ${cita.motivo}`}>Atender</Accion>
            <Accion variante="cancelar" icono={X} onClick={() => { setProblema(''); setConfirmar(cita); }} aria-label={`Cancelar cita de ${cita.motivo}`}>Cancelar</Accion>
          </>}
        </div>
      ),
    },
  ];

  function cerrarFormulario() {
    actualizar({ accion: '', editar: '', mascota: '' }, true);
  }

  return (
    <>
      <Encabezado titulo="Citas" descripcion="Organiza las consultas y actualiza su estado desde la agenda." accion={agendar} />
      {!confirmar && <ErrorIntegrado mensaje={problema} />}
      <section className="superficie" aria-label="Agenda de citas">
        <div className="filtros">
          <Campo nombre="filtro-fecha" etiqueta="Fecha" type="date" value={fecha} onChange={(evento) => actualizar({ fecha: evento.target.value }, true)} />
          <Campo nombre="filtro-estado" etiqueta="Estado" value={estado} onChange={(evento) => actualizar({ estado: evento.target.value }, true)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((opcion) => <option key={opcion}>{opcion}</option>)}
          </Campo>
          {(fecha || estado) && <Accion variante="secundaria" onClick={() => actualizar({ fecha: '', estado: '' }, true)}>Limpiar filtros</Accion>}
        </div>
        {filas.length ? <Tabla titulo="Agenda" columnas={columnas} filas={filas} clave={({ id_cita }) => id_cita} />
          : <Vacio icono={CalendarDays} titulo="No hay citas para mostrar" accion={fecha || estado
            ? <Accion variante="secundaria" onClick={() => actualizar({ fecha: '', estado: '' }, true)}>Ver todas las citas</Accion> : agendar} />}
      </section>
      {(nueva || editada) && <FormularioCita key={editada?.id_cita || 'nueva'} cita={editada} mascota={parametros.get('mascota')} fecha={fecha} cerrar={cerrarFormulario} />}
      {confirmar && (
        <Dialogo titulo="¿Cancelar esta cita?" cerrar={() => setConfirmar(null)}>
          <p>{confirmar.motivo} · {fechaVisible(confirmar.fecha)} a las {confirmar.hora}.</p>
          <p>La cita aparecerá como cancelada en el historial.</p>
          <ErrorIntegrado mensaje={problema} />
          <div className="acciones-formulario">
            <Accion variante="secundaria" onClick={() => setConfirmar(null)}>Conservar cita</Accion>
            <Accion variante="peligro-solido" onClick={() => actualizarEstado(confirmar, 'Cancelada')}>Cancelar cita</Accion>
          </div>
        </Dialogo>
      )}
    </>
  );
}

function FormularioCita({ cita, mascota, fecha, cerrar }) {
  const { datos, cambiar } = useClinica();
  const inicial = { mascota_id: mascota || '', fecha: fecha || fechaLocal(), hora: '', motivo: '' };
  const { campo, enviar, problema } = useFormulario(cita || inicial, (valores) => {
    cambiar((actual) => guardarCita(actual, valores, cita?.id_cita), cita ? 'Cambios de la cita guardados.' : 'Cita agendada.');
    cerrar();
  });

  return (
    <Dialogo titulo={cita ? 'Editar cita' : 'Agendar cita'} cerrar={cerrar}>
      {datos.mascotas.length ? (
        <form onSubmit={enviar} noValidate className="formulario-modal">
          <ErrorIntegrado mensaje={problema} />
          <Campo {...campo('mascota_id')} etiqueta="Mascota" required>
            <option value="">Selecciona una mascota</option>
            {datos.mascotas.map(({ id_mascota, nombre, cliente_id }) => {
              const propietario = datos.clientes.find(({ id_cliente }) => id_cliente === cliente_id);
              return <option key={id_mascota} value={id_mascota}>{nombre} · {propietario?.nombre}</option>;
            })}
          </Campo>
          <div className="campos">
            <Campo {...campo('fecha')} etiqueta="Fecha" type="date" required />
            <Campo {...campo('hora')} etiqueta="Hora" type="time" required />
          </div>
          <Campo {...campo('motivo')} etiqueta="Motivo" required />
          <div className="acciones-formulario">
            <Accion variante="secundaria" onClick={cerrar}>Cancelar</Accion>
            <Accion type="submit">{cita ? 'Guardar cambios' : 'Guardar cita'}</Accion>
          </div>
        </form>
      ) : <>
        <p>Primero registra a la mascota que recibirá la consulta.</p>
        <div className="acciones-formulario">
          <Accion variante="secundaria" onClick={cerrar}>Cerrar</Accion>
          <Accion to="/mascotas/crear">Registrar mascota</Accion>
        </div>
      </>}
    </Dialogo>
  );
}
