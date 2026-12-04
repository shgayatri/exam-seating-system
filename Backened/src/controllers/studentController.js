const XLSX = require("xlsx");
const {
    createStudent,
    importStudents,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require("../services/studentService");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const normalizeHeader = (value) =>
    String(value || "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

const headerAliases = {
    rollno: "rollNo",
    rollnumber: "rollNo",
    roll: "rollNo",
    registrationno: "registrationNo",
    registrationnumber: "registrationNo",
    registrationid: "registrationNo",
    firstname: "firstName",
    name: "firstName",
    studentname: "firstName",
    lastname: "lastName",
    coursecode: "courseCode",
    course: "courseCode",
    gender: "gender",
    year: "year",
    semester: "semester",
    section: "section",
    eligibilitystatus: "eligibilityStatus"
};

const importStudentsController = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "Excel ya CSV file select karo." });
    }

    const extension = req.file.originalname.split(".").pop().toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(extension)) {
        return res.status(400).json({
            message: "Sirf .xlsx, .xls ya .csv file upload kar sakte ho."
        });
    }

    try {
        let rows;
        try {
            const workbook = XLSX.read(req.file.buffer, {
                type: "buffer",
                cellDates: false
            });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            if (!firstSheet) {
                return res.status(400).json({
                    message: "File mein koi worksheet nahi hai."
                });
            }
            rows = XLSX.utils.sheet_to_json(firstSheet, {
                header: 1,
                raw: false,
                defval: "",
                blankrows: true
            });
        } catch {
            return res.status(400).json({
                message: "File read nahi ho paayi. Valid Excel/CSV file check karo."
            });
        }
        if (rows.length < 2) {
            return res.status(400).json({
                message: "Header ke baad kam se kam ek student row honi chahiye."
            });
        }

        const headers = rows[0].map((header) => headerAliases[normalizeHeader(header)]);
        const required = ["rollNo", "registrationNo", "firstName", "courseCode"];
        const missing = required.filter((field) => !headers.includes(field));
        if (missing.length) {
            return res.status(400).json({
                message: `Required columns missing: ${missing.join(", ")}. Template download karke same headers use karo.`
            });
        }

        const dataRows = rows
            .slice(1)
            .map((row, index) => ({ row, rowNumber: index + 2 }))
            .filter(({ row }) =>
                row.some((value) => String(value).trim() !== "")
            );
        if (!dataRows.length) {
            return res.status(400).json({ message: "File mein student rows nahi hain." });
        }
        if (dataRows.length > 5000) {
            return res.status(413).json({
                message: "Ek file mein maximum 5000 students upload kar sakte ho."
            });
        }

        const errors = [];
        const seenRollNos = new Set();
        const seenRegistrationNos = new Set();
        const rowObjects = dataRows.map(({ row, rowNumber }) => {
            const record = {};
            headers.forEach((field, column) => {
                if (field) record[field] = String(row[column] ?? "").trim();
            });
            record.rowNumber = rowNumber;
            return record;
        });

        for (const student of rowObjects) {
            const rowErrors = [];
            for (const field of required) {
                if (!student[field]) rowErrors.push(`${field} is required`);
            }

            const rollKey = student.rollNo?.toLowerCase();
            const registrationKey = student.registrationNo?.toLowerCase();
            if (rollKey && seenRollNos.has(rollKey)) {
                rowErrors.push(`duplicate rollNo in file: ${student.rollNo}`);
            }
            if (registrationKey && seenRegistrationNos.has(registrationKey)) {
                rowErrors.push(`duplicate registrationNo in file: ${student.registrationNo}`);
            }
            if (rollKey) seenRollNos.add(rollKey);
            if (registrationKey) seenRegistrationNos.add(registrationKey);

            for (const field of ["year", "semester"]) {
                if (
                    student[field] &&
                    (!/^\d+$/.test(student[field]) || Number(student[field]) < 1)
                ) {
                    rowErrors.push(`${field} must be a positive whole number`);
                }
            }

            if (rowErrors.length) {
                errors.push({ row: student.rowNumber, errors: rowErrors });
            }
        }

        if (errors.length) {
            return res.status(400).json({
                message: "File mein invalid rows hain. Koi student import nahi hua.",
                errors: errors.slice(0, 100),
                totalErrors: errors.length
            });
        }

        const [courses, existingStudents] = await Promise.all([
            prisma.course.findMany({ select: { id: true, courseCode: true } }),
            prisma.student.findMany({
                where: {
                    OR: [
                        { rollNo: { in: rowObjects.map((student) => student.rollNo) } },
                        {
                            registrationNo: {
                                in: rowObjects.map((student) => student.registrationNo)
                            }
                        }
                    ]
                },
                select: { rollNo: true, registrationNo: true }
            })
        ]);
        const coursesByCode = new Map(
            courses.map((course) => [course.courseCode.trim().toLowerCase(), course.id])
        );
        const existingRollNos = new Set(
            existingStudents.map((student) => student.rollNo.toLowerCase())
        );
        const existingRegistrationNos = new Set(
            existingStudents.map((student) => student.registrationNo.toLowerCase())
        );

        for (const student of rowObjects) {
            const rowErrors = [];
            if (existingRollNos.has(student.rollNo.toLowerCase())) {
                rowErrors.push(`rollNo already exists: ${student.rollNo}`);
            }
            if (existingRegistrationNos.has(student.registrationNo.toLowerCase())) {
                rowErrors.push(`registrationNo already exists: ${student.registrationNo}`);
            }
            if (!coursesByCode.has(student.courseCode.toLowerCase())) {
                rowErrors.push(`courseCode not found: ${student.courseCode}`);
            }
            if (rowErrors.length) {
                errors.push({ row: student.rowNumber, errors: rowErrors });
            }
        }

        if (errors.length) {
            return res.status(400).json({
                message: "File mein duplicate ya invalid course rows hain. Koi student import nahi hua.",
                errors: errors.slice(0, 100),
                totalErrors: errors.length
            });
        }

        const studentsToImport = rowObjects.map((student) => ({
            rollNo: student.rollNo,
            registrationNo: student.registrationNo,
            firstName: student.firstName,
            lastName: student.lastName || null,
            gender: student.gender || null,
            year: student.year ? Number(student.year) : null,
            semester: student.semester ? Number(student.semester) : null,
            section: student.section || null,
            eligibilityStatus: student.eligibilityStatus || "ELIGIBLE",
            courseId: coursesByCode.get(student.courseCode.toLowerCase())
        }));

        const importedCount = await importStudents(studentsToImport);
        return res.status(201).json({
            message: `${importedCount} students successfully import ho gaye.`,
            importedCount
        });
    } catch (error) {
        console.error("Import students error:", error);
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Duplicate roll number ya registration number mila. Koi student import nahi hua."
            });
        }
        return res.status(500).json({
            message: "Student import server par complete nahi ho paaya."
        });
    }
};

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
    importStudentsController,
    createStudentController,
    getAllStudentsController,
    getStudentByIdController,
    updateStudentController,
    deleteStudentController
};