import { useNavigate, useParams } from 'react-router-dom';
import { PawPrint, Plus } from 'lucide-react';
import { Accion, Campo, Encabezado, ErrorIntegrado, NoEncontrado, useFormulario, Vacio } from './Interfaz';
import { useClinica } from '../services/ClinicaContext';
import { createMascota, errorNumerosNombre, errorPeso, getClientes, getEspecies, getMascotas, updateMascota } from '../services/veterinariaService';

const inicial = { nombre: '', sexo: '', edad: '', ruac: '', peso: '', cliente_id: '', especie_id: '' };

export default function MascotaForm() {
  const { id } = useParams();
  const { datos } = useClinica();
  const mascota = getMascotas(datos).find(({ id_mascota }) => id_mascota === id);
  return id && !mascota ? <NoEncontrado mascota /> : <Formulario key={id || 'alta'} mascota={mascota} />;
}

function Formulario({ mascota }) {
  const { datos, cambiar } = useClinica();
  const navegar = useNavigate();
  const clientes = getClientes(datos);
  const volver = mascota ? `/mascotas/${mascota.id_mascota}` : '/mascotas';
  const { campo, enviar, problema } = useFormulario(mascota || inicial, (valores) => {
    const id = cambiar((actual) => mascota ? updateMascota(actual, mascota.id_mascota, valores) : createMascota(actual, valores),
      mascota ? 'Cambios de la mascota guardados.' : 'Mascota registrada.');
    navegar(`/mascotas/${id}`);
  });

  return (
    <>
      <Encabezado titulo={mascota ? 'Editar mascota' : 'Registrar mascota'} descripcion="Completa los datos de la ficha y selecciona a su propietario." volver={volver} etiquetaVolver={mascota ? 'Volver a la ficha' : 'Volver a mascotas'} />
      <section className="superficie formulario-panel">
        {clientes.length ? (
          <form noValidate onSubmit={enviar} className="formulario">
            <h2>Datos de la mascota</h2>
            <ErrorIntegrado mensaje={problema} />
            <div className="campos">
              <Campo {...campo('nombre', { impedir: errorNumerosNombre })} etiqueta="Nombre" required />
              <Campo {...campo('especie_id')} etiqueta="Especie" required>
                <option value="">Selecciona una especie</option>
                {getEspecies().map(({ id_especie, tipoEspecie }) => <option key={id_especie} value={id_especie}>{tipoEspecie}</option>)}
              </Campo>
              <Campo {...campo('sexo')} etiqueta="Sexo" required>
                <option value="">Selecciona el sexo</option>
                <option>Hembra</option><option>Macho</option>
              </Campo>
              <Campo {...campo('edad')} etiqueta="Edad (años)" type="number" min="0" step="1" required />
              <Campo {...campo('peso', { validar: errorPeso })} etiqueta="Peso (kg)" type="number" min="0" step="any" required />
              <Campo {...campo('ruac')} etiqueta="RUAC (opcional)" />
              <Campo {...campo('cliente_id')} etiqueta="Propietario" required>
                <option value="">Selecciona un propietario</option>
                {clientes.map(({ id_cliente, nombre }) => <option key={id_cliente} value={id_cliente}>{nombre}</option>)}
              </Campo>
            </div>
            <div className="acciones-formulario">
              <Accion to={volver} variante="secundaria">Cancelar</Accion>
              <Accion type="submit">{mascota ? 'Guardar cambios' : 'Guardar mascota'}</Accion>
            </div>
          </form>
        ) : <Vacio icono={PawPrint} titulo="Primero registra un propietario" descripcion="Cada ficha debe estar asociada a un cliente del directorio." accion={<Accion to="/clientes?accion=nuevo&volver=mascota" icono={Plus}>Nuevo cliente</Accion>} />}
      </section>
    </>
  );
}
