'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('booking_events', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            eventId: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true
            },
            eventType: {
                type: Sequelize.ENUM('checkin', 'checkout'),
                allowNull: false
            },
            roomNumber: {
                type: Sequelize.STRING,
                allowNull: false
            },
            occurredAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            applied: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            note: {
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
        await queryInterface.dropTable('booking_events');
    }
};
