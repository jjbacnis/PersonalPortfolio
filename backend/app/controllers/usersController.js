let UsersModel = require('../models/usersModel');
let createError = require('http-errors');

module.exports.processAdd = async function (req, res, next) {
    try {
        if (!req.body || typeof req.body.email !== 'string' || typeof req.body.password !== 'string') {
            return next(createError(400, 'Email and password are required.'));
        }

        let newUser = UsersModel({
            firstName: req.body.firstName || req.body.firstname,
            lastName: req.body.lastName || req.body.lastname,
            email: req.body.email,
            password: req.body.password
        });

        let result = await UsersModel.create(newUser);

        res.json(
            {
                success: true,
                message: "User Added Successfully",
                data: result
            }
        );
    } catch (err) {
        next(err);
    }
};

module.exports.usersList = async function (req, res, next) {
    try {
        let list = await UsersModel.find({});
        res.json({
            success: true,
            message: "Users List",
            data: list
        });
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.getByID = async function (req, res, next) {
    try {
        let userID = req.params.id;
        let user = await UsersModel.findOne({ _id: userID });

        res.json({
            success: true,
            message: "User Found",
            data: user
        });
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processEdit = async function (req, res, next) {
    try {
        let userID = req.params.id;
        let updatedUser = UsersModel({
            firstName: req.body.firstName || req.body.firstname,
            lastName: req.body.lastName || req.body.lastname,
            email: req.body.email,
            password: req.body.password
        });
        updatedUser._id = userID;

        await UsersModel.updateOne({ _id: userID }, updatedUser);

        res.json({
            success: true,
            message: "User Updated Successfully",
        });
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processDelete = async function (req, res, next) {
    try {
        let userID = req.params.id;
        let result = await UsersModel.deleteOne({ _id: userID });
        console.log(result);

        if (result.deletedCount > 0) {
            res.json({
                success: true,
                message: "User Deleted Successfully",
            });
        } else {
            throw new Error("User not found.");
        }
    } catch (err) {
        console.log(err);
        next(err);
    }
};