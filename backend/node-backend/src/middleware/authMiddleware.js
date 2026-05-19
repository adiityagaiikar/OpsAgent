const jwt = require('jsonwebtoken');

// Protect routes: Ensure user is logged in
exports.protect = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ msg: "No token, authorization denied" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Adds user ID and role to the request
        next();
    } catch (err) {
        res.status(401).json({ msg: "Token is not valid" });
    }
};

// Role-Based Access: Usage -> authorize('supplier') or authorize('shopkeeper')
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ msg: `User role ${req.user.role} is not authorized` });
        }
        next();
    };
};