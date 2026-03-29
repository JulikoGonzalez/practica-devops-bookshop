// Archivo: controllers/bookController.js
const { PrismaClient } = require('@prisma/client');
const { sendEmail } = require('../utils/emailSender');

const prisma = new PrismaClient();

// 1. Crear libro (POST /books)
exports.createBook = async (req, res) => {
    try {
        const { title, description, price, author } = req.body;

        const book = await prisma.book.create({
            data: {
                title,
                description,
                price: parseFloat(price),
                author,
                ownerId: req.userId, // El dueño es el usuario logueado
                status: 'PUBLISHED'
            }
        });

        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear el libro' });
    }
};

// 2. Editar libro (PUT /books/:id)
exports.updateBook = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, price, author } = req.body;

        // Buscar el libro para ver si existe y si soy el dueño
        const book = await prisma.book.findUnique({ where: { id: parseInt(id) } });

        if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
        if (book.ownerId !== req.userId) {
            return res.status(403).json({ error: 'No tienes permiso para editar este libro' });
        }

        const updatedBook = await prisma.book.update({
            where: { id: parseInt(id) },
            data: { title, description, price: parseFloat(price), author }
        });

        res.json(updatedBook);
    } catch (error) {
        res.status(500).json({ error: 'Error al editar el libro' });
    }
};

// 3. Comprar libro (POST /books/:id/buy)
exports.buyBook = async (req, res) => {
    try {
        const { id } = req.params;

        const book = await prisma.book.findUnique({
            where: { id: parseInt(id) },
            include: { owner: true } // Traemos datos del dueño para el email
        });

        if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
        if (book.status === 'SOLD') return res.status(400).json({ error: 'El libro ya está vendido' });
        if (book.ownerId === req.userId) return res.status(400).json({ error: 'No puedes comprar tu propio libro' });

        // Actualizar estado a VENDIDO
        const soldBook = await prisma.book.update({
            where: { id: parseInt(id) },
            data: {
                status: 'SOLD',
                soldAt: new Date()
            }
        });

        // Enviar email al vendedor (Requisito)
        await sendEmail(
            book.owner.email,
            '¡Tu libro ha sido vendido!',
            `Hola, el libro "${book.title}" ha sido comprado.`
        );

        res.json({ message: 'Compra realizada con éxito', book: soldBook });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Error al comprar el libro' });
    }
};

// 4. Mis libros (GET /me/books)
exports.getMyBooks = async (req, res) => {
    try {
        const books = await prisma.book.findMany({
            where: { ownerId: req.userId }
        });
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener tus libros' });
    }
};

// 5. Listar libros públicos (GET /books)
exports.getBooks = async (req, res) => {
    try {
        // Paginación y búsqueda
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || ''; // Búsqueda por título o autor

        const whereClause = {
            status: 'PUBLISHED', // Solo publicados
            OR: [
                { title: { contains: search } }, // Contiene el texto en título
                { author: { contains: search } } // O contiene el texto en autor
            ]
        };

        const books = await prisma.book.findMany({
            where: whereClause,
            skip: skip,
            take: limit,
            orderBy: { createdAt: 'desc' }
        });

        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Error al listar libros' });
    }
};