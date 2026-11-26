const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const createSeatingRule = async (ruleData) => {
    const rule = await prisma.seatingRule.create({
        data: ruleData
    });

    return rule;
};

const getAllSeatingRules = async () => {
    const rules = await prisma.seatingRule.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });

    return rules;
};


const getSeatingRuleById = async (id) => {
    const rule = await prisma.seatingRule.findUnique({
        where: {
            id: id
        }
    });

    return rule;
};
const updateSeatingRule = async (id, data) => {
    const updatedRule = await prisma.seatingRule.update({
        where: {
            id: id
        },
        data: data
    });

    return updatedRule;
};
const deleteSeatingRule = async (id) => {
    const deletedRule = await prisma.seatingRule.delete({
        where: {
            id: id
        }
    });

    return deletedRule;
};

module.exports = {
    createSeatingRule,
    getAllSeatingRules,
    getSeatingRuleById,
    updateSeatingRule,
    deleteSeatingRule
};

  