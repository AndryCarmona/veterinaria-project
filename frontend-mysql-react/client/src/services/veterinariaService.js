import axios from 'axios';

// 💡 URL base de tu API de Node.js/Express
const API_URL = 'http://localhost:3001'; 

// 1. FUNCION READ (GET) - Obtener todas las mascotas
export const getMascotas = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/mascota`); 
        // Retorna los datos (el array de mascotas)
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las mascotas:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const getClientes = async () => {
    try {
        const response = await axios.get(`${API_URL}/clientes`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de clientes:", error);
        return []; 
    }
};
export const getEspecies = async () => {
    try {
        const response = await axios.get(`${API_URL}/especies`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de especies:", error);
        return []; 
    }
};

// 2. FUNCION CREATE (POST) - Crear una nueva mascota
// Recibe los datos de la mascota como argumento
export const createMascota = async (mascotaData) => {
    try {
        const response = await axios.post(`${API_URL}/mascota`, mascotaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear la mascota:", error);
        throw error; 
    }
};

// 3. FUNCIÓN DELETE (DELETE) - Eliminar una mascota existente
export const deleteMascota = async (mascota_id) => {
    try {
        // La URL incluye el ID de la mascota a eliminar
        const response = await axios.delete(`${API_URL}/mascota/${mascota_id}`);
        return response.data; 
    } catch (error) {
        console.error("Error al eliminar la mascota:", error);
        throw error; 
    }
};

// 4. FUNCIÓN UPDATE (PUT) - Actualizar valores de las mascota
export const updateMascota = async (id, mascotaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/mascota/${id}`, mascotaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la mascota:", error);
        throw error; 
    }
};