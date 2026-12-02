import { useState } from 'react';
import { CalendarDays, ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Accion, Campo, Dialogo, Encabezado, ErrorIntegrado, Estado, NoEncontrado, Tabla, useFormulario, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { deleteMascota, estadoSeguimiento, fechaVisible, getEspecies, getSeguimientos, guardarSeguimiento, ordenarCitas } from '../services/veterinariaService';

export default function MascotaDetalle() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { datos, cambiar } = useClinica();
  const [confirmando, setConfirmando] = useState(false);
  const [problema, setProblema] = useState('');
  const mascota = datos.mascotas.find(({ id_mascota }) => id_mascota === id);
  if (!mascota) return <NoEncontrado mascota />;

  const cliente = datos.clientes.find(({ id_cliente }) => id_cliente === mascota.cliente_id);
  const especie = getEspecies().find(({ id_especie }) => id_especie === mascota.especie_id);
  const citas = ordenarCitas(datos.citas.filter(({ mascota_id }) => mascota_id === id));
  const seguimientos = getSeguimientos(datos)
    .filter(({ mascota_id }) => mascota_id === id)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((seguimiento) => ({ ...seguimiento, estado: estadoSeguimiento(datos, seguimiento) }));
  const nuevoSeguimiento = parametros.get('accion') === 'seguimiento';
  const seguimEditado = seguimientos.find(({ id_seguimiento }) => id_seguimiento === parametros.get('editarSeguimiento'));
  const cerrarSeguimiento = () => setParametros({}, { replace: true });
  const datosMascota = [
    ['Especie', especie?.tipoEspecie], ['Sexo', mascota.sexo], ['Edad', `${mascota.edad} ${mascota.edad === 1 ? 'año' : 'años'}`],
    ['Peso', `${mascota.peso.toLocaleString('es-MX')} kg`], ['RUAC', mascota.ruac || 'Sin registrar'],
  ];
  const columnas = [
    { etiqueta: 'Motivo', mostrar: (cita) => <strong>{cita.motivo}</strong> },
    { etiqueta: 'Fecha', mostrar: (cita) => fechaVisible(cita.fecha) },
    { etiqueta: 'Hora', mostrar: (cita) => cita.hora },
    { etiqueta: 'Estado', mostrar: (cita) => <Estado valor={cita.estado} /> },
  ];
  const columnasSeguimiento = [
    { etiqueta: 'Motivo', mostrar: ({ motivo }) => <strong>{motivo}</strong> },
    { etiqueta: 'Fecha objetivo', mostrar: ({ fecha }) => fechaVisible(fecha) },
    { etiqueta: 'Estado', mostrar: ({ estado }) => <Estado valor={estado} /> },
    {
      etiqueta: 'Acciones',
      mostrar: ({ id_seguimiento, motivo, estado }) => (
        <div className="acciones-tabla">
          <Accion variante="editar" icono={Pencil} onClick={() => setParametros({ editarSeguimiento: id_seguimiento })}
            aria-label={`Editar seguimiento: ${motivo}`}>Editar</Accion>
          {estado === 'Pendiente' && (
            <Accion variante="secundaria" icono={CalendarDays} to={`/citas?accion=agendar&seguimiento=${id_seguimiento}`}>Agendar seguimiento</Accion>
          )}
        </div>
      ),
    },
  ];

  function eliminar() {
    try {
      cambiar((actual) => deleteMascota(actual, id), 'Mascota eliminada.');
      navegar('/mascotas', { replace: true });
    } catch (error) {
      setProblema(error.message);
    }
  }

  return (
    <>
      <Encabezado titulo={mascota.nombre} descripcion="Ficha de la mascota" volver="/mascotas" etiquetaVolver="Volver a mascotas"
        accion={<Accion icono={Pencil} to={`/mascotas/${id}/editar`}>Editar mascota</Accion>} />
      <div className="detalle-grid">
        <section className="superficie ficha">
          <h2>Datos de la mascota</h2>
          <dl className="datos-grid">
            {datosMascota.map(([etiqueta, valor]) => <div key={etiqueta}><dt>{etiqueta}</dt><dd>{valor}</dd></div>)}
          </dl>
        </section>
        <section className="superficie ficha">
          <h2>Propietario</h2>
          <p><strong>{cliente?.nombre}</strong></p>
          <p>{cliente?.telefono}</p>
          {cliente?.correo && <p>{cliente.correo}</p>}
          <Link className="enlace" to={`/clientes?buscar=${encodeURIComponent(cliente?.nombre || '')}`}>Ver en el directorio</Link>
        </section>
      </div>
      <section className="superficie panel-seguimiento" aria-labelledby="titulo-seguimiento">
        <div className="cabecera-panel">
          <h2 id="titulo-seguimiento">Seguimiento</h2>
          <Accion variante="secundaria" icono={Plus} onClick={() => setParametros({ accion: 'seguimiento' })}>Registrar seguimiento</Accion>
        </div>
        {seguimientos.length ? (
          <Tabla titulo="Seguimientos de la mascota" columnas={columnasSeguimiento}
            filas={seguimientos} clave={({ id_seguimiento }) => id_seguimiento} />
        ) : <Vacio icono={ClipboardList} titulo="Sin seguimientos registrados" />}
      </section>
      <section className="superficie">
        <div className="cabecera-panel">
          <h2>Citas de {mascota.nombre}</h2>
          <Accion to={`/citas?accion=agendar&mascota=${id}`} icono={Plus} variante="secundaria">Agendar cita</Accion>
        </div>
        {citas.length ? <Tabla titulo={`Citas de ${mascota.nombre}`} columnas={columnas} filas={citas} clave={(cita) => cita.id_cita} />
          : <Vacio icono={CalendarDays} titulo="Sin citas registradas" />}
      </section>
      <section className="eliminar-ficha" aria-label="Eliminar ficha">
        {seguimientos.length > 0
          ? <p>Esta mascota tiene seguimientos vinculados. Su ficha se conserva como parte del historial de seguimiento.</p>
          : citas.length
          ? <p>Esta mascota tiene citas vinculadas. Su ficha se conserva como parte del historial de la agenda.</p>
          : <Accion icono={Trash2} variante="peligro" onClick={() => { setProblema(''); setConfirmando(true); }}>Eliminar mascota</Accion>}
      </section>
      {(nuevoSeguimiento || seguimEditado) && (
        <FormularioSeguimiento key={seguimEditado?.id_seguimiento || 'nuevo'}
          mascota={mascota} seguimiento={seguimEditado} cerrar={cerrarSeguimiento} />
      )}
      {confirmando && (
        <Dialogo titulo={`¿Eliminar a ${mascota.nombre}?`} cerrar={() => setConfirmando(false)}>
          <p>Se eliminará su ficha del registro de mascotas.</p>
          <ErrorIntegrado mensaje={problema} />
          <div className="acciones-formulario">
            <Accion variante="secundaria" onClick={() => setConfirmando(false)}>Conservar ficha</Accion>
            <Accion variante="peligro-solido" onClick={eliminar}>Eliminar mascota</Accion>
          </div>
        </Dialogo>
      )}
    </>
  );
}

function FormularioSeguimiento({ mascota, seguimiento, cerrar }) {
  const { cambiar } = useClinica();
  const { campo, enviar, problema } = useFormulario(seguimiento || { motivo: '', fecha: '' }, (valores) => {
    cambiar((datos) => guardarSeguimiento(datos, mascota.id_mascota, valores, seguimiento?.id_seguimiento),
      seguimiento ? 'Cambios del seguimiento guardados.' : 'Seguimiento registrado.');
    cerrar();
  });

  return (
    <Dialogo titulo={seguimiento ? 'Editar seguimiento' : 'Registrar seguimiento'} cerrar={cerrar}>
      <form onSubmit={enviar} noValidate className="formulario-modal">
        <p>Mascota: <strong>{mascota.nombre}</strong></p>
        <ErrorIntegrado mensaje={problema} />
        <Campo {...campo('motivo')} etiqueta="Motivo" required />
        <Campo {...campo('fecha')} etiqueta="Fecha objetivo" type="date" required />
        <div className="acciones-formulario">
          <Accion variante="secundaria" onClick={cerrar}>Cancelar</Accion>
          <Accion type="submit">{seguimiento ? 'Guardar cambios' : 'Guardar seguimiento'}</Accion>
        </div>
      </form>
    </Dialogo>
  );
}
