const mongoose = require('mongoose');
const sharp = require('sharp');
const createError = require('http-errors');
const ImagesModel = require('../models/imagesModel');

const ALLOWED_FORMATS = ['jpeg', 'png', 'webp', 'gif'];
const MAX_DIMENSION = 1600; // longest side, in pixels
const IMAGE_PATH_PATTERN = /^\/api\/images\/([a-f0-9]{24})$/i;

// POST /api/images  (multipart/form-data, field name "image")
module.exports.upload = async function (req, res, next) {
    try {
        if (!req.file) {
            return next(createError(400, 'No image file was uploaded.'));
        }

        // Don't trust the client-supplied mimetype: let sharp inspect the real bytes.
        let processed;
        try {
            const input = sharp(req.file.buffer, { limitInputPixels: 40_000_000 });
            const metadata = await input.metadata();
            if (!ALLOWED_FORMATS.includes(metadata.format)) {
                return next(createError(400, 'Only JPG, PNG, WebP or GIF images are allowed.'));
            }
            // Fix phone-photo rotation, shrink very large images, and re-encode as WebP.
            // Re-encoding also strips EXIF metadata such as GPS location.
            processed = await input
                .rotate()
                .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
                .webp({ quality: 82 })
                .toBuffer();
        } catch {
            return next(createError(400, 'That file could not be read as an image.'));
        }

        const image = await ImagesModel.create({
            data: processed,
            contentType: 'image/webp',
            size: processed.length,
            uploadedBy: req.auth.sub
        });

        res.status(201).json({
            success: true,
            message: 'Image uploaded successfully.',
            data: { url: `/api/images/${image.id}` }
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/images/:id  (public, so <img> tags can load it)
module.exports.getByID = async function (req, res, next) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return next(createError(404, 'Image not found.'));
        }
        const image = await ImagesModel.findById(req.params.id).select('data contentType');
        if (!image) {
            return next(createError(404, 'Image not found.'));
        }

        res.set({
            'Content-Type': image.contentType,
            'Cache-Control': 'public, max-age=31536000, immutable', // image content never changes for a given id
            'Cross-Origin-Resource-Policy': 'cross-origin',
            'X-Content-Type-Options': 'nosniff'
        });
        res.send(image.data);
    } catch (err) {
        next(err);
    }
};

// Helper used by the projects controller: if `url` points at an uploaded image
// (e.g. "/api/images/<id>"), delete it. External links are left alone.
module.exports.deleteByUrl = async function (url) {
    const match = typeof url === 'string' ? url.match(IMAGE_PATH_PATTERN) : null;
    if (!match) return;
    try {
        await ImagesModel.deleteOne({ _id: match[1] });
    } catch (err) {
        console.log('Could not delete orphaned image', match[1], err.message);
    }
};
