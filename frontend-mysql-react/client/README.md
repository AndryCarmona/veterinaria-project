# Veterinaria

Panel de recepción para administrar mascotas, propietarios y citas. Usa React, Create React App y React Router.

## Ejecutar en desarrollo

Usa Node.js 20 o superior con npm. Desde la raíz del repositorio:

```sh
cd frontend-mysql-react/client
npm ci
npm start
```

Abre http://localhost:3000. El panel funciona en el navegador con almacenamiento local habilitado. En la primera visita se cargan registros ficticios y citas con fechas calculadas a partir de ese día. Los cambios se conservan en el mismo navegador y origen, bajo la clave `veterinaria:recepcion:v1`. Cada origen, incluida una URL de vista previa, tiene su propio conjunto de datos.

## Probar y compilar

```sh
npm test -- --watchAll=false
npm run build
```

La compilación genera el sitio estático en `build`.

## Configurar Vercel

1. En Vercel, elige **Add New → Project** e importa `AndryCarmona/veterinaria-project`.
2. Selecciona `frontend-mysql-react/client` como **Root Directory** y **Create React App** como **Framework Preset**.
3. Usa `npm ci` como **Install Command**, `npm run build` como **Build Command** y `build` como **Output Directory**. Deja vacía la configuración de variables de entorno.
4. Usa una vista previa de la rama para abrir y recargar directamente `/mascotas/crear` y `/citas` antes de publicar.

El archivo `vercel.json` sirve `index.html` en rutas de la aplicación para que React Router resuelva las URL directas.
