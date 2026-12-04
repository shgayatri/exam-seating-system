const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const {
    getSeatingPlanInputs,
    generateSeatingPlan
} = require("../services/seatingPlanService");

const createSeatingPlan = async (req, res) => {
    try {
        const { examId } = req.params;

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "examId zaroori hai."
            });
        }

        const creatorId = req.user?.id || req.user?.userId || req.user?.sub;
        if (!creatorId) {
            return res.status(401).json({
                success: false,
                message: "Authenticated user id nahi mili (createdBy ke liye zaroori hai)."
            });
        }

        // 1. Check: Exam database mein exist karta hai ya nahi (404)
        const exam = await prisma.exam.findUnique({
            where: { id: examId }
        });

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam nahi mila."
            });
        }

        const {
            students,
            availableSeats,
            availableClassrooms,
            seatingRules
        } = await getSeatingPlanInputs(examId);

        if (!students || students.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No eligible students found. Add students or check their eligibility."
            });
        }

        const plan = generateSeatingPlan(students, availableSeats);

        if (!plan.success) {
            return res.status(400).json({
                success: false,
                message: plan.message,
                shortfall: plan.shortfall,
                requiredSeats: plan.requiredSeats,
                availableSeats: plan.availableSeats,
                activeRulesCount: seatingRules.length
            });
        }

        const latestPlan = await prisma.seatingPlan.findFirst({
            where: { examId },
            orderBy: { version: "desc" }
        });
        const nextVersion = latestPlan ? latestPlan.version + 1 : 1;
        const usedClassroomIds = [
            ...new Set(plan.allocations.map((allocation) => allocation.classroomId))
        ];
        const usedCourseIds = [...new Set(students.map((student) => student.courseId))];

        const createdPlan = await prisma.$transaction(async (transaction) => {
            const conflictingBooking = await transaction.examClassroom.findFirst({
                where: {
                    classroomId: { in: usedClassroomIds },
                    status: "SELECTED",
                    examId: { not: examId },
                    exam: {
                        startTime: { lt: exam.endTime },
                        endTime: { gt: exam.startTime }
                    }
                },
                select: { classroomId: true }
            });
            if (conflictingBooking) {
                const conflict = new Error(
                    "A classroom was booked by another overlapping exam. Please generate again."
                );
                conflict.code = "ROOM_BUSY";
                throw conflict;
            }

            const newPlan = await transaction.seatingPlan.create({
                data: {
                    version: nextVersion,
                    exam: { connect: { id: examId } },
                    createdBy: { connect: { id: creatorId } }
                }
            });

            for (const classroomId of usedClassroomIds) {
                if (!availableClassrooms.some((room) => room.id === classroomId)) {
                    throw new Error("A selected classroom is no longer available.");
                }
                await transaction.examClassroom.upsert({
                    where: { examId_classroomId: { examId, classroomId } },
                    update: { status: "SELECTED" },
                    create: { examId, classroomId, status: "SELECTED" }
                });
            }

            for (const allocation of plan.allocations) {
                await transaction.seatingAllocation.create({
                    data: {
                        planId: newPlan.id,
                        studentId: allocation.studentId,
                        seatId: allocation.seatId,
                        classroomId: allocation.classroomId,
                        allocationMode: allocation.allocationMode || "AUTO"
                    }
                });
            }

            return newPlan;
        }, { maxWait: 10000, timeout: 30000 });

        const savedAllocations = await prisma.seatingAllocation.findMany({
            where: { planId: createdPlan.id }
        });

        return res.status(200).json({
            success: true,
            message: "Seating plan generate aur save ho gaya.",
            planId: createdPlan.id,
            version: createdPlan.version,
            totalAssigned: savedAllocations.length,
            assignedCourseCount: usedCourseIds.length,
            assignedCourses: [
                ...new Set(
                    students
                        .map((student) => student.course?.courseCode)
                        .filter(Boolean)
                )
            ],
            assignedClassrooms: usedClassroomIds.map((classroomId) => {
                const classroom = availableClassrooms.find(
                    (room) => room.id === classroomId
                );
                return classroom?.roomName || classroom?.roomNumber || classroomId;
            }),
            activeRulesCount: seatingRules.length,
            allocations: savedAllocations
        });
    } catch (error) {
        console.error("Error generating seating plan:", error);
        if (error.code === "ROOM_BUSY") {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message || "Server error while generating seating plan."
        });
    }
};

const getSeatingPlan = async (req, res) => {
    try {
        const { examId } = req.params;

        const latestPlan = await prisma.seatingPlan.findFirst({
            where: { examId },
            orderBy: { version: "desc" }
        });

        if (!latestPlan) {
            return res.status(200).json({
                success: true,
                total: 0,
                allocations: []
            });
        }

        const allocations = await prisma.seatingAllocation.findMany({
            where: { planId: latestPlan.id },
            include: {
                student: {
                    include: {
                        course: true
                    }
                },
                classroom: true,
                seat: true,
                plan: true
            }
        });

        return res.status(200).json({
            success: true,
            total: allocations.length,
            allocations
        });
    } catch (error) {
        console.error("Error fetching seating plan:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Server error while fetching seating plan."
        });
    }
};

module.exports = {
    createSeatingPlan,
    getSeatingPlan
};