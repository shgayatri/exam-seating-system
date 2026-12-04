 const express = require("express");

const authRouter = require("./authRouter");
const studentRouter = require("./studentRouter");
const examRouter = require("./examRouter");
const classroomRouter = require("./classroomRouter");
const seatRouter = require("./seatRouter");
const seatingRuleRouter = require("./seatingRuleRouter");
const router = express.Router();
const seatingPlanRouter = require("./seatingPlanRouter");
const courseRouter = require("./courseRouter");


router.use("/auth", authRouter);
router.use("/students", studentRouter);
router.use("/exams", examRouter);
router.use("/classrooms", classroomRouter);
router.use("/seats", seatRouter);
router.use("/seating-rules", seatingRuleRouter);
router.use("/seating-plan", seatingPlanRouter);
router.use("/courses", courseRouter);

module.exports = router;