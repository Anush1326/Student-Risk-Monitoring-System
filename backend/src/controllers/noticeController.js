const { Notice } = require('../models/sql');

// Create Notice (Admin/Faculty)
const createNotice = async (req, res) => {
    try {
        const { title, content, targetRole } = req.body;
        const notice = await Notice.create({
            title,
            content,
            targetRole,
            postedBy: req.user.id
        });
        res.status(201).json({ success: true, message: 'Notice posted', data: notice });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error creating notice' });
    }
};

// Get Notices (Role based)
const getNotices = async (req, res) => {
    const role = req.user.role;
    try {
        const { Op } = require('sequelize');
        const notices = await Notice.findAll({
            where: {
                [Op.or]: [
                    { targetRole: 'all' },
                    { targetRole: role }
                ]
            },
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, data: notices });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching notices' });
    }
};

module.exports = {
    createNotice,
    getNotices
};
