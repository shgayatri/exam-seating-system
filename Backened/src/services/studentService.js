const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createStudent = async (studentData) => {

    const student = await prisma.student.create({
        data: studentData
    });

    return student;
};

const importStudents = async (students) =>
    prisma.$transaction(async (transaction) => {
        for (const student of students) {
            await transaction.student.create({ data: student });
        }
        return students.length;
    }, { timeout: 60000 });

const getAllStudents = async () => {
    const students = await prisma.student.findMany({
        include: { course: true },
        orderBy: { rollNo: "asc" }
    });

    return students;
};

const getStudentById = async (id) => {
    const student = await prisma.student.findUnique({
        where: {
            id: id
        }
    });

    return student;
};

const updateStudent = async (id, studentData) => {
    const student = await prisma.student.update({
        where: {
            id: id
        },
        data: studentData
    });

    return student;
};

    const deleteStudent = async (id) => {
    const student = await prisma.student.delete({
        where: {
            id: id
        }
    });

    return student;
};


module.exports = {
    createStudent,
    importStudents,
   getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
}