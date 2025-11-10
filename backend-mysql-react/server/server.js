const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); // Para permitir peticiones desde React

const app = express();
const port = 3001; // Puerto donde corre la API

app.use(cors());
app.use(express.json()); // Permite a Express leer cuerpos JSON

// Configuración de la Conexión a MySQL
// (Asegúrate de que estos datos coincidan con tu configuración de phpMyAdmin)
const db = mysql.createConnection({
    host: 'localhost',       // O la IP de tu servidor MySQL
    user: 'root',            // Tu usuario de MySQL
    // password: 'tu_password', // Tu contraseña de MySQL
    database: 'veterinaria_bd' // El nombre de la base de datos que quieres usar
});

// Prueba la conexión
db.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL: ' + err.stack);
        return;
    }
    console.log('Conexión exitosa a MySQL ID: ' + db.threadId);
});

// ----------------------------------------------------------------------
// R U T A S   D E L   A P I   R E S T   ( C R U D )
// ----------------------------------------------------------------------

// 1. CREATE (POST) - Crear un nueva mascota
app.post('/mascota', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { nombre, sexo, edad, ruac, peso, cliente_id, especie_id } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO mascota (nombre, sexo, edad, ruac, peso, cliente_id, especie_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [nombre, sexo, edad, ruac, peso, cliente_id, especie_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar a la mascota' });
        }
        return res.json({ message: 'Mascota agregada con éxito', id: result.insertId });
    });
});

//------------------------------------------------
// 2. READ (GET) 
// GET PARA LAS MASCOTAS
app.get('/mascota', (req, res) => {
    const sql = `
        SELECT 
            m.*, 
            c.nombre AS nombre_cliente, 
            e.tipoEspecie AS tipoEspecie
        FROM 
            mascota m
        LEFT JOIN 
            cliente c ON m.cliente_id = c.id_cliente
        LEFT JOIN 
            especie e ON m.especie_id = e.id_especie;
    `;
    db.query(sql, (err, result) => {
        if (err){
            console.error('*** ERROR REAL DE MYSQL ***', err.message, err.sqlMessage);
            return res.status(500).json({ Error: 'Error al obtener datos' });
        }
        return res.json(result);
    });
});

// GET PARA LOS CLIENTES
app.get('/clientes', (req, res) => {
    // Solo necesitamos el ID y el nombre
    const sql = 'SELECT * FROM cliente ORDER BY nombre';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener clientes:', err.message);
            return res.status(500).json({ Error: 'Error al obtener clientes' }); 
        }
        return res.json(result);
    });
});

//GET PARA LAS ESPECIES
app.get('/especies', (req, res) => {
    // Solo necesitamos el ID y el nombre de la especie (tipoEspecie)
    const sql = 'SELECT * FROM especie ORDER BY tipoEspecie';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener especies:', err.message);
            return res.status(500).json({ Error: 'Error al obtener especies' });
        }
        return res.json(result);
    });
});

//---------------------------------------------------------
// 3. UPDATE (PUT) - Actualizar una mascota existente
app.put('/mascota/:id', (req, res) => {
    // El ID se obtiene del parámetro de la URL
    const idMascota = req.params.id;
    // Los nuevos datos se obtienen del cuerpo de la petición
    const { nombre, sexo, edad, ruac, peso, cliente_id, especie_id } = req.body; 
    
    const sql = `UPDATE mascota 
                 SET nombre = ?, sexo = ?, edad = ?, ruac = ?, peso = ?, cliente_id = ?, especie_id = ?
                 WHERE id_mascota = ?`;

    // Array de valores: deben coincidir con el orden de los '?' en el SET, 
    // y el último valor es el idMascota para la cláusula WHERE.
    const values = [nombre, sexo, edad, ruac, peso, cliente_id, especie_id, idMascota];
    
    db.query(sql, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al actualizar el cliente con su mascota' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Mascota no encontrado' });
        }
        return res.json({ message: 'Mascota actualizada con éxito' });
    });
});

// 4. DELETE (DELETE) - Eliminar una mascota
app.delete('/mascota/:id', (req, res) => {
    // El ID se obtiene del parámetro de la URL
    const id = req.params.id;
    
    const sql = 'DELETE FROM mascota WHERE id_mascota = ?';
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al eliminar a la mascota' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Mascota no encontrado' });
        }
        return res.json({ message: 'Mascota eliminada con éxito' });
    });
});

// Inicia el servidor
app.listen(port, () => {
    console.log(`Servidor API corriendo en http://localhost:${port}`);
});