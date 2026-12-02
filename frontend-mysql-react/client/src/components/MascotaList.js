import { useState } from 'react';
import { ArrowUpRight, PawPrint, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Accion, Busqueda, Campo, Encabezado, Tabla, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { coincideBusqueda, getClientes, getEspecies, getMascotas } from '../services/veterinariaService';

export default function MascotaList() {
  const { datos } = useClinica();
  const [consulta, setConsulta] = useState('');
  const [especie, setEspecie] = useState('');
  const mascotas = getMascotas(datos);
  const clientes = getClientes(datos);
  const especies = getEspecies();
  const propietario = (mascota) => clientes.find((cliente) => cliente.id_cliente === mascota.cliente_id)?.nombre;
  const filas = mascotas.filter((mascota) => (!especie || mascota.especie_id === especie)
    && coincideBusqueda(consulta, mascota.nombre, propietario(mascota), mascota.ruac));
  const columnas = [
    {
      etiqueta: 'Mascota',
      mostrar: (mascota) => (
        <div className="registro">
          <span className="medallon medallon-pequeno"><PawPrint size={17} aria-hidden="true" /></span>
          <div><strong>{mascota.nombre}</strong><small>{mascota.sexo} · {mascota.edad} {mascota.edad === 1 ? 'año' : 'años'}</small></div>
        </div>
      ),
    },
    { etiqueta: 'Especie', mostrar: (mascota) => especies.find(({ id_especie }) => id_especie === mascota.especie_id)?.tipoEspecie },
    { etiqueta: 'Propietario', mostrar: propietario },
    { etiqueta: 'RUAC', mostrar: (mascota) => mascota.ruac || 'Sin registrar' },
    { etiqueta: 'Acciones', mostrar: (mascota) => <Link className="enlace" to={`/mascotas/${mascota.id_mascota}`} aria-label={`Ver ficha de ${mascota.nombre}`}>Ver ficha <ArrowUpRight size={16} aria-hidden="true" /></Link> },
  ];
  const alta = <Accion to="/mascotas/crear" icono={Plus}>Registrar mascota</Accion>;

  return (
    <>
      <Encabezado titulo="Mascotas" descripcion="Busca pacientes y consulta sus fichas clínicas." accion={alta} />
      <section className="superficie" aria-label="Directorio de mascotas">
        <div className="filtros">
          <Busqueda valor={consulta} cambiar={setConsulta} etiqueta="Buscar por nombre, propietario o RUAC" ejemplo="Buscar por nombre, propietario o RUAC" />
          <Campo nombre="filtro-especie" etiqueta="Especie" value={especie} onChange={(evento) => setEspecie(evento.target.value)}>
            <option value="">Todas las especies</option>
            {especies.map(({ id_especie, tipoEspecie }) => <option key={id_especie} value={id_especie}>{tipoEspecie}</option>)}
          </Campo>
        </div>
        {filas.length ? <Tabla titulo="Mascotas registradas" columnas={columnas} filas={filas} clave={(mascota) => mascota.id_mascota} /> : (
          <Vacio icono={PawPrint} titulo={mascotas.length ? 'No hay resultados' : 'Aún no hay mascotas'} accion={mascotas.length
            ? <Accion variante="secundaria" onClick={() => { setConsulta(''); setEspecie(''); }}>Limpiar filtros</Accion> : alta} />
        )}
      </section>
    </>
  );
}
