const {
    createClassroom,
    createClassroomForExam,
    getAllClassrooms,
    getClassroomById,
    updateClassroom,
    deleteClassroom
} = require("../services/classroomService");

const getValidatedClassroomData = (body) => {
    const rowCount = Number(body.rows);
    const columnCount = Number(body.columns);
    if (!body.roomNumber || !Number.isInteger(rowCount) || !Number.isInteger(columnCount) ||
        rowCount < 1 || columnCount < 1 || rowCount * columnCount > 5000) {
        return null;
    }

    return {
        roomNumber: body.roomNumber.trim(),
        roomName: body.roomName?.trim() || null,
        building: body.building?.trim() || null,
        rows: rowCount,
        columns: columnCount,
        seatsPerDesk: 1,
        totalCapacity: rowCount * columnCount,
        examCapacity: rowCount * columnCount
    };
};

const createClassroomController = async (req, res) => {
    try {
        const classroomData = getValidatedClassroomData(req.body);
        if (!classroomData) {
            return res.status(400).json({
                message: "Room number and valid row/column counts (up to 5000 seats) are required"
            });
        }

        const classroom = await createClassroom(classroomData);

        res.status(201).json({
            message: "Classroom created successfully",
            classroom: classroom
        });
    } catch (error) {
        console.error(error);

        res.status(error.code === "P2002" ? 409 : 400).json({
            message: error.code === "P2002" ? "Room number already exists in this building" : error.message,
            error: error.message
        });
    }
};

const createAndAssignClassroomController = async (req, res) => {
    const classroomData = getValidatedClassroomData(req.body);
    if (!classroomData) {
        return res.status(400).json({
            message: "Room number and valid row/column counts (up to 5000 seats) are required"
        });
    }

    try {
        const classroom = await createClassroomForExam({
            examId: req.params.id,
            classroomData
        });
        return res.status(201).json({
            message: "Classroom and seats created and assigned to exam.",
            classroom
        });
    } catch (error) {
        console.error("Create exam classroom error:", error);
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Room number already exists in this building."
            });
        }
        if (error.code === "P2025" || error.code === "P2003") {
            return res.status(404).json({ message: "Exam not found." });
        }
        return res.status(400).json({
            message: "Classroom create nahi ho paaya.",
            error: error.message
        });
    }
};

 const getAllClassroomsController = async (req, res) => {
    try {
        const classrooms = await getAllClassrooms();

        res.status(200).json({
            message: "Classrooms fetched successfully",
            classrooms: classrooms
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch classrooms",
            error: error.message
        });
    }
};

   const getClassroomByIdController = async (req, res) => {
    try {
        const id = req.params.id;

        const classroom = await getClassroomById(id);

        if (!classroom) {
            return res.status(404).json({
                message: "Classroom not found"
            });
        }

        res.status(200).json({
            message: "Classroom fetched successfully",
            classroom: classroom
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch classroom",
            error: error.message
        });
    }
};

  const updateClassroomController = async (req, res) => {
    try {
        const id = req.params.id;
        const classroomData = req.body;

        const classroom = await updateClassroom(id, classroomData);

        res.status(200).json({
            message: "Classroom updated successfully",
            classroom: classroom
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update classroom",
            error: error.message
        });
    }
};

  const deleteClassroomController = async (req, res) => {
    try {
        const id = req.params.id;

        const classroom = await deleteClassroom(id);

        res.status(200).json({
            message: "Classroom deleted successfully",
            classroom: classroom
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete classroom",
            error: error.message
        });
    }
};

module.exports = {
    createClassroomController,
    createAndAssignClassroomController,
    getAllClassroomsController,
    getClassroomByIdController,
    updateClassroomController,
   deleteClassroomController
};
