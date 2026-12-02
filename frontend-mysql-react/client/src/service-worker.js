import { clientsClaim } from 'workbox-core';
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';

// Las actualizaciones esperan a que se cierren las ventanas de la versión anterior.
clientsClaim();

// CRA inyecta la lista de archivos de cada compilación.
// eslint-disable-next-line no-restricted-globals
precacheAndRoute(self.__WB_MANIFEST);

const inicio = createHandlerBoundToURL(`${process.env.PUBLIC_URL}/index.html`);
registerRoute(
  ({ sameOrigin, request, url }) => sameOrigin && request.mode === 'navigate' && !/\.[^/]+$/.test(url.pathname),
  inicio,
);
