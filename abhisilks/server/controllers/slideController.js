// server/controllers/slideController.js
const Slide = require('../models/Slide');

// GET /api/slides  (public — active only)
const getActiveSlides = async (req, res, next) => {
  try {
    return res.json(await Slide.find({ active: true }).sort({ order: 1 }).lean());
  } catch (err) { next(err); }
};

// GET /api/slides/all  (admin — all slides)
const getAllSlides = async (req, res, next) => {
  try {
    return res.json(await Slide.find().sort({ order: 1 }).lean());
  } catch (err) { next(err); }
};

// POST /api/slides  (admin)
const createSlide = async (req, res, next) => {
  try {
    const count     = await Slide.countDocuments();
    const slideData = { ...req.body, order: count };

    if (req.file) {
      const fp         = `/uploads/slides/${req.file.filename}`;
      slideData.mediaUrl  = fp;
      slideData.imageUrl  = fp;
      slideData.mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    }

    const slide = new Slide(slideData);
    await slide.save();
    return res.status(201).json(slide);
  } catch (err) { next(err); }
};

// PUT /api/slides/:id  (admin)
const updateSlide = async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.file) {
      const fp         = `/uploads/slides/${req.file.filename}`;
      update.mediaUrl  = fp;
      update.imageUrl  = fp;
      update.mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    }

    const slide = await Slide.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!slide) return res.status(404).json({ message: 'Slide not found' });
    return res.json(slide);
  } catch (err) { next(err); }
};

// DELETE /api/slides/:id  (admin)
const deleteSlide = async (req, res, next) => {
  try {
    await Slide.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Slide deleted' });
  } catch (err) { next(err); }
};

module.exports = { getActiveSlides, getAllSlides, createSlide, updateSlide, deleteSlide };
