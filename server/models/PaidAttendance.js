const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Child = require('./Child');
const Service = require('./Service');

const PaidAttendance = sequelize.define('PaidAttendance', {
    paid_attendance_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    child_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Child,
            key: 'child_id'
        }
    },
    service_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Service,
            key: 'service_id'
        }
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    is_present: {
        type: DataTypes.BOOLEAN,
        allowNull: false
    }
}, {
    tableName: 'paid_attendance',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['child_id', 'service_id', 'date']
        }
    ]
});

PaidAttendance.belongsTo(Child, { foreignKey: 'child_id', as: 'child' });
PaidAttendance.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

module.exports = PaidAttendance;




