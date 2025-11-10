// client/src/components/MascotaForm.js
import React, { useState, useEffect } from 'react';
import { createMascota, getClientes, getEspecies } from '../services/veterinariaService'; 

function MascotaForm({ onMascotaAdded }) {
    const [nombre, setNombre] = useState('');
    const [sexo, setSexo] = useState('');
    const [edad, setEdad] = useState('');
    const [ruac, setRuac] = useState('');
    const [peso, setPeso] = useState('');
    const [cliente_id, setClienteId] = useState('');
    const [especie_id, setEspecieId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [clientes, setClientes] = useState([]);
    const [especies, setEspecies] = useState([]);
    const [loading, setLoading] = useState(true);

    // ⭐ useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [clientesData, especiesData] = await Promise.all([
                    getClientes(),
                    getEspecies()
                ]);
                
                setClientes(clientesData);
                setEspecies(especiesData);

                // ⭐ Establecer valor inicial (opcional: el primer elemento o vacío)
                if (clientesData.length > 0) setClienteId(clientesData[0].id_cliente);
                if (especiesData.length > 0) setEspecieId(especiesData[0].id_especie);

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar los catálogos:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir a entero, asegurando que si está vacío, sea null (para opcionales)
        const parsedClienteId = cliente_id ? parseInt(cliente_id, 10) : null;
        const parsedEspecieId = especie_id ? parseInt(especie_id, 10) : null;

        // 2. Convertir Peso a float/double, o null si está vacío
        const parsedPeso = peso ? parseFloat(peso) : null;
        
        // Objeto con la data que espera tu API
        const nuevaMascota = { 
            nombre, 
            sexo, 
            edad: parseInt(edad, 10), 
            ruac, 
            peso: parsedPeso, 
            cliente_id: parsedClienteId, 
            especie_id: parsedEspecieId };

        try {
            await createMascota(nuevaMascota);
            alert('Mascota agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setNombre('');
            setSexo('');
            setEdad('');
            setRuac('');
            setPeso('');
            if (onMascotaAdded) {
                onMascotaAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar la mascota. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de clientes y especies...</h3>;
    }
    
    // Si no hay clientes o especies, el formulario no se puede usar.
    if (clientes.length === 0) return <h3>No se puede registrar una mascota: No hay Clientes registrados.</h3>;
    if (especies.length === 0) return <h3>No se puede registrar una mascota: No hay Especies registradas.</h3>;

    return (
        <form onSubmit={handleSubmit}>
            <h3>Agregar Nueva Mascota</h3>
            <input type="text" placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <input type="text" placeholder="Sexo" value={sexo} onChange={(e) => setSexo(e.target.value)} required />
            <input type="number" placeholder="Edad" value={edad} onChange={(e) => setEdad(e.target.value)} required />
            <input type="text" placeholder="RUAC" value={ruac} onChange={(e) => setRuac(e.target.value)} required />
            <input type="number" placeholder="Peso" value={peso} onChange={(e) => setPeso(e.target.value)} required />
            {/* DROPDOWN PARA CLIENTE */}
            <select value={cliente_id} onChange={(e) => setClienteId(e.target.value)} required>
                <option value="">Seleccione un Cliente</option>
                {clientes.map(cliente => (
                    <option key={cliente.id_cliente} value={cliente.id_cliente}>
                        {cliente.nombre}
                    </option>
                ))}
            </select>
            
            {/* DROPDOWN PARA ESPECIE */}
            <select value={especie_id} onChange={(e) => setEspecieId(e.target.value)} required>
                <option value="">Seleccione una Especie</option>
                {especies.map(especie => (
                    <option key={especie.id_especie} value={especie.id_especie}>
                        {especie.tipoEspecie}
                    </option>
                ))}
            </select>
            <button type="submit">Guardar Mascota</button>
        </form>
    );
}

export default MascotaForm;