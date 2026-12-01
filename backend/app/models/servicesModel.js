let mongoose = require("mongoose");

let servicesModel = mongoose.Schema(
    {
        title: String,
        description: String,
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true
        }
    }
);

servicesModel.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) { 
        delete ret._id 
    }
});

module.exports = mongoose.model("Services", servicesModel);