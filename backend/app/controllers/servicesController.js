let ServicesModel = require('../models/servicesModel');
let createError = require('http-errors');

module.exports.processAdd = async function (req, res, next) {
    try {
        let newService = ServicesModel(req.body);
        newService.createdBy = req.auth.sub;

        let result = await ServicesModel.create(newService);
        console.log(result);

        res.json(
            {
                success: true,
                message: "Service Added Successfully",
                data: result
            }
        );
    } catch (err) {
        next(err);
    }
};

module.exports.servicesList = async function (req, res, next) {
    try {
        let list = await ServicesModel.find({});

        res.json(
            {
                success: true,
                message: "Services List Retrieved Successfully",
                data: list
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.getByID = async function (req, res, next) {
    try {
        let serviceID = req.params.id; // or insert 'req.body.id' into the findOne query
        let service = await ServicesModel.findOne({_id: serviceID});

        res.json(
            {
                success: true,
                message: "Service Retrieved Successfully",
                data: service
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processEdit = async function (req, res, next) {
    try {
        let service = await ServicesModel.findOne({
            _id: req.params.id,
            createdBy: req.auth.sub
        });
        if (!service) {
            return next(createError(404, 'Service not found or not owned by current user.'));
        }

        const body = req.body || {};
        for (const field of ['title', 'description']) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                service[field] = body[field];
            }
        }
        await service.save();

        res.json(
            {
                success: true,
                message: "Service Updated Successfully"
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processDelete = async function (req, res, next) {
    try {
        let result = await ServicesModel.deleteOne({
            _id: req.params.id,
            createdBy: req.auth.sub
        });

        if (result.deletedCount > 0) {
            res.json(
                {
                    success: true,
                    message: "Service Deleted Successfully",
                }
            );
        } else {
            return next(createError(404, 'Service not found or not owned by current user.'));
        }
    } catch (err) {
        console.log(err);
        next(err);
    }
};