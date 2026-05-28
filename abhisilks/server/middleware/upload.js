const multer      = require('multer');
const { createClient } = require('@supabase/supabase-js');

// ── Supabase client (service role — can upload) ───────────────────────────────
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const BUCKET = 'abhisilks';

// ── Upload a file buffer to Supabase Storage ──────────────────────────────────
const uploadToSupabase = async (folder, file) => {
  const ext      = file.originalname.split('.').pop();
  const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filename, file.buffer, {
      contentType: file.mimetype,
      upsert:      false,
    });

  if (error) throw new Error(`Supabase upload failed: ${error.message}`);

  // Return permanent public URL
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
  return data.publicUrl;
};

// ── Use memoryStorage — we handle saving ourselves ────────────────────────────
const memStorage = multer.memoryStorage();

// ── File filter ───────────────────────────────────────────────────────────────
const anyImageOrVideo = (req, file, cb) => {
  const allowed = [
    'image/jpeg','image/jpg','image/png','image/webp','image/gif',
    'image/bmp','image/tiff','image/svg+xml','image/heic','image/heif',
    'video/mp4','video/webm','video/quicktime','video/avi',
  ];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Unsupported file type: ' + file.mimetype));
};

const videoOnly = (req, file, cb) => {
  if (!['video/webm', 'video/mp4'].includes(file.mimetype))
    return cb(new Error('Only WebM/MP4 videos accepted'));
  cb(null, true);
};

// ── Multer instances (memoryStorage — no disk) ────────────────────────────────
const slideUpload = multer({
  storage:    memStorage,
  limits:     { fileSize: 50 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

const productUpload = multer({
  storage:    memStorage,
  limits:     { fileSize: 20 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

const categoryUpload = multer({
  storage:    memStorage,
  limits:     { fileSize: 10 * 1024 * 1024 },
  fileFilter: anyImageOrVideo,
});

const unboxingUpload = multer({
  storage:    memStorage,
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: videoOnly,
});

const returnVideoUpload = multer({
  storage:    memStorage,
  limits:     { fileSize: 200 * 1024 * 1024 },
  fileFilter: videoOnly,
});

module.exports = {
  slideUpload,
  productUpload,
  categoryUpload,
  unboxingUpload,
  returnVideoUpload,
  uploadToSupabase,   // ← exported so controllers can call it
};
