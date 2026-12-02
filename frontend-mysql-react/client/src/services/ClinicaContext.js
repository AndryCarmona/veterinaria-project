import { createContext, useContext, useEffect, useState } from 'react';
import { guardarDatos, leerDatos, STORAGE_KEY } from './veterinariaService';

const ClinicaContext = createContext(null);

export function ClinicaProvider({ children }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    function cargar() {
      try {
        setDatos(leerDatos());
        setError('');
      } catch (fallo) {
        setError(fallo.message);
      }
    }

    function actualizar(evento) {
      if (evento.key === STORAGE_KEY || evento.key === null) cargar();
    }

    cargar();
    window.addEventListener('storage', actualizar);
    return () => window.removeEventListener('storage', actualizar);
  }, []);

  function cambiar(operacion, mensaje) {
    setAviso('');
    const resultado = operacion(leerDatos());
    guardarDatos(resultado.datos);
    setDatos(resultado.datos);
    setAviso(mensaje);
    return resultado.id;
  }

  return (
    <ClinicaContext.Provider value={{ datos, error, aviso, setAviso, cambiar }}>
      {children}
    </ClinicaContext.Provider>
  );
}

export const useClinica = () => useContext(ClinicaContext);
