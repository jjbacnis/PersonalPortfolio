let ReferencesModel = require("../models/referencesModel");
let createError = require('http-errors');

// Controller function for adding a new reference
module.exports.processAdd = async function (req, res, next) {
    try {
        let newReference = ReferencesModel(req.body);
        newReference.createdBy = req.auth.sub;

        let result = await ReferencesModel.create(newReference);
        console.log("Reference added successfully:", result);
        res.json(
            {
                success: true,
                message: "Reference added successfully.",
                data: result
            }
        );
    } catch (error) {
        next(error);
    }
};

// Controller function for retrieving the list of references
module.exports.referencesList = async function (req, res, next) {
    try {
        let list = await ReferencesModel.find({})
            .populate('createdBy', 'firstName lastName');

        res.json(
            {
                success: true,
                message: "References List Retrieved Successfully",
                data: list
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

// Controller function for retrieving a reference by ID
module.exports.getByID = async function (req, res, next) {
    try {
        let referenceID = req.params.id; // or insert 'req.params.id' into the findOne query
        let reference = await ReferencesModel.findOne({_id: referenceID});

        res.json(
            {
                success: true,
                message: "Reference Retrieved Successfully",
                data: reference
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

// Controller function for updating a reference by ID
module.exports.processEdit = async function (req, res, next) {
    try {
        const query = { _id: req.params.id };
        if (req.auth.admin !== true) {
            query.createdBy = req.auth.sub;
        }
        let reference = await ReferencesModel.findOne(query);
        if (!reference) {
            return next(createError(404, 'Reference not found or you are not allowed to edit it.'));
        }

        const body = req.body || {};
        for (const field of ['name', 'testimonial', 'position', 'company']) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                reference[field] = body[field];
            }
        }
        await reference.save();

        res.json(
            {
                success: true,
                message: "Reference Updated Successfully"
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

// Controller function for deleting a reference by ID
module.exports.processDelete = async function (req, res, next) {
    try {
        const query = { _id: req.params.id };
        if (req.auth.admin !== true) {
            query.createdBy = req.auth.sub;
        }
        let result = await ReferencesModel.deleteOne(query);

        if (result.deletedCount > 0) {
            res.json(
                {
                    success: true,
                    message: "Reference Deleted Successfully",
                }
            );
        } else {
            return next(createError(404, 'Reference not found or you are not allowed to delete it.'));
        }
    } catch (err) {
        console.log(err);
        next(err);
    }
};