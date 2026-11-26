const {
    createSeatingRule,
     getAllSeatingRules,
    getSeatingRuleById,
    updateSeatingRule,
    deleteSeatingRule
} = require("../services/seatingRuleService");

const createSeatingRuleController = async (req, res) => {
    try {
        const ruleData = req.body;
        console.log("RULE DATA:", ruleData);

        const rule = await createSeatingRule(ruleData);

        res.status(201).json({
            message: "Seating rule created successfully",
            rule: rule
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create seating rule",
            error: error.message
        });
    }
};


const getAllSeatingRulesController = async (req, res) => {
    try {
        const {
            getAllSeatingRules
        } = require("../services/seatingRuleService");

        const rules = await getAllSeatingRules();

        return res.status(200).json({
            message: "Seating rules fetched successfully",
            rules
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch seating rules",
            error: error.message
        });
    }
};
    
   
const getSeatingRuleByIdController = async (req, res) => {
    try {
        const { id } = req.params;

        const rule = await getSeatingRuleById(id);

        if (!rule) {
            return res.status(404).json({
                message: "Seating rule not found"
            });
        }

        return res.status(200).json({
            message: "Seating rule fetched successfully",
            rule
        });
    } catch (error) {
        console.error("Get seating rule by ID error:", error);

        return res.status(500).json({
            message: "Failed to fetch seating rule",
            error: error.message
        });
    }
};
const updateSeatingRuleController = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;

        const existingRule = await getSeatingRuleById(id);

        if (!existingRule) {
            return res.status(404).json({
                message: "Seating rule not found"
            });
        }

        const updatedRule = await updateSeatingRule(id, data);

        return res.status(200).json({
            message: "Seating rule updated successfully",
            rule: updatedRule
        });
    } catch (error) {
        console.error("Update seating rule error:", error);

        return res.status(500).json({
            message: "Failed to update seating rule",
            error: error.message
        });
    }
};
const deleteSeatingRuleController = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRule = await getSeatingRuleById(id);

        if (!existingRule) {
            return res.status(404).json({
                message: "Seating rule not found"
            });
        }

        await deleteSeatingRule(id);

        return res.status(200).json({
            message: "Seating rule deleted successfully"
        });
    } catch (error) {
        console.error("Delete seating rule error:", error);

        return res.status(500).json({
            message: "Failed to delete seating rule",
            error: error.message
        });
    }
};

module.exports = {
    createSeatingRuleController,
    getAllSeatingRulesController,
    getSeatingRuleByIdController,
    updateSeatingRuleController,
    deleteSeatingRuleController
};

  


