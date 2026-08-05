const multer = require("multer");
const { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } = require("../utils/imageValidation");

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPEG, PNG, WEBP or GIF images are allowed"));
  }
};

// memoryStorage — the buffer is sent straight to Gemini and discarded, never saved to /uploads
const aiUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_IMAGE_BYTES },
});

module.exports = aiUpload;
