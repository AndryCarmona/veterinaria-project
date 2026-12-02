import { ArrowDownRight, ArrowRight, CalendarDays, ClipboardList, Clock3, PawPrint, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Accion, Encabezado, Estado, Tabla, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { fechaLocal, fechaVisible, ordenarCitas, seguimientosParaInicio } from '../services/veterinariaService';

export default function Inicio() {
  const { datos } = useClinica();
  const ahora = new Date();
  const hoy = fechaLocal(ahora);
  const horaActual = ahora.toTimeString().slice(0, 5);
  const programadas = datos.citas.filter((cita) => cita.estado === 'Programada');
  const proximas = ordenarCitas(programadas.filter((cita) => cita.fecha > hoy
    || (cita.fecha === hoy && cita.hora >= horaActual))).slice(0, 5);
  const seguimientos = seguimientosParaInicio(datos, ahora);
  const columnasSeguimiento = [
    {
      etiqueta: 'Mascota',
      mostrar: ({ mascota_id }) => (
        <Link className="enlace" to={`/mascotas/${mascota_id}`}>{datos.mascotas.find(({ id_mascota }) => id_mascota === mascota_id)?.nombre}</Link>
      ),
    },
    { etiqueta: 'Motivo', mostrar: ({ motivo }) => motivo },
    { etiqueta: 'Fecha objetivo', mostrar: ({ fecha }) => fechaVisible(fecha) },
    { etiqueta: 'Aviso', mostrar: ({ aviso }) => <Estado valor={aviso} /> },
    {
      etiqueta: 'Acciones',
      mostrar: ({ id_seguimiento }) => (
        <div className="acciones-tabla">
          <Accion variante="secundaria" icono={CalendarDays} to={`/citas?accion=agendar&seguimiento=${id_seguimiento}`}>Agendar seguimiento</Accion>
        </div>
      ),
    },
  ];
  const indicadores = [
    { titulo: 'Mascotas registradas', cantidad: datos.mascotas.length, icono: PawPrint, ruta: '/mascotas', enlace: 'Ver mascotas', color: 'verde' },
    { titulo: 'Clientes registrados', cantidad: datos.clientes.length, icono: UsersRound, ruta: '/clientes', enlace: 'Ver clientes', color: 'azul' },
    { titulo: 'Citas pendientes de hoy', cantidad: programadas.filter((cita) => cita.fecha === hoy).length, icono: CalendarDays, ruta: `/citas?fecha=${hoy}&estado=Programada`, enlace: 'Ver citas de hoy', color: 'terracota' },
  ];

  return (
    <>
      <Encabezado titulo="Inicio" descripcion="Consulta la agenda y los registros de la clínica." />
      <section className="indicadores" aria-label="Indicadores de recepción">
        {indicadores.map(({ titulo, cantidad, icono: Icono, ruta, enlace, color }) => (
          <article key={titulo} className="superficie indicador">
            <div className="indicador-superior">
              <span className={`medallon ${color}`}><Icono size={21} aria-hidden="true" /></span>
              <Link to={ruta} className="indicador-enlace" aria-label={enlace}><ArrowDownRight size={20} aria-hidden="true" /></Link>
            </div>
            <p>{titulo}</p>
            <strong>{cantidad}</strong>
          </article>
        ))}
      </section>

      <section className="superficie panel-seguimiento" aria-labelledby="titulo-avisos">
        <div className="cabecera-panel">
          <div><h2 id="titulo-avisos">Avisos de seguimiento</h2><p>Controles pendientes vencidos, de hoy y de los próximos siete días.</p></div>
        </div>
        {seguimientos.length ? (
          <Tabla titulo="Avisos de seguimiento" columnas={columnasSeguimiento}
            filas={seguimientos} clave={({ id_seguimiento }) => id_seguimiento} />
        ) : <Vacio icono={ClipboardList} titulo="Sin avisos de seguimiento" />}
      </section>

      <div className="inicio-grid">
        <section className="superficie">
          <div className="cabecera-panel">
            <div><h2>Próximas citas</h2><p>Consultas por orden de fecha y hora.</p></div>
            <Link className="enlace" to="/citas">Ver agenda <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {proximas.length ? (
            <ul className="proximas">
              {proximas.map((cita) => {
                const mascota = datos.mascotas.find((actual) => actual.id_mascota === cita.mascota_id);
                return (
                  <li key={cita.id_cita}>
                    <div className="calendario" aria-hidden="true"><small>{fechaVisible(cita.fecha, { month: 'short' }).replace('.', '')}</small><strong>{Number(cita.fecha.slice(-2))}</strong></div>
                    <div className="proxima-info">
                      <Link to={`/mascotas/${cita.mascota_id}`}>{mascota?.nombre}</Link>
                      <p>{cita.motivo}</p>
                    </div>
                    <span className="hora"><span className="solo-lectura">{fechaVisible(cita.fecha)}, </span><Clock3 size={14} aria-hidden="true" />{cita.hora}</span>
                    <Estado valor={cita.estado} />
                  </li>
                );
              })}
            </ul>
          ) : <Vacio icono={CalendarDays} titulo="No hay próximas citas" />}
        </section>

        <section className="superficie accesos">
          <div className="cabecera-panel"><h2>Accesos rápidos</h2></div>
          <Link className="acceso" to="/mascotas/crear">
            <span className="medallon verde"><PawPrint size={19} aria-hidden="true" /></span>
            <span><strong>Registrar mascota</strong><small>Abre una ficha para un paciente.</small></span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="acceso" to="/citas?accion=agendar">
            <span className="medallon terracota"><CalendarDays size={19} aria-hidden="true" /></span>
            <span><strong>Agendar cita</strong><small>Reserva una consulta en la agenda.</small></span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="acceso" to="/clientes?accion=nuevo">
            <span className="medallon azul"><UsersRound size={19} aria-hidden="true" /></span>
            <span><strong>Nuevo cliente</strong><small>Agrega un propietario al directorio.</small></span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}
