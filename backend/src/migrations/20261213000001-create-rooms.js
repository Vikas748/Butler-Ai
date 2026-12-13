'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('rooms', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            roomNumber: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true
            },
            floor: {
                type: Sequelize.INTEGER,
                allowNull: false
            },
            type: {
                type: Sequelize.STRING,
                allowNull: false,
                defaultValue: 'Standard'
            },
            status: {
                type: Sequelize.ENUM('occupied', 'dirty', 'ready'),
                allowNull: false,
                defaultValue: 'ready'
            },
            guestName: {
                type: Sequelize.STRING,
                allowNull: true
            },
            assignedCleaner: {
                type: Sequelize.STRING,
                allowNull: true
            },
            arrivingToday: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            lastEventAt: {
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
        await queryInterface.dropTable('rooms');
    }
};
