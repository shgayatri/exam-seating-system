const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();


// ==================== REGISTER ====================

const registerUser = async (userData) => {

    const {
        fullName,
        email,
        username,
        password,
        phone,
        staffId,
        role
    } = userData;

    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: email },
                { username: username }
            ]
        }
    });

    if (existingUser) {
        throw new Error("Email or username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            username,
            password: hashedPassword,
            phone,
            staffId,
            role: role || "EXAM_ADMIN"
        }
    });

    return user;
};


// ==================== LOGIN ====================

const loginUser = async (email, password) => {

    console.log("LOGIN EMAIL:", email);

    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    console.log("USER FROM DATABASE:", user);

    if (!user) {
        throw new Error("User not found");
    }

    console.log("PASSWORD FROM POSTMAN:", password);
    console.log("HASH FROM DATABASE:", user.password);

    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
    );

    console.log("PASSWORD MATCH:", isPasswordCorrect);

    if (!isPasswordCorrect) {
        throw new Error("Password is incorrect");
    }

    return user;
}

// ==================== EXPORT ====================

module.exports = {
    registerUser,
    loginUser
};