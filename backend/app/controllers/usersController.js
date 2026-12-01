let UsersModel = require('../models/usersModel');
let createError = require('http-errors');

module.exports.processAdd = async function (req, res, next) {
    try {
        if (!req.body || typeof req.body.email !== 'string'
            || typeof req.body.password !== 'string'
            || typeof req.body.confirmPassword !== 'string') {
            return next(createError(400, 'Email, password, and password confirmation are required.'));
        }
        if (req.body.password !== req.body.confirmPassword) {
            return next(createError(400, 'Passwords do not match.'));
        }

        let newUser = UsersModel({
            firstName: req.body.firstName || req.body.firstname,
            lastName: req.body.lastName || req.body.lastname,
            email: req.body.email,
            password: req.body.password
        });
        newUser.createdBy = req.auth?.sub || newUser._id;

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
        const user = await UsersModel.findOne({
            _id: req.params.id,
            createdBy: req.auth.sub
        });
        if (!user) {
            return next(createError(404, 'User not found or not owned by current user.'));
        }

        const body = req.body || {};
        if (typeof body.password === 'string' && body.password.length > 0
            && body.password !== body.confirmPassword) {
            return next(createError(400, 'Passwords do not match.'));
        }

        if (typeof body.firstName === 'string' || typeof body.firstname === 'string') {
            user.firstName = body.firstName || body.firstname;
        }
        if (typeof body.lastName === 'string' || typeof body.lastname === 'string') {
            user.lastName = body.lastName || body.lastname;
        }
        if (typeof body.email === 'string') {
            user.email = body.email;
        }
        if (typeof body.password === 'string' && body.password.length > 0) {
            user.password = body.password;
        }
        user.updated = new Date();
        await user.save();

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
        let result = await UsersModel.deleteOne({
            _id: userID,
            createdBy: req.auth.sub
        });
        console.log(result);

        if (result.deletedCount > 0) {
            res.json({
                success: true,
                message: "User Deleted Successfully",
            });
        } else {
            return next(createError(404, 'User not found or not owned by current user.'));
        }
    } catch (err) {
        console.log(err);
        next(err);
    }
};