const { Content } = require('../../database/models');

// GET /api/content
const getContent = async (req, res) => {
    try {
        let content = await Content.findOne();
        if (!content) {
            // Initialize if not exists
            content = await Content.create({});
        }
        res.json(content);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/content (Admin)
const updateContent = async (req, res) => {
    try {
        let content = await Content.findOne();
        if (!content) {
            content = await Content.create(req.body);
        } else {
            content = await Content.findOneAndUpdate({}, req.body, { new: true, runValidators: true });
        }
        res.json(content);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getContent, updateContent };
