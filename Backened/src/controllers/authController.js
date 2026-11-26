const { registerUser } = require("../services/authService");
const { loginUser } = require("../services/authService");
const jwt= require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const userData = req.body;

        const user = await registerUser(userData);

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

const login = async (req, res) => {
    try {

        if (!req.body) {
            return res.status(400).json({ message: "Request body is required" });
        }

        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await loginUser(email, password);

        console.log('loginUser returned:', user);

        const token = jwt.sign(
            { userId: user.id,
            role: user.role
 },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        console.log('Generated JWT token:', token);

        res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }
};

module.exports = {
    register,
    login
};