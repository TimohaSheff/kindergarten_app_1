const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Progress = sequelize.define('Progress', {
    report_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    child_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'children',
            key: 'child_id'
        }
    },
    report_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    active_speech: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    games: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    art_activity: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    constructive_activity: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    sensory_development: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    movement_skills: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0,
            max: 10
        }
    },
    height_cm: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0
        }
    },
    weight_kg: {
        type: DataTypes.FLOAT,
        validate: {
            min: 0
        }
    },
    details: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'progress_reports',
    timestamps: false
});

module.exports = Progress; 