'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class GuestRequest extends Model {
        static associate(models) {
            GuestRequest.belongsTo(models.Room, {
                foreignKey: 'roomId',
                as: 'room'
            });
        }
    }

    GuestRequest.init(
        {
            roomNumber: {
                type: DataTypes.STRING,
                allowNull: true
            },
            roomId: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            rawMessage: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            parsedSummary: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            status: {
                type: DataTypes.ENUM('processed', 'needs_review', 'resolved'),
                allowNull: false,
                defaultValue: 'needs_review'
            },
            errorReason: {
                type: DataTypes.STRING,
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: 'GuestRequest',
            tableName: 'guest_requests'
        }
    );

    return GuestRequest;
};
