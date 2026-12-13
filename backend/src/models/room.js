'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Room extends Model {
        static associate(models) {
            Room.hasMany(models.Task, {
                foreignKey: 'roomId',
                as: 'tasks',
                onDelete: 'CASCADE'
            });
            Room.hasMany(models.GuestRequest, {
                foreignKey: 'roomId',
                as: 'requests',
                onDelete: 'SET NULL'
            });
        }
    }

    Room.init(
        {
            roomNumber: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            floor: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            type: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: 'Standard'
            },
            status: {
                type: DataTypes.ENUM('occupied', 'dirty', 'ready'),
                allowNull: false,
                defaultValue: 'ready'
            },
            guestName: {
                type: DataTypes.STRING,
                allowNull: true
            },
            assignedCleaner: {
                type: DataTypes.STRING,
                allowNull: true
            },
            arrivingToday: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            notes: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            lastEventAt: {
                type: DataTypes.DATE,
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: 'Room',
            tableName: 'rooms'
        }
    );

    return Room;
};
