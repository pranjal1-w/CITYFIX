const { detectFromImage } = require("../utils/geminiDetect");
const { hasValidImageSignature } = require("../utils/imageValidation");

// POST /api/ai/detect  (protected, multipart/form-data with an "image" file)
const detectComplaint = async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ message: "AI detection isn't configured on this server" });
  }
  if (!req.file) {
    return res.status(400).json({ message: "An image is required" });
  }
  if (!hasValidImageSignature(req.file.buffer, req.file.mimetype)) {
    return res.status(400).json({ message: "The uploaded file is not a valid image" });
  }

  try {
    const detection = await detectFromImage(req.file.buffer, req.file.mimetype);
    res.status(200).json(detection);
  } catch (error) {
    res.status(502).json({ message: "AI detection failed", error: error.message });
  }
};

module.exports = { detectComplaint };
