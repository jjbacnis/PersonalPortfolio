let ProjectsModel = require('../models/projectsModel');
let createError = require('http-errors');

module.exports.processAdd = async function (req, res, next) {
    try {
        let newProject = ProjectsModel(req.body);
        newProject.createdBy = req.auth.sub;

        let result = await ProjectsModel.create(newProject);
        console.log(result);

        res.json(
            {
                success: true,
                message: "Project Added Successfully",
                data: result
            }
        );
    } catch (err) {
        next(err);
    }
};

module.exports.projectsList = async function (req, res, next) {
    try {
        let list = await ProjectsModel.find({});

        res.json(
            {
                success: true,
                message: "Projects List Retrieved Successfully",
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
        let projectID = req.params.id; // or insert 'req.params.id' into the findOne query
        let project = await ProjectsModel.findOne({_id: projectID});

        res.json(
            {
                success: true,
                message: "Project Retrieved Successfully",
                data: project
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processEdit = async function (req, res, next) {
    try {
        let project = await ProjectsModel.findOne({
            _id: req.params.id,
            createdBy: req.auth.sub
        });
        if (!project) {
            return next(createError(404, 'Project not found or not owned by current user.'));
        }

        const body = req.body || {};
        for (const field of ['title', 'completion', 'description', 'image']) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                project[field] = body[field];
            }
        }
        await project.save();

        res.json(
            {
                success: true,
                message: "Project Updated Successfully"
            }
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

module.exports.processDelete = async function (req, res, next) {
    try {
        let result = await ProjectsModel.deleteOne({
            _id: req.params.id,
            createdBy: req.auth.sub
        });

        if (result.deletedCount > 0) {
            res.json(
                {
                    success: true,
                    message: "Project Deleted Successfully",
                }
            );
        } else {
            return next(createError(404, 'Project not found or not owned by current user.'));
        }
    } catch (err) {
        console.log(err);
        next(err);
    }
};