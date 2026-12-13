'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('guest_requests', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            roomNumber: {
                type: Sequelize.STRING,
                allowNull: true
            },
            roomId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'rooms',
                    key: 'id'
                },
                onDelete: 'SET NULL',
                onUpdate: 'CASCADE'
            },
            rawMessage: {
                type: Sequelize.TEXT,
                allowNull: false
            },
            parsedSummary: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('processed', 'needs_review', 'resolved'),
                allowNull: false,
                defaultValue: 'needs_review'
            },
            errorReason: {
                type: Sequelize.STRING,
                allowNull: true
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('guest_requests');
    }
};
