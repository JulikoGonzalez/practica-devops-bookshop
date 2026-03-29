// Archivo: routes/bookRoutes.js
const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const authMiddleware = require('../middlewares/authMiddleware');

// Rutas Públicas
router.get('/books', bookController.getBooks); // Consultar libros (Paginado/Búsqueda)

// Rutas Privadas (Necesitan login - authMiddleware)
router.post('/books', authMiddleware, bookController.createBook); // Crear libro
router.put('/books/:id', authMiddleware, bookController.updateBook); // Editar libro
router.post('/books/:id/buy', authMiddleware, bookController.buyBook); // Comprar libro
router.get('/me/books', authMiddleware, bookController.getMyBooks); // Mis libros

module.exports = router;