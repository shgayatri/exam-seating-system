
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const {
    getSeatingPlanInputs
} = require("./src/services/seatingPlanService");

const examId = "f68c19ea-bdd6-4827-a7ce-61c752a70382";
const courseId = "8428c4ed-da37-41eb-8647-15a07927dd82";

async function testInputs() {
    try {
        // 1. Check course
        const course = await prisma.course.findUnique({
            where: { id: courseId }
        });

        console.log("\n--- CHECK COURSE ---");
        console.dir(course, { depth: 2 });

        // 2. Check all courses linked to the exam
        const examCourses = await prisma.examCourse.findMany({
            where: { examId },
            include: { course: true }
        });

        console.log("\n--- EXAM COURSES ---");
        console.dir(examCourses, { depth: 3 });

        // 3. Check all students
        const students = await prisma.student.findMany({
            select: {
                id: true,
                rollNo: true,
                courseId: true,
                eligibilityStatus: true
            }
        });

        console.log("\n--- ALL STUDENTS ---");
        console.log("Total:", students.length);
        console.dir(students, { depth: 2 });

        // 4. Check all classrooms and their seats
        const classrooms = await prisma.classroom.findMany({
            include: { seats: true }
        });

        console.log("\n--- ALL CLASSROOMS ---");
        console.log("Total Classrooms:", classrooms.length);
        console.dir(classrooms, { depth: 3 });

        // 5. Check classrooms linked to this exam
        const examClassrooms = await prisma.examClassroom.findMany({
            where: { examId },
            include: {
                classroom: {
                    include: { seats: true }
                }
            }
        });

        console.log("\n--- EXAM CLASSROOMS ---");
        console.dir(examClassrooms, { depth: 4 });

        // 6. Check active seating rules
        const seatingRules = await prisma.seatingRule.findMany({
            where: {
                examId,
                isActive: true
            }
        });

        console.log("\n--- ACTIVE RULES ---");
        console.dir(seatingRules, { depth: 3 });

        // 7. Check final seating plan inputs
        const result = await getSeatingPlanInputs(examId);

        console.log("\n--- FINAL INPUTS ---");
        console.log("Eligible Students:", result.students.length);
        console.log("Available Seats:", result.availableSeats.length);
        console.log("Active Rules:", result.seatingRules.length);

        console.log("\n--- FIRST STUDENT ---");
        console.dir(result.students[0], { depth: 2 });

        console.log("\n--- FIRST SEAT ---");
        console.dir(result.availableSeats[0], { depth: 3 });

    } catch (error) {
        console.error("\nTest Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

testInputs();
