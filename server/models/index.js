const sequelize = require('../config/database');
const User = require('./User');
const Group = require('./Group');
const Child = require('./Child');
const Service = require('./Service');
const ServiceApplication = require('./ServiceApplication');
const Attendance = require('./Attendance');
const PaidAttendance = require('./PaidAttendance');
const ChildService = require('./ChildService');
const Schedule = require('./Schedule');
const Progress = require('./Progress');
const Recommendation = require('./Recommendation');
const TeacherGroup = require('./TeacherGroup');
const Benefit = require('./Benefit');
const ParentBenefit = require('./ParentBenefit');

// Определяем связи
User.hasMany(Child, {
    foreignKey: 'parent_id',
    as: 'children'
});

Child.belongsTo(User, {
    foreignKey: 'parent_id',
    as: 'parent'
});

Group.hasMany(Child, {
    foreignKey: 'group_id',
    as: 'children'
});

Child.belongsTo(Group, {
    foreignKey: 'group_id',
    as: 'group'
});

// Связь между Group и User через TeacherGroup
Group.belongsToMany(User, {
    through: TeacherGroup,
    foreignKey: 'group_id',
    otherKey: 'user_id',
    as: 'teachers'
});

User.belongsToMany(Group, {
    through: TeacherGroup,
    foreignKey: 'user_id',
    otherKey: 'group_id',
    as: 'teaching_groups'
});

// Связи для TeacherGroup
TeacherGroup.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'teacher'
});

TeacherGroup.belongsTo(Group, {
    foreignKey: 'group_id',
    as: 'group'
});

// Удалены старые псевдосвязи по массиву services

// Связи для заявок на услуги
ServiceApplication.belongsTo(Service, {
    foreignKey: 'service_id',
    as: 'service'
});

ServiceApplication.belongsTo(Child, {
    foreignKey: 'child_id',
    as: 'child'
});

Service.hasMany(ServiceApplication, {
    foreignKey: 'service_id',
    as: 'applications'
});

Child.hasMany(ServiceApplication, {
    foreignKey: 'child_id',
    as: 'service_applications'
});

// Связи для посещаемости
// Связь многие-ко-многим Child <-> Service через child_services
Child.belongsToMany(Service, {
    through: ChildService,
    foreignKey: 'child_id',
    otherKey: 'service_id',
    as: 'services_join'
});

Service.belongsToMany(Child, {
    through: ChildService,
    foreignKey: 'service_id',
    otherKey: 'child_id',
    as: 'children_join'
});
Attendance.belongsTo(Child, {
    foreignKey: 'child_id',
    as: 'child'
});

Child.hasMany(Attendance, {
    foreignKey: 'child_id',
    as: 'attendance_records'
});

// Связи для расписания
Schedule.belongsTo(Group, {
    foreignKey: 'group_id',
    as: 'group'
});

Group.hasMany(Schedule, {
    foreignKey: 'group_id',
    as: 'schedule_items'
});

// Связи для прогресса
Progress.belongsTo(Child, {
    foreignKey: 'child_id',
    as: 'child'
});

Child.hasMany(Progress, {
    foreignKey: 'child_id',
    as: 'progress_reports'
});

// Связи для рекомендаций
Recommendation.belongsTo(Child, {
    foreignKey: 'child_id',
    as: 'recommended_child'
});

Recommendation.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'creator'
});

Recommendation.belongsTo(User, {
    foreignKey: 'parent_id',
    as: 'recommendation_parent'
});

module.exports = {
    sequelize,
    User,
    Group,
    Child,
    Service,
    ServiceApplication,
    Attendance,
    PaidAttendance,
    ChildService,
    Schedule,
    Progress,
    Recommendation,
    TeacherGroup,
    Benefit,
    ParentBenefit
}; 