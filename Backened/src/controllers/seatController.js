const { createSeat,getAllSeats, getSeatById , updateSeat,deleteSeat} = require("../services/seatService");

const createSeatController = async (req, res) => {
    try {
        const seatData = req.body;

        const seat = await createSeat(seatData);

        res.status(201).json({
            message: "Seat created successfully",
            seat: seat
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create seat",
            error: error.message
        });
    }
};

    const getAllSeatsController = async (req, res) => {
    try {
        const seats = await getAllSeats();

        res.status(200).json({
            message: "Seats fetched successfully",
            seats: seats
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch seats",
            error: error.message
        });
    }
};
    const getSeatByIdController = async (req, res) => {
    try {
        const id = req.params.id;

        const seat = await getSeatById(id);

        if (!seat) {
            return res.status(404).json({
                message: "Seat not found"
            });
        }

        res.status(200).json({
            message: "Seat fetched successfully",
            seat: seat
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch seat",
            error: error.message
        });
    }
};

   const updateSeatController = async (req, res) => {
    try {
        const id = req.params.id;
        const seatData = req.body;

        const seat = await updateSeat(id, seatData);

        res.status(200).json({
            message: "Seat updated successfully",
            seat: seat
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update seat",
            error: error.message
        });
    }
};  

       const deleteSeatController = async (req, res) => {
    try {
        const id = req.params.id;

        const seat = await deleteSeat(id);

        res.status(200).json({
            message: "Seat deleted successfully",
            seat: seat
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete seat",
            error: error.message
        });
    }
};
  

module.exports = {
    createSeatController,
    getAllSeatsController,
    getSeatByIdController,
    updateSeatController,
    deleteSeatController
};