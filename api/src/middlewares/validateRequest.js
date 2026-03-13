const ApiError = require("../utils/ApiError");

const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const details = result.error.issues.map((issue) => issue.message).join(", ");
    throw new ApiError(400, `Validation failed: ${details}`);
  }

  req.body = result.data;
  next();
};

module.exports = validate;
