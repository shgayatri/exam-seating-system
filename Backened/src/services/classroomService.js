const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createClassroom = async (classroomData) => {

    const classroom = await prisma.classroom.create({
        data: classroomData
    });

    return classroom;
};

  const getAllClassrooms = async () => {
    const classrooms = await prisma.classroom.findMany();

    return classrooms;
};

  const getClassroomById = async (id) => {
    const classroom = await prisma.classroom.findUnique({
        where: {
            id: id
        }
    });

    return classroom;
};

  const updateClassroom = async (id, classroomData) => {
    const classroom = await prisma.classroom.update({
        where: {
            id: id
        },
        data: classroomData
    });

    return classroom;
};

 const deleteClassroom = async (id) => {
    const classroom = await prisma.classroom.delete({
        where: {
            id: id
        }
    });

    return classroom;
};

module.exports = {
    createClassroom
    ,getAllClassrooms,
    getClassroomById,
    updateClassroom,
    deleteClassroom
};
 
    
 