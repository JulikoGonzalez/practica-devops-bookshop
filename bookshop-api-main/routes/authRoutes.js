// Archivo: routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Definimos las rutas requeridas en el PDF
router.post('/signup', authController.signup); // POST authentication/signup
router.post('/signin', authController.signin); // POST authentication/signin

module.exports = router;