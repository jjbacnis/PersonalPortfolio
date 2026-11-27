require('dotenv').config();
const createError = require('http-errors');
const jwt = require('jsonwebtoken');
const User = require('../models/usersModel');

module.exports.signin = async function (req, res, next) {
    try {
        if (!req.body || typeof req.body.email !== 'string' || typeof req.body.password !== 'string') {
            return next(createError(400, 'Email and password are required.'));
        }
        if (!process.env.SECRETKEY) {
            return next(createError(500, 'Authentication secret is not configured.'));
        }

        const user = await User.findOne({ email: req.body.email });
        if (!user || !user.authenticate(req.body.password)) {
            return next(createError(401, 'Email and/or password do not match.'));
        }

        const payload = {
            sub: user._id.toString(),
            email: user.email,
            username: user.fullName,
            admin: user.admin
        };

        const token = jwt.sign(payload, process.env.SECRETKEY, {
            algorithm: 'HS512',
            expiresIn: '20m'
        });

        res.json({
            success: true,
            message: 'User authenticated successfully.',
            token
        });
    } catch (error) {
        next(error);
    }
};