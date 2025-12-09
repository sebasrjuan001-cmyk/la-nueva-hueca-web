const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../../database/models'); // Asegúrate de que esta ruta apunte a tu index.js de modelos

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me';

// Middleware para proteger rutas (puedes usarlo en otros archivos)
const protect = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No autorizado, falta token' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        res.status(401).json({ message: 'Token inválido' });
    }
};

// 1. POST /api/auth/login
router.post('/login', async (req, res) => {
    console.log('Login attempt:', req.body); // Para depuración
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña son obligatorios' });
    }

    try {
        // Buscar usuario en DB
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Credenciales inválidas (usuario no encontrado)' });
        }

        // Comparar contraseña
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Credenciales inválidas (contraseña incorrecta)' });
        }

        // Generar Token
        const token = jwt.sign(
            { id: user._id, username: user.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            username: user.username,
            redirectUrl: '/admin/' // Ruta a dónde ir tras login
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Error del servidor al intentar loguear' });
    }
});

// 2. Ruta de prueba para crear un admin rápido si no existe (Opcional)
router.post('/setup', async (req, res) => {
    try {
        const { username, password } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({ username, password: hashedPassword });
        res.json({ message: 'Usuario creado', user: newUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
module.exports.protect = protect;
