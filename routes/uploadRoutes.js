const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cloudinary = require("../config/cloudinary");

const router = express.Router();

// Multer stocke temporairement les fichiers dans /uploads
const upload = multer({ dest: "uploads/" });

// POST /upload
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Aucun fichier reçu" });
    }

    const filePath = req.file.path;
    console.log("📂 Fichier reçu :", req.file);

    if (req.file.mimetype.startsWith("image/")) {
      try {
        // Upload vers Cloudinary
        const result = await cloudinary.uploader.upload(filePath, {
          folder: "collab-docs",
          transformation: [{ width: 800, crop: "limit" }],
        });

        console.log("✅ Upload Cloudinary réussi :", result.secure_url);

        // Supprimer le fichier local seulement si l'upload est ok
        fs.unlinkSync(filePath);

        return res.json({
          success: true,
          url: result.secure_url,
          storage: "cloudinary",
        });
      } catch (err) {
        console.error("❌ Erreur Cloudinary :", err);
        return res.status(500).json({ success: false, error: err.message });
      }
    }

    // Cas des fichiers non-image → gardés en local
    const localPath = `/uploads/${req.file.filename}`;
    console.log("📦 Fichier gardé en local :", localPath);

    return res.json({
      success: true,
      path: localPath,
      storage: "local",
    });
  } catch (error) {
    console.error("🔥 Erreur serveur :", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;