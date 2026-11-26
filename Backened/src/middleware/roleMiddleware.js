const roleMiddleware = (...allowedRoles) => {

    return (req, res, next) => {

        console.log("🔥 ROLE MIDDLEWARE RUNNING");

        console.log("req.user =", req.user);
        console.log("allowedRoles =", allowedRoles);

        if (!req.user) {
            return res.status(401).json({
                message: "User not authenticated"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        next();
    };
};

module.exports = roleMiddleware;