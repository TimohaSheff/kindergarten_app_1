const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Benefit = require('./Benefit');

const ParentBenefit = sequelize.define('ParentBenefit', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	parent_id: {
		type: DataTypes.INTEGER,
		allowNull: false,
		references: {
			model: User,
			key: 'user_id'
		}
	},
	benefit_id: {
		type: DataTypes.INTEGER,
		allowNull: false,
		references: {
			model: Benefit,
			key: 'id'
		}
	}
}, {
	tableName: 'parents_benefits',
	timestamps: false,
	indexes: [
		{ unique: true, fields: ['parent_id', 'benefit_id'] }
	]
});

ParentBenefit.belongsTo(User, { foreignKey: 'parent_id', as: 'parent' });
ParentBenefit.belongsTo(Benefit, { foreignKey: 'benefit_id', as: 'benefit' });

module.exports = ParentBenefit;


