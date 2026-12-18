let mongoose = require('mongoose');

// Uploaded project images are stored in MongoDB (rather than on disk) because
// hosts such as Render have an ephemeral filesystem that is wiped on every deploy.
let imagesModel = mongoose.Schema(
    {
        data: { type: Buffer, required: true },
        contentType: { type: String, required: true },
        size: { type: Number, required: true },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true
        }
    },
    {
        collection: "images",
        timestamps: true
    }
);

module.exports = mongoose.model('Images', imagesModel);
