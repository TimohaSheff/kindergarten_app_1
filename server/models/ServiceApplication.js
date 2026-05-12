const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ServiceApplication = sequelize.define('ServiceApplication', {
    application_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    service_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'services',
            key: 'service_id'
        }
    },
    child_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'children',
            key: 'child_id'
        }
    },
    is_accepted: {
        type: DataTypes.BOOLEAN,
        allowNull: true
    },
    teacher_id: {
        type: DataTypes.ARRAY(DataTypes.INTEGER),
        allowNull: true
    }
}, {
    tableName: 'service_application',
    timestamps: false
});

module.exports = ServiceApplication; 