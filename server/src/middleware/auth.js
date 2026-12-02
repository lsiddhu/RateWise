import jwt from "jsonwebtoken";

export function authenticate(request, response, next) {
  const token =
    request.cookies.ratewise || request.headers.authorization?.replace(/^Bearer /, "");

  if (!token) {
    return response.status(401).json({ error: "Please sign in to continue." });
  }

  try {
    request.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return response
      .status(401)
      .json({ error: "Your session has expired. Please sign in again." });
  }
}

export function authorize(...allowedRoles) {
  return function checkRole(request, response, next) {
    if (!allowedRoles.includes(request.user?.role)) {
      return response
        .status(403)
        .json({ error: "You do not have access to this area." });
    }

    return next();
  };
}

export function createSessionToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function sanitizeUser({ password, ...user }) {
  return user;
}
