import { useState } from 'react';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Accion, Dialogo, Encabezado, ErrorIntegrado, Estado, NoEncontrado, Tabla, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { deleteMascota, fechaVisible, getEspecies, ordenarCitas } from '../services/veterinariaService';

export default function MascotaDetalle() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { datos, cambiar } = useClinica();
  const [confirmando, setConfirmando] = useState(false);
  const [problema, setProblema] = useState('');
  const mascota = datos.mascotas.find(({ id_mascota }) => id_mascota === id);
  if (!mascota) return <NoEncontrado mascota />;

  const cliente = datos.clientes.find(({ id_cliente }) => id_cliente === mascota.cliente_id);
  const especie = getEspecies().find(({ id_especie }) => id_especie === mascota.especie_id);
  const citas = ordenarCitas(datos.citas.filter(({ mascota_id }) => mascota_id === id));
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
      <section className="superficie">
        <div className="cabecera-panel">
          <h2>Citas de {mascota.nombre}</h2>
          <Accion to={`/citas?accion=agendar&mascota=${id}`} icono={Plus} variante="secundaria">Agendar cita</Accion>
        </div>
        {citas.length ? <Tabla titulo={`Citas de ${mascota.nombre}`} columnas={columnas} filas={citas} clave={(cita) => cita.id_cita} />
          : <Vacio icono={CalendarDays} titulo="Sin citas registradas" />}
      </section>
      <section className="eliminar-ficha" aria-label="Eliminar ficha">
        {citas.length
          ? <p>Esta mascota tiene citas vinculadas. Su ficha se conserva como parte del historial de la agenda.</p>
          : <Accion icono={Trash2} variante="peligro" onClick={() => { setProblema(''); setConfirmando(true); }}>Eliminar mascota</Accion>}
      </section>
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
