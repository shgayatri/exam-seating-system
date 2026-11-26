const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function checkCourses() {
    const courses = await prisma.course.findMany();

    console.log(courses);

    await prisma.$disconnect();
}

checkCourses();