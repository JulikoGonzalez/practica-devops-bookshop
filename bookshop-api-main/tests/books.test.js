// Archivo: tests/books.test.js
const request = require('supertest');
const app = require('../app');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Variables para guardar datos entre pasos
let sellerToken;
let buyerToken;
let bookId;

// Generamos emails únicos para no tener errores de "email repetido"
const uniqueId = Date.now();
const sellerEmail = `vendedor_${uniqueId}@test.com`;
const buyerEmail = `comprador_${uniqueId}@test.com`;

describe('Pruebas de la API de Libros', () => {

    // Antes de nada: Creamos dos usuarios (Vendedor y Comprador)
    beforeAll(async () => {
        // 1. Crear Vendedor y guardar su token
        await request(app).post('/authentication/signup').send({
            email: sellerEmail,
            password: 'password123'
        });
        const resSeller = await request(app).post('/authentication/signin').send({
            email: sellerEmail,
            password: 'password123'
        });
        sellerToken = resSeller.body.token;

        // 2. Crear Comprador y guardar su token
        await request(app).post('/authentication/signup').send({
            email: buyerEmail,
            password: 'password123'
        });
        const resBuyer = await request(app).post('/authentication/signin').send({
            email: buyerEmail,
            password: 'password123'
        });
        buyerToken = resBuyer.body.token;
    });

    // TEST 1: Crear un libro (POST /books)
    test('POST /books - Debería crear un libro correctamente', async () => {
        const res = await request(app)
            .post('/books')
            .set('Authorization', `Bearer ${sellerToken}`) // Usamos token del vendedor
            .send({
                title: 'El Señor de los Anillos',
                description: 'Libro de fantasía épica',
                price: 20.5,
                author: 'J.R.R. Tolkien'
            });

        expect(res.statusCode).toEqual(201); // Esperamos código 201 (Creado)
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('El Señor de los Anillos');

        bookId = res.body.id; // Guardamos el ID para usarlo luego
    });

    // TEST 2: Listar libros (GET /books)
    test('GET /books - Debería mostrar el libro recién creado', async () => {
        const res = await request(app).get('/books');

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();

        // Buscamos si nuestro libro está en la lista
        const foundBook = res.body.find(b => b.id === bookId);
        expect(foundBook).toBeTruthy();
        expect(foundBook.status).toBe('PUBLISHED');
    });

    // TEST 3: Comprar libro (POST /books/:id/buy)
    test('POST /books/:id/buy - El comprador debería poder comprar el libro', async () => {
        const res = await request(app)
            .post(`/books/${bookId}/buy`)
            .set('Authorization', `Bearer ${buyerToken}`) // Usamos token del comprador
            .send();

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toBe('Compra realizada con éxito');
        expect(res.body.book.status).toBe('SOLD'); // El estado debió cambiar a VENDIDO
    });

    // Limpieza final (Opcional, cerramos conexión a DB)
    afterAll(async () => {
        await prisma.$disconnect();
    });
});