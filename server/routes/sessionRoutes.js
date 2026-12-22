const express = require('express');
const controller = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

// Every study-session route requires a logged-in user.
router.use(protect);

router.route('/').post(controller.createSession).get(controller.getSessions);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(controller.getSession)
  .put(controller.updateSession)
  .delete(controller.deleteSession);

router.patch('/:id/status', validateObjectId('id'), controller.updateStatus);

module.exports = router;
