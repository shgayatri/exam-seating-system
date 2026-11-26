const { createClassroom ,  getAllClassrooms, getClassroomById,  updateClassroom,  deleteClassroom} = require("../services/classroomService");

const createClassroomController = async (req, res) => {
    try {
        const classroomData = req.body;

        const classroom = await createClassroom(classroomData);

        res.status(201).json({
            message: "Classroom created successfully",
            classroom: classroom
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create classroom",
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
    createClassroomController
    ,getAllClassroomsController,
    getClassroomByIdController,
    updateClassroomController,
   deleteClassroomController
};
