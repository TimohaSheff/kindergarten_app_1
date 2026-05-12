const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Child = sequelize.define('Child', {
    child_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    date_of_birth: {
        type: DataTypes.DATE,
        allowNull: false
    },
    parent_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    group_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    allergies: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: []
    },
    photo_path: {
        type: DataTypes.STRING(255),
        allowNull: true
    }
}, {
    tableName: 'children',
    timestamps: false
});

module.exports = Child; 