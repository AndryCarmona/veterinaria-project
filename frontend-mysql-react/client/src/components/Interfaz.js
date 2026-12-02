import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Accion({ icono: Icono, to, children, variante = 'primaria', ...props }) {
  const contenido = <>{Icono && <Icono size={17} aria-hidden="true" />}{children}</>;
  const className = `boton boton-${variante}`;
  return to
    ? <Link className={className} to={to} {...props}>{contenido}</Link>
    : <button className={className} type="button" {...props}>{contenido}</button>;
}

export function Encabezado({ titulo, descripcion, accion, volver, etiquetaVolver }) {
  return (
    <header className="encabezado">
      <div>
        {volver && <Link className="volver" to={volver}><ArrowLeft size={16} aria-hidden="true" />{etiquetaVolver}</Link>}
        <h1>{titulo}</h1>
        {descripcion && <p>{descripcion}</p>}
      </div>
      {accion}
    </header>
  );
}

export function Campo({ nombre, etiqueta, error, ayuda, children, ...props }) {
  const id = `campo-${nombre}`;
  const atributos = {
    id,
    name: nombre,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
    ...props,
  };
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children ? <select {...atributos}>{children}</select> : <input {...atributos} />}
      {ayuda && <small id={`${id}-ayuda`}>{ayuda}</small>}
      {error && <small id={`${id}-error`} className="error-campo">{error}</small>}
    </div>
  );
}

export function Busqueda({ valor, cambiar, etiqueta, ejemplo }) {
  return (
    <label className="busqueda">
      <span className="solo-lectura">{etiqueta}</span>
      <Search size={17} aria-hidden="true" />
      <input type="search" placeholder={ejemplo} value={valor} onChange={(evento) => cambiar(evento.target.value)} />
    </label>
  );
}

export function Vacio({ icono: Icono, titulo, descripcion, accion }) {
  return (
    <div className="vacio">
      <span className="medallon"><Icono size={21} aria-hidden="true" /></span>
      <h3>{titulo}</h3>
      {descripcion && <p>{descripcion}</p>}
      {accion}
    </div>
  );
}

/* eslint-disable jsx-a11y/no-redundant-roles -- Conserva la semántica de tabla en la vista móvil de tarjetas. */
export function Tabla({ titulo, columnas, filas, clave }) {
  return (
    <table className="tabla" aria-label={titulo} role="table">
      <thead role="rowgroup">
        <tr role="row">{columnas.map(({ etiqueta }) => <th key={etiqueta} scope="col" role="columnheader">{etiqueta}</th>)}</tr>
      </thead>
      <tbody role="rowgroup">
        {filas.map((fila) => (
          <tr key={clave(fila)} role="row">
            {columnas.map(({ etiqueta, mostrar }, indice) => (
              <td key={etiqueta} role="cell">
                {indice > 0 && etiqueta !== 'Acciones' && <span className="etiqueta-movil" aria-hidden="true">{etiqueta}</span>}
                <div>{mostrar(fila)}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
/* eslint-enable jsx-a11y/no-redundant-roles */

export function Estado({ valor }) {
  return <span className={`estado ${valor.toLowerCase()}`}>{valor}</span>;
}

export function Dialogo({ titulo, children, cerrar }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialogo = ref.current;
    const origen = document.activeElement;
    dialogo.showModal();
    return () => {
      dialogo.close();
      if (origen instanceof HTMLElement && origen.isConnected) origen.focus();
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="titulo-dialogo" onCancel={(evento) => { evento.preventDefault(); cerrar(); }}>
      <h2 id="titulo-dialogo">{titulo}</h2>
      {children}
    </dialog>
  );
}

export function useFormulario(inicial, guardar) {
  const [valores, setValores] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [rechazados, setRechazados] = useState({});
  const [problema, setProblema] = useState('');

  function campo(nombre, { impedir, validar } = {}) {
    const onPaste = impedir && ((evento) => {
      const error = impedir(evento.clipboardData.getData('text'));
      if (error) {
        evento.preventDefault();
        setRechazados((anteriores) => ({ ...anteriores, [nombre]: error }));
      }
    });

    return {
      nombre,
      value: valores[nombre],
      error: rechazados[nombre] || errores[nombre],
      onPaste,
      onChange: (evento) => {
        const valor = evento.target.value;
        const error = impedir?.(valor);
        if (impedir) setRechazados((anteriores) => ({ ...anteriores, [nombre]: error }));
        if (error) return;
        setValores((anteriores) => ({ ...anteriores, [nombre]: valor }));
        setErrores((anteriores) => ({ ...anteriores, [nombre]: validar?.(valor) }));
      },
    };
  }

  function enviar(evento) {
    evento.preventDefault();
    const enfocarPrimerError = (campos) => Array.from(evento.currentTarget.elements)
      .find((elemento) => campos[elemento.name])?.focus();

    if (Object.values(rechazados).some(Boolean)) {
      enfocarPrimerError(rechazados);
      return;
    }

    setProblema('');
    setErrores({});
    try {
      guardar(valores);
    } catch (error) {
      if (error.campos) {
        setErrores(error.campos);
        enfocarPrimerError(error.campos);
      }
      setProblema(error.message);
    }
  }

  return { campo, enviar, problema };
}

export function ErrorIntegrado({ mensaje }) {
  return mensaje ? <p className="aviso aviso-error" role="alert">{mensaje}</p> : null;
}
export function NoEncontrado({ mascota = false }) {
  return (
    <Encabezado
      titulo={mascota ? 'Mascota no encontrada' : 'Página no encontrada'}
      descripcion={mascota ? 'Esta ficha ya no está disponible.' : 'La dirección que abriste no corresponde a una sección del panel.'}
      accion={<Accion to={mascota ? '/mascotas' : '/'}>{mascota ? 'Volver a mascotas' : 'Volver al inicio'}</Accion>}
    />
  );
}
