var express = require('express');
var multer = require('multer');
var createError = require('http-errors');
var router = express.Router();

var imagesController = require('../controllers/imagesController.js');
var requireAuth = require('../controllers/auth').requireAuth;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB before processing

// Keep the upload in memory; the controller validates, resizes and stores it in MongoDB.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 }
});

function receiveImage(req, res, next) {
    upload.single('image')(req, res, (err) => {
        if (!err) return next();
        if (err.code === 'LIMIT_FILE_SIZE') {
            return next(createError(413, 'Image is too large. The maximum size is 5 MB.'));
        }
        return next(createError(400, 'The image upload failed.'));
    });
}

router.post('/', requireAuth, receiveImage, imagesController.upload);
router.get('/:id', imagesController.getByID);

module.exports = router;
