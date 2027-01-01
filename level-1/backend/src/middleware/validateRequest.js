// Generic middleware that runs a validator function against req.body
// (or req.query) and returns a consistent 400 response on failure.

export const validateBody = (validateFn) => (req, res, next) => {
  const errors = validateFn(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  next();
};

export const validateQuery = (validateFn) => (req, res, next) => {
  const { errors, filters } = validateFn(req.query);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid query parameters',
      errors,
    });
  }
  req.filters = filters;
  next();
};
