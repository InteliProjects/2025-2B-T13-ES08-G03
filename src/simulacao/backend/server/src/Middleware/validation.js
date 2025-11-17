// Validation middleware placeholder
// Will implement Joi schemas for request validation

const validationMiddleware = (schema) => {
  return (req, res, next) => {
    // To be implemented in P2.3 (Controller Layer + API REST)
    // Will validate request body against Joi schemas
    next();
  };
};

module.exports = {
  validationMiddleware
};