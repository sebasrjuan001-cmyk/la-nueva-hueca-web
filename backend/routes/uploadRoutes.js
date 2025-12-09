const express = require('express');
const router = express.Router();
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// 1. CONFIGURACIÓN CON CREDENCIALES NUEVAS
cloudinary.config({
    cloud_name: 'dswomsfo1',
    api_key: '295629672647325',
    api_secret: 'C2MJTkZFg81-kegnRij9CpIACwk'
});

// 2. CONFIGURACIÓN DEL ALMACENAMIENTO
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'lanuevahueca',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    },
});

const upload = multer({ storage: storage });

// 3. RUTA DE SUBIDA CON LOGS DETALLADOS
router.post('/', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            throw new Error("No se recibió ningún archivo de imagen.");
        }
        console.log("✅ ÉXITO: Imagen subida a Cloudinary:", req.file.path);
        res.json({ url: req.file.path });
    } catch (error) {
        // Aquí convertimos el error a texto para poder leerlo en la consola
        console.error("❌ ERROR CRÍTICO CLOUDINARY:", JSON.stringify(error, null, 2));

        // Si JSON.stringify no muestra nada, imprimimos el mensaje crudo
        if (JSON.stringify(error) === '{}') console.error("❌ ERROR (Mensaje):", error.message);

        res.status(500).json({
            message: "Error al subir imagen",
            error: error.message || "Error desconocido"
        });
    }
});

module.exports = router;
