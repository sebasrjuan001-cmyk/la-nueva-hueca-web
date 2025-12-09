const { Product } = require('../../database/models');

// GET /api/products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({ active: true }).sort({ order: 1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/products (Admin)
const createProduct = async (req, res) => {
    try {
        const { title, image, price, category } = req.body;

        // Strict Validation
        if (!title || !image || !price) {
            return res.status(400).json({ message: 'Título, Precio e Imagen son obligatorios.' });
        }
        if (!['look', 'accessory'].includes(category)) {
            return res.status(400).json({ message: 'Categoría inválida.' });
        }

        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/products/:id (Admin)
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/products/reorder (Admin)
const reorderProducts = async (req, res) => {
    const { order } = req.body; // Array of IDs in new order
    try {
        const updates = order.map((id, index) => {
            return Product.findByIdAndUpdate(id, { order: index });
        });
        await Promise.all(updates);
        res.json({ message: 'Products reordered' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct, reorderProducts };
