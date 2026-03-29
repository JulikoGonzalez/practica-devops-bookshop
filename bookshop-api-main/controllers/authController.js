// Archivo: controllers/authController.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

// Registro de usuario (Signup)
exports.signup = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validar si el usuario ya existe (Regla: Email único)
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        // 2. Hashear la contraseña (Regla: Password hasheado)
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Crear el usuario
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            },
        });

        res.status(201).json({ message: 'Usuario creado exitosamente', userId: user.id });
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar usuario' });
    }
};

// Inicio de sesión (Signin)
exports.signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Buscar usuario
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // 2. Verificar contraseña
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // 3. Generar Token JWT (Requisito: Autenticación con JWT)
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: '24h',
        });

        res.json({ token });
    } catch (error) {
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
};