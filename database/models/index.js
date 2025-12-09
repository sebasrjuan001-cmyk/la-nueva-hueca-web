const mongoose = require('mongoose');

// --- Admin User Model ---
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

// --- Product / Moodboard Model ---
const productSchema = new mongoose.Schema({
    title: { type: String, required: [true, 'El título es obligatorio'] },
    price: { type: Number, required: [true, 'El precio es obligatorio'] },
    description: { type: String, default: '' }, // Optional description
    image: { type: String, required: [true, 'La imagen es obligatoria'] },
    category: {
        type: String,
        required: true,
        enum: {
            values: ['look', 'accessory'],
            message: 'Categoría inválida'
        },
        default: 'look'
    },
    tags: [String],
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true }
}, { timestamps: true });

// --- Global Content Model (Singleton) ---
const contentSchema = new mongoose.Schema({
    hero: {
        title: { type: String, default: "" },
        subtitle: { type: String, default: "" },
        badge: { type: String, default: "" },
        bannerImage: { type: String, default: "" }
    },
    esencia: {
        title: { type: String, default: "" },
        quote: { type: String, default: "" },
        description: { type: String, default: "" },
        image1: { type: String, default: "" }, // Esencia 1
        image2: { type: String, default: "" }  // Esencia 2
    },
    historia: {
        title: { type: String, default: "" },
        text: { type: String, default: "" },
        imageBeginnings: { type: String, default: "" },
        imageNow: { type: String, default: "" }
    },
    contact: {
        address: { type: String, default: "" },
        phone: { type: String, default: "" },
        whatsapp: { type: String, default: "" },
        schedule: { type: String, default: "" }, // Merged for simplicity or keep obj
        envios: { type: String, default: "" }
    },
    extras: {
        policies: { type: String, default: "" },
        lives: { type: String, default: "" },
        brandPhrases: { type: String, default: "" }
    },
    images: {
        logo: { type: String, default: "" }
    }
}, { collection: 'GlobalContent' }); // Explicit collection name as requested

module.exports = {
    User: mongoose.model('User', userSchema),
    Product: mongoose.model('Product', productSchema),
    Content: mongoose.model('Content', contentSchema)
};
