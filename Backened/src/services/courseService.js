const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createCourse = (data) =>
    prisma.course.create({
        data: {
            courseCode: data.courseCode,
            courseName: data.courseName,
            branch: data.branch || null,
            semester: data.semester ? Number(data.semester) : null
        }
    });

const getAllCourses = () =>
    prisma.course.findMany({
        orderBy: { courseCode: "asc" }
    });

const updateCourse = (id, data) =>
    prisma.course.update({
        where: { id },
        data: {
            ...(data.courseCode !== undefined && { courseCode: data.courseCode }),
            ...(data.courseName !== undefined && { courseName: data.courseName }),
            ...(data.branch !== undefined && { branch: data.branch || null }),
            ...(data.semester !== undefined && {
                semester: data.semester ? Number(data.semester) : null
            })
        }
    });

const deleteCourse = (id) =>
    prisma.course.delete({
        where: { id }
    });

module.exports = {
    createCourse,
    getAllCourses,
    updateCourse,
    deleteCourse
};
