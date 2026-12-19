// Multer config — image memory me aati hai (disk pe temp file nahi bachti),
// sirf JPG/PNG/WEBP aur max 2MB allowed.
import multer from "multer";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    const err = new Error("Sirf JPG, PNG ya WEBP image upload kar sakte ho");
    err.status = 400;
    cb(err);
  },
});

export default upload;
