const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Модель соответствует таблице benefits с колонками: id, name, discount
const Benefit = sequelize.define('Benefit', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	name: {
		type: DataTypes.STRING(255),
		allowNull: false
	},
	discount: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	}
}, {
	tableName: 'benefits',
	timestamps: false
});

module.exports = Benefit;


