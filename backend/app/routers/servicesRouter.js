var express = require('express');
var router = express.Router();

var servicesController = require('../controllers/servicesController.js');
var requireAuth = require('../controllers/auth').requireAuth;

router.post('/', requireAuth, servicesController.processAdd);
router.get('/', servicesController.servicesList);
router.get('/:id', servicesController.getByID);
router.put('/:id', requireAuth, servicesController.processEdit);
router.delete('/:id', requireAuth, servicesController.processDelete);

module.exports = router;