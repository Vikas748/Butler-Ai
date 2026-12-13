'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Task extends Model {
        static associate(models) {
            Task.belongsTo(models.Room, {
                foreignKey: 'roomId',
                as: 'room'
            });
        }
    }

    Task.init(
        {
            roomId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            title: {
                type: DataTypes.STRING,
                allowNull: false
            },
            taskType: {
                type: DataTypes.ENUM('cleaning', 'guest_request', 'maintenance'),
                allowNull: false,
                defaultValue: 'cleaning'
            },
            status: {
                type: DataTypes.ENUM('pending', 'completed'),
                allowNull: false,
                defaultValue: 'pending'
            },
            assignedTo: {
                type: DataTypes.STRING,
                allowNull: true
            },
            notes: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            completedAt: {
                type: DataTypes.DATE,
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: 'Task',
            tableName: 'tasks'
        }
    );

    return Task;
};
