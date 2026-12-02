import { Pencil, Plus, UsersRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Accion, Busqueda, Campo, Dialogo, Encabezado, ErrorIntegrado, Tabla, useFormulario, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { coincideBusqueda, errorNumerosNombre, guardarCliente } from '../services/veterinariaService';

const inicial = { nombre: '', telefono: '', correo: '' };

export default function Clientes() {
  const { datos } = useClinica();
  const [parametros, setParametros] = useSearchParams();
  const consulta = parametros.get('buscar') || '';
  const nuevo = parametros.get('accion') === 'nuevo';
  const cliente = datos.clientes.find(({ id_cliente }) => id_cliente === parametros.get('editar'));
  const filas = datos.clientes.filter(({ nombre, telefono, correo }) => coincideBusqueda(consulta, nombre, telefono, correo));

  function actualizar(cambios, reemplazar = false) {
    const siguientes = new URLSearchParams(parametros);
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor) siguientes.set(clave, valor);
      else siguientes.delete(clave);
    }
    setParametros(siguientes, { replace: reemplazar });
  }

  const alta = <Accion icono={Plus} onClick={() => actualizar({ accion: 'nuevo' })}>Nuevo cliente</Accion>;
  const columnas = [
    {
      etiqueta: 'Cliente',
      mostrar: ({ nombre }) => <div className="registro"><span className="medallon medallon-pequeno azul" aria-hidden="true">{nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase()}</span><strong>{nombre}</strong></div>,
    },
    { etiqueta: 'Teléfono', mostrar: ({ telefono }) => telefono },
    { etiqueta: 'Correo', mostrar: ({ correo }) => correo || 'Sin correo' },
    {
      etiqueta: 'Mascotas',
      mostrar: ({ id_cliente }) => {
        const mascotas = datos.mascotas.filter(({ cliente_id }) => cliente_id === id_cliente);
        return mascotas.length ? <div className="enlaces-mascotas">{mascotas.map(({ id_mascota, nombre }) => <Link className="enlace" key={id_mascota} to={`/mascotas/${id_mascota}`}>{nombre}</Link>)}</div> : 'Sin mascotas';
      },
    },
    { etiqueta: 'Acciones', mostrar: ({ id_cliente, nombre }) => <button className="enlace" type="button" onClick={() => actualizar({ editar: id_cliente })} aria-label={`Editar a ${nombre}`}><Pencil size={15} aria-hidden="true" />Editar</button> },
  ];

  function cerrar() {
    actualizar({ editar: '', accion: '', volver: '' }, true);
  }

  return (
    <>
      <Encabezado titulo="Clientes" descripcion="Consulta los datos de contacto y las mascotas de cada propietario." accion={alta} />
      <section className="superficie" aria-label="Directorio de clientes">
        <div className="filtros">
          <Busqueda valor={consulta} cambiar={(buscar) => actualizar({ buscar }, true)} etiqueta="Buscar por nombre, teléfono o correo" ejemplo="Buscar por nombre, teléfono o correo" />
        </div>
        {filas.length ? <Tabla titulo="Clientes registrados" columnas={columnas} filas={filas} clave={({ id_cliente }) => id_cliente} />
          : <Vacio icono={UsersRound} titulo={datos.clientes.length ? 'No hay resultados' : 'Aún no hay clientes'}
            accion={datos.clientes.length ? <Accion variante="secundaria" onClick={() => actualizar({ buscar: '' }, true)}>Limpiar búsqueda</Accion> : alta} />}
      </section>
      {(nuevo || cliente) && <FormularioCliente key={cliente?.id_cliente || 'nuevo'} cliente={cliente} cerrar={cerrar} volver={parametros.get('volver')} />}
    </>
  );
}

function FormularioCliente({ cliente, cerrar, volver }) {
  const { cambiar } = useClinica();
  const navegar = useNavigate();
  const { campo, enviar, problema } = useFormulario(cliente || inicial, (valores) => {
    cambiar((datos) => guardarCliente(datos, valores, cliente?.id_cliente), cliente ? 'Cambios del cliente guardados.' : 'Cliente registrado.');
    if (volver === 'mascota') navegar('/mascotas/crear', { replace: true });
    else cerrar();
  });

  return (
    <Dialogo titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'} cerrar={cerrar}>
      <form onSubmit={enviar} noValidate className="formulario-modal">
        <ErrorIntegrado mensaje={problema} />
        <Campo {...campo('nombre', { impedir: errorNumerosNombre })} etiqueta="Nombre" autoComplete="name" required />
        <Campo {...campo('telefono')} etiqueta="Teléfono" type="tel" autoComplete="tel" required />
        <Campo {...campo('correo')} etiqueta="Correo (opcional)" type="email" autoComplete="email" />
        <div className="acciones-formulario">
          <Accion variante="secundaria" onClick={cerrar}>Cancelar</Accion>
          <Accion type="submit">{cliente ? 'Guardar cambios' : 'Guardar cliente'}</Accion>
        </div>
      </form>
    </Dialogo>
  );
}
