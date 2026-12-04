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

const assignCourseToExam = ({ examId, courseId }) =>
    prisma.examCourse.upsert({
        where: {
            examId_courseId: { examId, courseId }
        },
        update: {},
        create: {
            exam: { connect: { id: examId } },
            course: { connect: { id: courseId } }
        }
    });

const assignClassroomToExam = ({ examId, classroomId }) =>
    prisma.examClassroom.upsert({
        where: {
            examId_classroomId: { examId, classroomId }
        },
        update: { status: "SELECTED" },
        create: {
            exam: { connect: { id: examId } },
            classroom: { connect: { id: classroomId } },
            status: "SELECTED"
        }
    });

module.exports = {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    deleteExam,
    assignCourseToExam,
    assignClassroomToExam
};