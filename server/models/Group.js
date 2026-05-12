const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Group = sequelize.define('Group', {
    group_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    group_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    age_range: {
        type: DataTypes.STRING(50)
    }
}, {
    tableName: 'groups',
    timestamps: false
});

module.exports = Group; 