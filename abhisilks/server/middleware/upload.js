const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

const UPLOADS_DIR       = path.join(__dirname, '..', 'uploads');
const UNBOXING_DIR      = path.join(UPLOADS_DIR, 'videos', 'unboxing');
const RETURN_VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos', 'returns');
const SLIDES_DIR        = path.join(UPLOADS_DIR, 'slides');
const PRODUCTS_DIR      = path.join(UPLOADS_DIR, 'products');
const CATEGORIES_DIR    = path.join(UPLOADS_DIR, 'categories');

[UPLOADS_DIR, UNBOXING_DIR, RETURN_VIDEOS_DIR, SLIDES_DIR, PRODUCTS_DIR, CATEGORIES_DIR]
  .forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// ── Generic image/video storage factory ──────────────────────────────────────
const makeStorage = (dir) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename:    (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname.replace(/\s/g, '_')}`),
});

const anyImageOrVideo = (req, file, cb) => {
  const allowed = [
    'image/jpeg','image/jpg','image/png','image/webp','image/gif',
    'image/bmp','image/tiff','image/svg+xml','image/heic','image/heif',
    'video/mp4','video/webm','video/quicktime','video/avi',
  ];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Unsupported file type: ' + file.mimetype));
};

// ── Slide media ───────────────────────────────────────────────────────────────
const slideUpload = multer({
  storage:    makeStorage(SLIDES_DIR),
  limits:     { fileSize: 50 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

// ── Product media ─────────────────────────────────────────────────────────────
const productUpload = multer({
  storage:    makeStorage(PRODUCTS_DIR),
  limits:     { fileSize: 20 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

// ── Category icon ─────────────────────────────────────────────────────────────
const categoryUpload = multer({
  storage:    makeStorage(CATEGORIES_DIR),
  limits:     { fileSize: 10 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

// ── Unboxing video ────────────────────────────────────────────────────────────
const unboxingUpload = multer({
  storage:    makeStorage(UNBOXING_DIR),
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['video/webm', 'video/mp4'].includes(file.mimetype))
      return cb(new Error('Only WebM/MP4 videos accepted'));
    cb(null, true);
  },
});

// ── Return condition video ────────────────────────────────────────────────────
const returnVideoUpload = multer({
  storage:    makeStorage(RETURN_VIDEOS_DIR),
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['video/webm', 'video/mp4'].includes(file.mimetype))
      return cb(new Error('Only WebM/MP4 videos accepted'));
    cb(null, true);
  },
});

module.exports = {
  slideUpload,
  productUpload,
  categoryUpload,
  unboxingUpload,
  returnVideoUpload,
  UPLOADS_DIR,
};
