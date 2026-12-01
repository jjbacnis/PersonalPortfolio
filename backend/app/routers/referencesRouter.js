var express = require('express');
var router = express.Router();

const referencesController = require("../controllers/referencesController.js");
const requireAuth = require('../controllers/auth').requireAuth;

router.post("/", requireAuth, referencesController.processAdd);
router.get("/", referencesController.referencesList);
router.get("/:id", referencesController.getByID);
router.put("/:id", requireAuth, referencesController.processEdit);
router.delete("/:id", requireAuth, referencesController.processDelete);

module.exports = router;