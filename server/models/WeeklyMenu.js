const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Menu = require('./Menu');

const WeeklyMenu = sequelize.define('WeeklyMenu', {
    menu_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    group_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    meal_day: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5
        }
    },
    dish_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Menu,
            key: 'menu_id'
        }
    },
    week_number: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 2
        }
    },
    meal_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            isIn: [['Завтрак', 'Второй завтрак', 'Обед', 'Полдник', 'Ужин']]
        }
    }
}, {
    tableName: 'weekly_menu',
    timestamps: false
});

// Определяем связи
WeeklyMenu.belongsTo(Menu, {
    foreignKey: 'dish_id',
    as: 'dish'
});

module.exports = WeeklyMenu; 