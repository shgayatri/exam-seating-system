const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const getEligibleStudentsForExam = async (examId) => {
    const examCourses = await prisma.examCourse.findMany({
        where: {
            examId: examId
        },
        select: {
            courseId: true
        }
    });

    const courseIds = examCourses.map(course => course.courseId);

    const students = await prisma.student.findMany({
        where: {
            courseId: {
                in: courseIds
            },
            eligibilityStatus: "ELIGIBLE"
        },
        include: {
            course: true
        },
        orderBy: {
            rollNo: "asc"
        }
    });

    return students;
};
const getAvailableSeatsForExam = async (examId) => {
    const examClassrooms = await prisma.examClassroom.findMany({
        where: {
            examId: examId,
            status: "SELECTED",
            classroom: {
                status: "ACTIVE"
            }
        },
        include: {
            classroom: {
                include: {
                    seats: {
                        where: {
                            status: "ACTIVE"
                        },
                        orderBy: [
                            { rowNumber: "asc" },
                            { columnNumber: "asc" }
                        ]
                    }
                }
            }
        }
    });

    const availableSeats = examClassrooms.flatMap(
        examClassroom => examClassroom.classroom.seats.map(seat => ({
            ...seat,
            classroom: examClassroom.classroom
        }))
    );

    return availableSeats;
};
const getActiveSeatingRulesForExam = async (examId) => {
    const seatingRules = await prisma.seatingRule.findMany({
        where: {
            examId: examId,
            isActive: true
        },
        orderBy: {
            priority: "desc"
        }
    });

    return seatingRules;
};
const getSeatingPlanInputs = async (examId) => {
    const students = await getEligibleStudentsForExam(examId);

    const availableSeats = await getAvailableSeatsForExam(examId);

    const seatingRules = await getActiveSeatingRulesForExam(examId);

    return {
        students,
        availableSeats,
        seatingRules
    };
};
module.exports = {
    getEligibleStudentsForExam,
    getAvailableSeatsForExam,
    getActiveSeatingRulesForExam,
    getSeatingPlanInputs
};