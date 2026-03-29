// Archivo: app.js
const express = require('express');
const cors = require('cors');

// Importamos las rutas y el Cron Job
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const startJob = require('./jobs/priceJob'); // <--- NUEVO

const app = express();

app.use(express.json());
app.use(cors());

// Configuración de rutas
app.use('/authentication', authRoutes);
app.use('/', bookRoutes);

app.get('/', (req, res) => {
    res.send('API BookShop funcionando 🚀');
});

const PORT = process.env.PORT || 3000;

// Solo arrancamos el servidor y el cron si NO estamos testeando
if (process.env.NODE_ENV !== 'test') {
    // Iniciamos el Cron Job (el reloj)
    startJob(); // <--- NUEVO: Arranca la tarea programada

    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}

module.exports = app;