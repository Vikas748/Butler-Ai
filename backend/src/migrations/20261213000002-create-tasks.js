'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('tasks', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            roomId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'rooms',
                    key: 'id'
                },
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE'
            },
            title: {
                type: Sequelize.STRING,
                allowNull: false
            },
            taskType: {
                type: Sequelize.ENUM('cleaning', 'guest_request', 'maintenance'),
                allowNull: false,
                defaultValue: 'cleaning'
            },
            status: {
                type: Sequelize.ENUM('pending', 'completed'),
                allowNull: false,
                defaultValue: 'pending'
            },
            assignedTo: {
                type: Sequelize.STRING,
                allowNull: true
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            completedAt: {
                type: Sequelize.DATE,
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
        await queryInterface.dropTable('tasks');
    }
};
