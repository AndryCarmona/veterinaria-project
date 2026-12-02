# Huellitas

Panel de recepción para administrar mascotas, propietarios, citas y seguimientos. Usa React, Create React App y React Router.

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

## Instalar y usar sin conexión

Abre una compilación de producción desde una URL HTTPS o desde `localhost`. En Chrome o Edge, usa la opción **Instalar Huellitas** del navegador. En Safari para iPhone o iPad, abre **Compartir → Agregar a pantalla de inicio**.

Para probar la instalación local, ejecuta `npm run build` y luego `npx serve -s build`.

Abre la aplicación con conexión la primera vez para que el navegador guarde sus archivos. Después puedes abrir Inicio, Mascotas, Clientes y Citas, y guardar cambios locales sin conexión. La opción de instalación y el modo sin conexión se habilitan en la compilación de producción. [Documentación de Create React App sobre PWA](https://create-react-app.dev/docs/making-a-progressive-web-app/)

Los datos siguen guardándose en el navegador y no se sincronizan entre dispositivos. Si hay una actualización lista, cierra las ventanas y pestañas de Huellitas y vuelve a abrirla para usar la nueva versión.

## Configurar Vercel

1. En Vercel, elige **Add New → Project** e importa `AndryCarmona/veterinaria-project`.
2. Selecciona `frontend-mysql-react/client` como **Root Directory** y **Create React App** como **Framework Preset**.
3. Usa `npm ci` como **Install Command**, `npm run build` como **Build Command** y `build` como **Output Directory**. Deja vacía la configuración de variables de entorno.
4. Usa una vista previa de la rama para abrir y recargar directamente `/mascotas/crear` y `/citas` antes de publicar.

El archivo `vercel.json` sirve `index.html` en rutas de la aplicación para que React Router resuelva las URL directas.
