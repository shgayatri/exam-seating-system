const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createClassroom = async (classroomData, database = prisma) => {
    const seats = [];
    for (let rowNumber = 1; rowNumber <= classroomData.rows; rowNumber++) {
        for (let columnNumber = 1; columnNumber <= classroomData.columns; columnNumber++) {
            seats.push({
                rowNumber,
                columnNumber,
                seatNumber: `R${rowNumber}-C${columnNumber}`
            });
        }
    }

    return database.classroom.create({
        data: {
            ...classroomData,
            seats: {
                create: seats
            }
        }
    });
};

const createClassroomForExam = ({ examId, classroomData }) =>
    prisma.$transaction(async (transaction) => {
        const classroom = await createClassroom(classroomData, transaction);
        await transaction.examClassroom.upsert({
            where: {
                examId_classroomId: { examId, classroomId: classroom.id }
            },
            update: { status: "SELECTED" },
            create: { examId, classroomId: classroom.id, status: "SELECTED" }
        });
        return classroom;
    });

const getAllClassrooms = async () => {
    const classrooms = await prisma.classroom.findMany();

    return classrooms;
};

const getClassroomById = async (id) => {
    const classroom = await prisma.classroom.findUnique({
        where: {
            id: id
        }
    });

    return classroom;
};

const updateClassroom = async (id, classroomData) => {
    const classroom = await prisma.classroom.update({
        where: {
            id: id
        },
        data: classroomData
    });

    return classroom;
};

const deleteClassroom = async (id) => {
    const classroom = await prisma.classroom.delete({
        where: {
            id: id
        }
    });

    return classroom;
};

module.exports = {
    createClassroom,
    createClassroomForExam,
    getAllClassrooms,
    getClassroomById,
    updateClassroom,
    deleteClassroom
};