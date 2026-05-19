// server/controllers/categoryController.js
const Category = require('../models/Category');

const toSlug = (name) =>
  name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

// GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    return res.json(await Category.find().sort({ name: 1 }).lean());
  } catch (err) { next(err); }
};

// POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name required' });

    const slug     = toSlug(name);
    const category = new Category({ name, slug, description });
    await category.save();
    return res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'Category already exists' });
    next(err);
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const slug     = toSlug(name);
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, description },
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });
    return res.json(category);
  } catch (err) { next(err); }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
