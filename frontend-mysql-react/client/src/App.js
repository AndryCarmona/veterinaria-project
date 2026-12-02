import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { CalendarDays, ChevronRight, CircleCheck, House, PawPrint, UsersRound, X } from 'lucide-react';
import MascotaList from './components/MascotaList';
import MascotaForm from './components/MascotaForm';
import MascotaDetalle from './components/MascotaDetalle';
import Clientes from './components/Clientes';
import Citas from './components/Citas';
import Inicio from './components/Inicio';
import { ErrorIntegrado, NoEncontrado } from './components/Interfaz';
import { ClinicaProvider, useClinica } from './services/ClinicaContext';
import { fechaLocal, fechaVisible } from './services/veterinariaService';
import './App.css';

const secciones = [
  { ruta: '/', nombre: 'Inicio', icono: House },
  { ruta: '/mascotas', nombre: 'Mascotas', icono: PawPrint },
  { ruta: '/clientes', nombre: 'Clientes', icono: UsersRound },
  { ruta: '/citas', nombre: 'Citas', icono: CalendarDays },
];

function Panel() {
  const { datos, error, aviso, setAviso } = useClinica();
  const { pathname } = useLocation();
  const principal = useRef(null);
  const rutaAnterior = useRef(pathname);
  const seccion = secciones.find(({ ruta }) => ruta === '/' ? pathname === '/' : pathname === ruta || pathname.startsWith(`${ruta}/`));

  useEffect(() => {
    document.title = `${seccion?.nombre || 'Página no encontrada'} | Veterinaria`;
    if (rutaAnterior.current !== pathname) {
      rutaAnterior.current = pathname;
      window.scrollTo(0, 0);
      principal.current?.focus({ preventScroll: true });
    }
  }, [pathname, seccion]);

  return (
    <div className="aplicacion">
      <a href="#contenido" className="salto">Ir al contenido</a>
      <aside className="lateral">
        <NavLink to="/" className="marca">
          <span className="marca-icono"><PawPrint size={22} aria-hidden="true" /></span>
          <span><strong>Veterinaria</strong><small>Panel de recepción</small></span>
        </NavLink>
        <nav aria-label="Navegación principal">
          {secciones.map(({ ruta, nombre, icono: Icono }) => (
            <NavLink to={ruta} end={ruta === '/'} key={ruta} className="nav-enlace">
              <Icono size={19} aria-hidden="true" />
              <span>{nombre}</span>
            </NavLink>
          ))}
        </nav>
        <div className="local"><span aria-hidden="true" />Datos en este navegador</div>
      </aside>

      <div className="area">
        <div className="barra">
          <span className="ruta"><span>Recepción</span><ChevronRight size={14} aria-hidden="true" /><strong>{seccion?.nombre || 'Página no encontrada'}</strong></span>
          <span className="fecha-barra"><CalendarDays size={16} aria-hidden="true" />{fechaVisible(fechaLocal(), { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>
        <main className="contenido" id="contenido" tabIndex={-1} ref={principal}>
          <ErrorIntegrado mensaje={error} />
          <div role="status">
            {aviso && (
              <div className="aviso aviso-exito">
                <CircleCheck size={18} aria-hidden="true" />
                <span>{aviso}</span>
                <button type="button" className="icono-boton" aria-label="Cerrar aviso" onClick={() => setAviso('')}><X size={17} aria-hidden="true" /></button>
              </div>
            )}
          </div>
          {datos && !error && (
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/mascotas" element={<MascotaList />} />
              <Route path="/mascotas/crear" element={<MascotaForm key="alta" />} />
              <Route path="/mascotas/:id" element={<MascotaDetalle />} />
              <Route path="/mascotas/:id/editar" element={<MascotaForm key="edicion" />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/citas" element={<Citas />} />
              <Route path="*" element={<NoEncontrado />} />
            </Routes>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return <BrowserRouter><ClinicaProvider><Panel /></ClinicaProvider></BrowserRouter>;
}
