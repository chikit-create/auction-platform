import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { config } from '../config/env.js';
import { newId } from '../utils/auth.js';
import { HttpError } from '../utils/http.js';

const uploadRoot = path.resolve(process.cwd(), config.uploadsDir);
fs.mkdirSync(uploadRoot, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadRoot),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${newId()}${ext}`);
  },
});

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

/**
 * Image upload handler. Swapping to object storage later means replacing only
 * this middleware — controllers just read the resulting public URLs.
 */
export const uploadImages = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      cb(new HttpError(400, 'Only JPEG, PNG, WEBP or GIF images are allowed'));
      return;
    }
    cb(null, true);
  },
}).array('images', 8);

/** Public URL path for a stored upload filename. */
export const publicUrlFor = (filename: string): string => `/uploads/${filename}`;
