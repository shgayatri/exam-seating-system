const test = require("node:test");
const assert = require("node:assert/strict");
const { generateSeatingPlan, isStudentEligible } = require("./seatingPlanService");

test("recognizes eligible students regardless of capitalization or surrounding spaces", () => {
    assert.equal(isStudentEligible("ELIGIBLE"), true);
    assert.equal(isStudentEligible("Eligible"), true);
    assert.equal(isStudentEligible(" eligible "), true);
    assert.equal(isStudentEligible("Not Eligible"), false);
    assert.equal(isStudentEligible(null), false);
});

test("assigns students from multiple courses across multiple classrooms", () => {
    const students = [
        { id: "s1", courseId: "course-a" },
        { id: "s2", courseId: "course-a" },
        { id: "s3", courseId: "course-a" },
        { id: "s4", courseId: "course-b" },
        { id: "s5", courseId: "course-b" },
        { id: "s6", courseId: "course-b" }
    ];
    const seats = [
        { id: "seat-1", classroomId: "room-1" },
        { id: "seat-2", classroomId: "room-1" },
        { id: "seat-3", classroomId: "room-1" },
        { id: "seat-4", classroomId: "room-2" },
        { id: "seat-5", classroomId: "room-2" },
        { id: "seat-6", classroomId: "room-2" }
    ];

    const result = generateSeatingPlan(students, seats);

    assert.equal(result.success, true);
    assert.equal(result.allocations.length, students.length);
    assert.deepEqual(
        new Set(result.allocations.map((item) => item.studentId)),
        new Set(students.map((item) => item.id))
    );
    assert.equal(new Set(result.allocations.map((item) => item.seatId)).size, seats.length);
    assert.deepEqual(
        new Set(result.allocations.map((item) => item.classroomId)),
        new Set(["room-1", "room-2"])
    );
    assert.deepEqual(
        result.allocations.slice(0, 4).map((item) => students.find(
            (student) => student.id === item.studentId
        ).courseId),
        ["course-a", "course-b", "course-a", "course-b"]
    );
});

test("returns the exact seat shortfall without partial assignments", () => {
    const students = Array.from({ length: 5 }, (_, index) => ({
        id: `student-${index}`,
        courseId: "course-a"
    }));
    const seats = [
        { id: "seat-1", classroomId: "room-1" },
        { id: "seat-2", classroomId: "room-1" }
    ];

    const result = generateSeatingPlan(students, seats);

    assert.equal(result.success, false);
    assert.equal(result.shortfall, 3);
    assert.equal(result.requiredSeats, 5);
    assert.equal(result.availableSeats, 2);
    assert.deepEqual(result.allocations, []);
});
