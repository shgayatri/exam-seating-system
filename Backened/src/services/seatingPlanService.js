const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const isStudentEligible = (status) =>
    String(status || "").trim().toUpperCase() === "ELIGIBLE";

const getEligibleStudentsForExam = async (examId) => {
    const examCourses = await prisma.examCourse.findMany({
        where: {
            examId: examId
        },
        select: {
            courseId: true
        }
    });

    const courseIds = examCourses.map((course) => course.courseId);

    const students = await prisma.student.findMany({
        where: {
            ...(courseIds.length > 0 && {
                courseId: { in: courseIds }
            })
        },
        include: {
            course: true
        },
        orderBy: {
            rollNo: "asc"
        }
    });

    return students.filter((student) => isStudentEligible(student.eligibilityStatus));

};

const getAvailableSeatsForExam = async (examId) => {
    const exam = await prisma.exam.findUnique({
        where: { id: examId },
        select: { startTime: true, endTime: true }
    });

    if (!exam) {
        throw new Error("Exam not found.");
    }

    const [examClassrooms, bookedClassrooms] = await Promise.all([
        prisma.examClassroom.findMany({
            where: { examId, status: "SELECTED" },
            select: { classroomId: true }
        }),
        prisma.examClassroom.findMany({
            where: {
                status: "SELECTED",
                examId: { not: examId },
                exam: {
                    startTime: { lt: exam.endTime },
                    endTime: { gt: exam.startTime }
                }
            },
            select: { classroomId: true }
        })
    ]);

    const bookedClassroomIds = new Set(
        bookedClassrooms.map((booking) => booking.classroomId)
    );
    const preferredClassroomIds = new Set(
        examClassrooms.map((assignment) => assignment.classroomId)
    );

    const classrooms = await prisma.classroom.findMany({
        where: {
            status: "ACTIVE",
            seats: {
                some: { status: "ACTIVE" }
            }
        },
        include: {
            seats: {
                where: { status: "ACTIVE" },
                orderBy: [
                    { rowNumber: "asc" },
                    { columnNumber: "asc" }
                ]
            }
        },
        orderBy: [
            { building: "asc" },
            { roomNumber: "asc" }
        ]
    });

    const availableClassrooms = classrooms
        .filter((classroom) => !bookedClassroomIds.has(classroom.id))
        .sort((left, right) => {
            const leftPreferred = preferredClassroomIds.has(left.id);
            const rightPreferred = preferredClassroomIds.has(right.id);
            return Number(rightPreferred) - Number(leftPreferred);
        });

    const availableSeats = availableClassrooms.flatMap((classroom) =>
        classroom.seats.map((seat) => ({
            ...seat,
            classroom
        }))
    );

    return { availableSeats, availableClassrooms };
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

    const { availableSeats, availableClassrooms } =
        await getAvailableSeatsForExam(examId);

    const seatingRules = await getActiveSeatingRulesForExam(examId);

    return {
        students,
        availableSeats,
        availableClassrooms,
        seatingRules
    };
};

const generateSeatingPlan = (students, availableSeats) => {
    // 1. Capacity check
    if (students.length > availableSeats.length) {
        const shortfall = students.length - availableSeats.length;
        return {
            success: false,
            message: `${shortfall} more seats required. Add an actual classroom and retry.`,
            shortfall,
            availableSeats: availableSeats.length,
            requiredSeats: students.length,
            allocations: []
        };
    }

    // 2. Course ke hisaab se students ko group karo
    const groups = {};
    for (const student of students) {
        const key = student.courseId;
        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(student);
    }

    // 3. Round-robin order mein students nikaalo
    const orderedStudents = [];
    const courseKeys = Object.keys(groups);
    let remaining = students.length;

    while (remaining > 0) {
        for (const key of courseKeys) {
            if (groups[key].length > 0) {
                orderedStudents.push(groups[key].shift());
                remaining--;
            }
        }
    }

    // 4. Ordered students ko available seats assign karo
    const allocations = [];
    for (let i = 0; i < orderedStudents.length; i++) {
        allocations.push({
            studentId: orderedStudents[i].id,
            seatId: availableSeats[i].id,
            classroomId: availableSeats[i].classroomId
        });
    }

    return {
        success: true,
        totalAssigned: allocations.length,
        allocations
    };
};

module.exports = {
    getEligibleStudentsForExam,
    getAvailableSeatsForExam,
    getActiveSeatingRulesForExam,
    getSeatingPlanInputs,
    generateSeatingPlan,
    isStudentEligible
};