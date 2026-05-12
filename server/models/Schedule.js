const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
    schedule_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'schedule_id'
    },
    action: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    time_of_day: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    group_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'daily_schedule',
    timestamps: false
});

module.exports = Schedule; 