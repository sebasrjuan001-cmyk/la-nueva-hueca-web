require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Content, Product } = require('../database/models');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lanuevahueca');
        console.log('MongoDB Connected');

        // 1. Create Admin
        await User.deleteMany({});
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        await User.create({
            username: 'admin',
            password: hashedPassword
        });
        console.log('Admin user created (admin / admin123)');

        // 2. Create Default Content
        await Content.deleteMany({});
        await Content.create({
            hero: {
                title: "Somos tendencia porque nunca dejamos de transformarnos.",
                subtitle: "Aquí la moda cambia tan rápido como tú.",
                badge: "Envíos a todo Ecuador — desde $5"
            },
            esencia: {
                title: "La constante reinvención",
                quote: "“La innovación es nuestro inventario; la creatividad, nuestra marca.”",
                description: "En La Nueva Hueca no creemos en los catálogos fijos. Nuestra colección se reinventa semanalmente."
            },
            contact: {
                address: "Av. 24 de Mayo, frente la bahía / antiguo terminal; Manta, Manabí.",
                phone: "0998413007",
                whatsapp: "593998413007",
                schedule: { weekdays: "Lun–Sáb: 9:00 – 19:00", sunday: "Dom: 9:30 – 15:00" }
            }
        });
        console.log('Default content created');

        // 3. Create Sample Products (Optional, just to not have empty grid)
        // We won't create them here to avoid messing up paths if images don't exist, 
        // but the CMS handles empty states gracefully.

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
