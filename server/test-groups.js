const { Group, User, TeacherGroup, sequelize } = require('./models');

async function testGroups() {
  try {
    console.log('Тестируем получение групп...');
    
    // Получаем все группы
    const groups = await Group.findAll({
      include: [
        {
          model: require('./models/Child'),
          as: 'children',
          attributes: ['child_id']
        }
      ]
    });
    
    console.log('Найдено групп:', groups.length);
    
    // Получаем связи учителей через модели
    const groupsWithTeachers = await Group.findAll({
      include: [
        {
          model: User,
          as: 'teachers',
          attributes: ['user_id', 'first_name', 'last_name'],
          through: { attributes: [] }
        }
      ]
    });
    
    console.log('Найдено групп с учителями:', groupsWithTeachers.length);
    
    // Создаем мапу учителей по группам
    const teachersByGroup = {};
    groupsWithTeachers.forEach(group => {
      if (group.teachers && Array.isArray(group.teachers)) {
        teachersByGroup[group.group_id] = group.teachers.map(teacher => ({
          id: teacher.user_id,
          name: `${teacher.first_name} ${teacher.last_name}`
        }));
      }
    });
    
    // Форматируем ответ
    const formattedGroups = groups.map(group => ({
      group_id: group.group_id,
      group_name: group.group_name,
      age_range: group.age_range,
      children_count: group.children ? group.children.length : 0,
      teachers: teachersByGroup[group.group_id] || []
    }));
    
    console.log('Отформатированные группы:', formattedGroups);
    
  } catch (error) {
    console.error('Ошибка:', error);
  } finally {
    await sequelize.close();
  }
}

testGroups();
