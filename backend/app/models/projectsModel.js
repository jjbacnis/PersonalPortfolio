let mongoose = require('mongoose');

let projectsModel = mongoose.Schema(
    {
        title: String,
        completion: Date,
        description: String,
        image: String,
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true
        }
    },
    {
        collection: "projects",
    }
);

// Remove the _id field when returning a JSON response
projectsModel.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) { 
        delete ret._id 
    }
});

module.exports = mongoose.model('Projects', projectsModel);