const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChildService = sequelize.define('ChildService', {
    child_id: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    service_id: {
        type: DataTypes.INTEGER,
        primaryKey: true
    }
}, {
    tableName: 'child_services',
    timestamps: false
});

module.exports = ChildService;




