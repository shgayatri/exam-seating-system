require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createSeatGrid = (rows, columns) => {
    const seats = [];
    for (let rowNumber = 1; rowNumber <= rows; rowNumber++) {
        for (let columnNumber = 1; columnNumber <= columns; columnNumber++) {
            seats.push({
                rowNumber,
                columnNumber,
                seatNumber: `R${rowNumber}-C${columnNumber}`
            });
        }
    }
    return seats;
};

const getOrCreateRoom = async (roomNumber, rows, columns) => {
    const building = "SEED";
    const existing = await prisma.classroom.findUnique({
        where: { building_roomNumber: { building, roomNumber } },
        include: { seats: true }
    });

    if (existing) {
        const targetRows = Math.max(existing.rows, rows);
        const targetColumns = Math.max(existing.columns, columns);
        const seatKeys = new Set(
            existing.seats.map((seat) => `${seat.rowNumber}:${seat.columnNumber}`)
        );
        const missingSeats = createSeatGrid(targetRows, targetColumns)
            .filter((seat) => !seatKeys.has(`${seat.rowNumber}:${seat.columnNumber}`))
            .map((seat) => ({ ...seat, classroomId: existing.id }));
        for (const seat of missingSeats) {
            await prisma.seat.create({ data: seat });
        }
        await prisma.seat.updateMany({
            where: { classroomId: existing.id },
            data: { status: "ACTIVE" }
        });
        return prisma.classroom.update({
            where: { id: existing.id },
            data: {
                rows: targetRows,
                columns: targetColumns,
                totalCapacity: targetRows * targetColumns,
                examCapacity: targetRows * targetColumns,
                status: "ACTIVE"
            }
        });
    }

    return prisma.classroom.create({
        data: {
            roomNumber,
            roomName: `Demo Room ${roomNumber.slice(-2)}`,
            building,
            rows,
            columns,
            seatsPerDesk: 1,
            totalCapacity: rows * columns,
            examCapacity: rows * columns,
            seats: { create: createSeatGrid(rows, columns) }
        }
    });
};

const main = async () => {
    const admin = await prisma.user.findFirst({
        where: { role: "EXAM_ADMIN", status: "ACTIVE" },
        select: { id: true }
    });
    if (!admin) {
        throw new Error(
            "Create an active EXAM_ADMIN account before running the demo seed."
        );
    }

    const courses = [];
    for (const [courseCode, courseName] of [
        ["DEMO-CS101", "Demo Computer Science"],
        ["DEMO-MA101", "Demo Mathematics"]
    ]) {
        courses.push(await prisma.course.upsert({
            where: { courseCode },
            update: { courseName, branch: "DEMO", semester: 1 },
            create: { courseCode, courseName, branch: "DEMO", semester: 1 }
        }));
    }

    const classrooms = [];
    for (const [roomNumber, rows, columns] of [
        ["DEMO-ROOM-01", 2, 4],
        ["DEMO-ROOM-02", 2, 4]
    ]) {
        classrooms.push(await getOrCreateRoom(roomNumber, rows, columns));
    }

    for (const [courseIndex, course] of courses.entries()) {
        for (let index = 1; index <= 8; index++) {
            const rollNo = `DEMO-${courseIndex + 1}-${String(index).padStart(3, "0")}`;
            await prisma.student.upsert({
                where: { rollNo },
                update: {
                    registrationNo: `${rollNo}-REG`,
                    firstName: `Demo Student ${index}`,
                    lastName: courseIndex === 0 ? "CS" : "Math",
                    year: 1,
                    semester: 1,
                    section: "A",
                    eligibilityStatus: "ELIGIBLE",
                    courseId: course.id
                },
                create: {
                    rollNo,
                    registrationNo: `${rollNo}-REG`,
                    firstName: `Demo Student ${index}`,
                    lastName: courseIndex === 0 ? "CS" : "Math",
                    year: 1,
                    semester: 1,
                    section: "A",
                    eligibilityStatus: "ELIGIBLE",
                    courseId: course.id
                }
            });
        }
    }

    const examDate = new Date();
    examDate.setDate(examDate.getDate() + 7);
    examDate.setHours(0, 0, 0, 0);
    const startTime = new Date(examDate);
    startTime.setHours(9, 0, 0, 0);
    const endTime = new Date(examDate);
    endTime.setHours(12, 0, 0, 0);

    const existingExam = await prisma.exam.findFirst({
        where: { examName: "Seed Seating Demo", createdById: admin.id }
    });
    const exam = existingExam
        ? await prisma.exam.update({
            where: { id: existingExam.id },
            data: { examDate, startTime, endTime, status: "DRAFT" }
        })
        : await prisma.exam.create({
            data: {
                examName: "Seed Seating Demo",
                examType: "PRACTICAL",
                examDate,
                startTime,
                endTime,
                createdById: admin.id
            }
        });

    console.log("Demo data ready:");
    console.log(`- ${courses.length} courses`);
    console.log("- 16 eligible students across 2 courses");
    console.log(`- ${classrooms.length} active rooms with 16 total seats`);
    console.log(`- Exam: ${exam.examName} (${exam.id})`);
    console.log("Open this exam and use Generate Seating; no manual course/room assignment is needed.");
};

main()
    .catch((error) => {
        console.error("Seed failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
