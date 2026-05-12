const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Модель соответствия воспитателей и групп без автоинкрементного id.
// В таблице существуют только поля user_id и group_id, которые образуют составной первичный ключ.
const TeacherGroup = sequelize.define('TeacherGroup', {
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },
    group_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: {
            model: 'groups',
            key: 'group_id'
        }
    }
}, {
    tableName: 'group_teachers',
    timestamps: false
});

module.exports = TeacherGroup;