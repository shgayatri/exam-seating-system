const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createSeat = async (seatData) => {
    const seat = await prisma.seat.create({
        data: seatData
    });

    return seat;
};


const getAllSeats = async () => {
    const seats = await prisma.seat.findMany();

    return seats;
};

const getSeatById = async (id) => {
    const seat = await prisma.seat.findUnique({
        where: {
            id: id
        }
    });

    return seat;
};

  const updateSeat = async (id, seatData) => {
    const seat = await prisma.seat.update({
        where: {
            id: id
        },
        data: seatData
    });

    return seat;
};

   const deleteSeat = async (id) => {
    const seat = await prisma.seat.delete({
        where: {
            id: id
        }
    });

    return seat;
};
 

module.exports = {
    createSeat,
    getAllSeats,
    getSeatById,
    updateSeat,
    deleteSeat
};
