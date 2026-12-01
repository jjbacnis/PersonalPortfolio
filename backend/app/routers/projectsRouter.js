var express = require('express');
var router = express.Router();

var projectsController = require('../controllers/projectsController.js');
var requireAuth = require('../controllers/auth').requireAuth;

router.post('/', requireAuth, projectsController.processAdd);
router.get('/', projectsController.projectsList);
router.get('/:id', projectsController.getByID);
router.put('/:id', requireAuth, projectsController.processEdit);
router.delete('/:id', requireAuth, projectsController.processDelete);

module.exports = router;