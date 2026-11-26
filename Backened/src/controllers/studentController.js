const { createStudent ,getAllStudents , getStudentById,updateStudent,
    deleteStudent
} = require("../services/studentService");

const createStudentController = async (req, res) => {
    try {

        const {
            rollNo,
            registrationNo,
            firstName,
            courseId
        } = req.body;

        if (!rollNo || !registrationNo || !firstName || !courseId) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const studentData = req.body;

        const student = await createStudent(studentData);

        res.status(201).json({
            message: "Student created successfully",
            student: student
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }
};

const getAllStudentsController = async (req, res) => {
    try {
        const students = await getAllStudents();

        res.status(200).json({
            message: "Students fetched successfully",
            students: students
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

    const getStudentByIdController = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await getStudentById(id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student fetched successfully",
            student: student
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};   

   const updateStudentController = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await updateStudent(id, req.body);

        res.status(200).json({
            message: "Student updated successfully",
            student: student
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

    const deleteStudentController = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await deleteStudent(id);

        res.status(200).json({
            message: "Student deleted successfully",
            student: student
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};
 

module.exports = {
    createStudentController,
    getAllStudentsController,
    getStudentByIdController,
    updateStudentController,
    deleteStudentController
};