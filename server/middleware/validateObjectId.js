const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

/** Rejects malformed MongoDB ObjectIds in route params with a clean 400. */
const validateObjectId =
  (param = 'id') =>
  (req, res, next) => {
    const value = req.params[param];
    if (!mongoose.isValidObjectId(value) || String(new mongoose.Types.ObjectId(value)) !== String(value).toLowerCase()) {
      return next(new ApiError(400, `Invalid ${param}: "${value}" is not a valid ID.`));
    }
    return next();
  };

module.exports = validateObjectId;
