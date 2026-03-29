// Archivo: jobs/priceJob.js
const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const { sendEmail } = require('../utils/emailSender');

const prisma = new PrismaClient();

// Función que inicia la tarea programada
const startJob = () => {
    // CONFIGURACIÓN FINAL: Se ejecuta todos los Lunes a las 9:00 AM
    // '0 9 * * 1' -> Minuto 0, Hora 9, Cualquier día, Cualquier mes, Día Lunes
    cron.schedule('0 9 * * 1', async () => {
        console.log('⏰ Ejecutando revisión semanal de precios...');

        try {
            // Calculamos la fecha de hace 7 días
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            // Buscamos libros publicados hace más de 7 días y que no se hayan vendido
            const oldBooks = await prisma.book.findMany({
                where: {
                    status: 'PUBLISHED',
                    createdAt: {
                        lte: sevenDaysAgo // "Less than or equal" (anterior a) hace 7 días
                    }
                },
                include: {
                    owner: true // Necesitamos el email del dueño
                }
            });

            console.log(`🔎 Encontrados ${oldBooks.length} libros antiguos.`);

            // Enviamos un correo por cada libro encontrado
            for (const book of oldBooks) {
                await sendEmail(
                    book.owner.email,
                    'Sugerencia: Baja el precio de tu libro',
                    `Hola, tu libro "${book.title}" lleva más de 7 días publicado. ¡Quizás deberías bajar el precio!`
                );
            }
        } catch (error) {
            console.error('Error en el cron job:', error);
        }
    });
};

module.exports = startJob;