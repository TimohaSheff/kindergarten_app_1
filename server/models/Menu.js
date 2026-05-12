const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Menu = sequelize.define('Menu', {
    menu_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    dish_name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    category: {
        type: DataTypes.STRING(100)
    },
    weight: {
        type: DataTypes.STRING(50)
    },
    meal_type: {
        type: DataTypes.STRING(50)
    },
    group_id: {
        type: DataTypes.INTEGER
    }
}, {
    tableName: 'menu',
    timestamps: false
});

module.exports = Menu; 