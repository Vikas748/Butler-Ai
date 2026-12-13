'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class BookingEvent extends Model {}

    BookingEvent.init(
        {
            eventId: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            eventType: {
                type: DataTypes.ENUM('checkin', 'checkout'),
                allowNull: false
            },
            roomNumber: {
                type: DataTypes.STRING,
                allowNull: false
            },
            occurredAt: {
                type: DataTypes.DATE,
                allowNull: false
            },
            applied: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            note: {
                type: DataTypes.STRING,
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: 'BookingEvent',
            tableName: 'booking_events'
        }
    );

    return BookingEvent;
};
