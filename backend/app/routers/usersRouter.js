var express = require('express');
var router = express.Router();

var usersController = require("../controllers/usersController.js");
var authController = require('../controllers/auth');

router.post("/", authController.optionalAuth, usersController.processAdd);
router.get("/", usersController.usersList);
router.get("/:id", usersController.getByID);
router.put("/:id", authController.requireAuth, usersController.processEdit);
router.delete("/:id", authController.requireAuth, usersController.processDelete);

module.exports = router;