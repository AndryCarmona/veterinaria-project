// client/src/components/MascotaList.js
import React, { useState, useEffect } from 'react';
import { getMascotas, deleteMascota, updateMascota, getClientes, getEspecies} from '../services/veterinariaService'; 

function MascotaList() {
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);
    // ⭐⭐ NUEVO ESTADO: Guarda la mascota que se está editando (o null si no hay edición)
    const [editingMascota, setEditingMascota] = useState(null);
    // ⭐⭐ NUEVO ESTADO: Guarda los cambios temporales del formulario
    const [formData, setFormData] = useState({});

    // ⭐⭐ NUEVOS ESTADOS para los catálogos de edición ⭐⭐
    const [clientes, setClientes] = useState([]);
    const [especies, setEspecies] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);

// 💡 1. Función para cargar o recargar los datos
    const fetchMascotas = () => {
        getMascotas()
            .then(data => {
                setMascotas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("No se pudieron cargar las mascotas:", err);
                setLoading(false);
            });
    };

// ⭐⭐ NUEVO useEffect: Carga los catálogos una sola vez ⭐⭐
    useEffect(() => {
        async function loadData() {
            // Cargar mascotas
            fetchMascotas(); 
            
            // Cargar catálogos
            try {
                const [clientesData, especiesData] = await Promise.all([
                    getClientes(),
                    getEspecies()
                ]);
                setClientes(clientesData);
                setEspecies(especiesData);
            } catch (error) {
                console.error("Error al cargar los catálogos de clientes/especies:", error);
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);
    
// 💡 3. Función para manejar la eliminación
    const handleDelete = async (id) => {
        // Pedir confirmación antes de eliminar
        if (window.confirm(`¿Estás seguro de que quieres eliminar la mascota con ID ${id}?`)) {
            try {
                await deleteMascota(id);
                alert(`Mascota con ID ${id} eliminada con éxito.`);
                
                // ⭐ Después de eliminar, recargamos la lista ⭐
                fetchMascotas(); 

            } catch (error) {
                console.error('Error al eliminar la mascota:', error);
                // Muestra un mensaje de error más específico si es posible
                alert('Hubo un error al intentar eliminar la mascota. Revisa la consola.');
            }
        }
    };

    // ⭐⭐⭐ FUNCIONES DE EDICIÓN ⭐⭐⭐
    
    // Al presionar "Editar", activa el modo de edición y pre-carga los datos
    const handleEdit = (mascota) => {
        setEditingMascota(mascota.id_mascota);
        setFormData({
            ...mascota,
            cliente_id: mascota.cliente_id || '', // Asegurar que sea string vacío si es null
            especie_id: mascota.especie_id || '',
        });
    };

    // Maneja los cambios en los inputs del formulario de edición
    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Envía la actualización
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Lógica de sanitización para asegurarnos que los campos numéricos sean números
            const updatedData = {
                ...formData,
                // Si el campo está vacío (ej. null), lo enviamos como null
                edad: formData.edad ? parseInt(formData.edad, 10) : null, 
                peso: formData.peso ? parseFloat(formData.peso) : null,
                // cliente_id y especie_id serán strings de ID válidos del select, 
                // o string vacío si la opción 'Seleccionar...' fuera válida, 
                // pero si usamos 'required' en el select, serán IDs.
                cliente_id: formData.cliente_id ? parseInt(formData.cliente_id, 10) : null,
                especie_id: formData.especie_id ? parseInt(formData.especie_id, 10) : null,
            };
            
            await updateMascota(editingMascota, updatedData);
            alert(`Mascota con ID ${editingMascota} actualizada.`);
            
            setEditingMascota(null);
            setFormData({});
            fetchMascotas(); // Recarga la lista
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            alert('Hubo un error al actualizar la mascota. Revise la consola.');
        }
    };
    
    // Si se cancela la edición
    const handleCancelEdit = () => {
        setEditingMascota(null);
        setFormData({});
    };

    if (loading || loadingCatalogs) return <p>Cargando datos...</p>;
    if (mascotas.length === 0) return <p>No hay mascotas registradas.</p>;
    
    // Si no hay catálogos, impedimos la edición
    if (clientes.length === 0) return <h3>Error: No hay clientes para editar la FK.</h3>;
    if (especies.length === 0) return <h3>Error: No hay especies para editar la FK.</h3>;
    return (
        <div>
            <h2>Lista de Mascotas</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Sexo</th> 
                        <th>Edad</th>
                        <th>RUAC</th>
                        <th>Peso</th>
                        <th>Cliente</th>
                        <th>Especie</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {mascotas.map(mascota => (
                        // RENDERIZAR FILA DE EDICIÓN O FILA NORMAL
                        (mascota.id_mascota === editingMascota) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={mascota.id_mascota}>
                                <td>{mascota.id_mascota}</td>
                                <td><input type="text" name="nombre" value={formData.nombre || ''} onChange={handleFormChange} /></td>
                                <td><input type="text" name="sexo" value={formData.sexo || ''} onChange={handleFormChange} /></td>
                                <td><input type="number" name="edad" value={formData.edad || ''} onChange={handleFormChange} /></td>
                                <td><input type="text" name="ruac" value={formData.ruac || ''} onChange={handleFormChange} /></td>
                                <td><input type="number" name="peso" value={formData.peso || ''} onChange={handleFormChange} /></td>
                                <td>
                                    <select name="cliente_id" value={formData.cliente_id || ''} onChange={handleFormChange} required>
                                        {/* Opción por defecto para manejar NULL o valores no seleccionados */}
                                        <option value="">-- Seleccionar Cliente --</option> 
                                        {clientes.map(cliente => (
                                            <option key={cliente.id_cliente} value={cliente.id_cliente}>
                                                {cliente.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                
                                {/* ⭐ SELECT para Especie */}
                                <td>
                                    <select name="especie_id" value={formData.especie_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Especie --</option>
                                        {especies.map(especie => (
                                            <option key={especie.id_especie} value={especie.id_especie}>
                                                {especie.tipoEspecie}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                <td>
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={mascota.id_mascota}>
                                <td>{mascota.id_mascota}</td> 
                                <td>{mascota.nombre}</td>
                                <td>{mascota.sexo}</td>
                                <td>{mascota.edad}</td>
                                <td>{mascota.ruac}</td>
                                <td>{mascota.peso}</td>
                                <td>{mascota.nombre_cliente || 'N/A'}</td>
                                <td>{mascota.tipoEspecie || 'N/A'}</td>
                                <td>
                                    <button onClick={() => handleEdit(mascota)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(mascota.id_mascota)}>
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        )
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default MascotaList;