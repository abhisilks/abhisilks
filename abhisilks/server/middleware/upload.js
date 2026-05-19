// server/middleware/upload.js
const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

const UPLOADS_DIR       = path.join(__dirname, '..', 'uploads');
const UNBOXING_DIR      = path.join(UPLOADS_DIR, 'videos', 'unboxing');
const RETURN_VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos', 'returns');
const SLIDES_DIR        = path.join(UPLOADS_DIR, 'slides');

// Ensure directories exist
[UPLOADS_DIR, UNBOXING_DIR, RETURN_VIDEOS_DIR, SLIDES_DIR]
  .forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// ── Slide media ───────────────────────────────────────────────────────────────
const slideStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, SLIDES_DIR),
  filename:    (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`),
});

const slideUpload = multer({
  storage:    slideStorage,
  limits:     { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
    if (!allowed.includes(file.mimetype))
      return cb(new Error('Invalid file type for slide'));
    cb(null, true);
  },
});

// ── Unboxing video ────────────────────────────────────────────────────────────
const unboxingStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UNBOXING_DIR),
  filename:    (req, file, cb) => cb(null, `unbox-${Date.now()}.webm`),
});

const unboxingUpload = multer({
  storage:    unboxingStorage,
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['video/webm', 'video/mp4'].includes(file.mimetype))
      return cb(new Error('Only in-app recorded videos (WebM/MP4) are accepted'));
    cb(null, true);
  },
});

// ── Return condition video ────────────────────────────────────────────────────
const returnVideoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, RETURN_VIDEOS_DIR),
  filename:    (req, file, cb) =>
    cb(null, `return-${Date.now()}-${file.fieldname}.webm`),
});

const returnVideoUpload = multer({
  storage:    returnVideoStorage,
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['video/webm', 'video/mp4'].includes(file.mimetype))
      return cb(new Error('Only in-app recorded videos are accepted'));
    cb(null, true);
  },
});

module.exports = {
  slideUpload,
  unboxingUpload,
  returnVideoUpload,
  UPLOADS_DIR,
};
