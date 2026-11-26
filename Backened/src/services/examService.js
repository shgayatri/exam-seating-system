const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createExam = async (examData) => {
    const exam = await prisma.exam.create({
        data: examData
    });

    return exam;
};

   const getAllExams = async () => {
    const exams = await prisma.exam.findMany();

    return exams;
};

  const getExamById = async (id) => {
    const exam = await prisma.exam.findUnique({
        where: {
            id: id
        }
    });

    return exam;
};

  const updateExam = async (id, examData) => {
    const exam = await prisma.exam.update({
        where: {
            id: id
        },
        data: examData
    });

    return exam;
};

  const deleteExam = async (id) => {
    const exam = await prisma.exam.delete({
        where: {
            id: id
        }
    });

    return exam;
};

module.exports = {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    deleteExam
};