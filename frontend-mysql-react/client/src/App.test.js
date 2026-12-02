import { render, screen, within } from '@testing-library/react';
import App from './App';
import { STORAGE_KEY } from './services/veterinariaService';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

test('muestra los indicadores y la agenda de recepción en el inicio', async () => {
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeVisible();
  const indicadores = screen.getByRole('region', { name: 'Indicadores de recepción' });
  expect(within(indicadores).getByText('Mascotas registradas')).toBeVisible();
  expect(within(indicadores).getByText('Clientes registrados')).toBeVisible();
  expect(within(indicadores).getByText('Citas pendientes de hoy')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Próximas citas' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Nala' })).toHaveAttribute('href', '/mascotas/mascota-nala');
});

test('respeta las colecciones vacías y permite registrar el primer propietario', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ clientes: [], mascotas: [], citas: [] }));
  window.history.replaceState(null, '', '/mascotas/crear');
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Primero registra un propietario' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Nuevo cliente' })).toHaveAttribute('href', '/clientes?accion=nuevo&volver=mascota');
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual({ clientes: [], mascotas: [], citas: [] });
});
