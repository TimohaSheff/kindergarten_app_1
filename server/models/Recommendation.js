const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Child = require('./Child');

const Recommendation = sequelize.define('Recommendation', {
    recommendation_id: {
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
    recommendation_text: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    is_sent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'user_id'
        }
    },
    parent_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'user_id'
        }
    }
}, {
    tableName: 'recommendations',
    timestamps: false
});

// Определяем связи
Recommendation.belongsTo(Child, {
    foreignKey: 'child_id',
    as: 'child'
});

Recommendation.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

Recommendation.belongsTo(User, {
    foreignKey: 'parent_id',
    as: 'parent'
});

module.exports = Recommendation; 