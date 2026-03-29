// Archivo: utils/emailSender.js

// Simulamos el envío de un email mostrando el mensaje en la consola
exports.sendEmail = async (to, subject, text) => {
    console.log('----------------------------------------------------');
    console.log(`📧 SIMULACIÓN DE EMAIL ENVIADO`);
    console.log(`PARA: ${to}`);
    console.log(`ASUNTO: ${subject}`);
    console.log(`MENSAJE: ${text}`);
    console.log('----------------------------------------------------');
};