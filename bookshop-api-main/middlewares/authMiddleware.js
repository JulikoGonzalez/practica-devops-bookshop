// Archivo: middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        // Buscamos el token en la cabecera (Header)
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Autenticación requerida' });
        }

        // Verificamos si el token es válido usando la palabra secreta
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

        // Guardamos el ID del usuario para usarlo luego
        req.userId = decodedToken.userId;

        next(); // Todo bien, pasa a la siguiente función
    } catch (error) {
        res.status(401).json({ error: 'Token inválido o expirado' });
    }
};