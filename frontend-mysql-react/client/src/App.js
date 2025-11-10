// client/src/App.js (Ejemplo)
import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import MascotaList from './components/MascotaList';
import MascotaForm from './components/MascotaForm';


// Componente simple de barra de navegación para moverse entre vistas
const Navbar = () => (
    <nav style={{ padding: '10px', background: '#f4f4f4' }}>
        <Link to="/" style={{ margin: '0 15px', textDecoration: 'none' }}>🏠 Home</Link>
        <Link to="/mascotas" style={{ margin: '0 15px', textDecoration: 'none' }}>🐾 Ver Mascotas</Link>
        <Link to="/mascotas/crear" style={{ margin: '0 15px', textDecoration: 'none' }}>✨ Crear Mascota</Link>
        <hr/>
    </nav>
);

function App() {
  return (
        // 2. Envolver toda la aplicación en BrowserRouter
        <BrowserRouter>
            <div className="App">
                <h1>Sistema de Gestión de Veterinaria</h1>
                
                {/* 3. Mostrar la barra de navegación en todas las páginas */}
                <Navbar /> 
                
                {/* 4. Definir las Rutas */}
                <Routes>
                    {/* Ruta para la página principal/Home */}
                    <Route path="/" element={<h2>Bienvenido al panel principal.</h2>} />
                    
                    {/* Ruta para ver el listado de mascotas */}
                    <Route path="/mascotas" element={<MascotaList />} />
                    
                    {/* Ruta para el formulario de creación de mascotas */}
                    <Route path="/mascotas/crear" element={<MascotaForm />} />
                    
                    {/* Opcional: Una ruta para el futuro CRUD de clientes */}
                    <Route path="/clientes" element={<h2>Gestión de Clientes (Futuro CRUD)</h2>} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;