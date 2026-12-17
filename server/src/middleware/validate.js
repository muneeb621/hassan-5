import { ApiError } from '../utils/ApiError.js';

export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.') || source,
      message: issue.message,
    }));
    return next(ApiError.unprocessable('Please check the highlighted fields', details));
  }
  req[source] = result.data;
  next();
};
