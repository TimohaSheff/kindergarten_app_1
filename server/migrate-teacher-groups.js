const { sequelize, Group, User, TeacherGroup } = require('./models');
const logger = require('./utils/logger');

async function migrateTeacherGroups() {
  const transaction = await sequelize.transaction();
  
  try {
    logger.info('Начинаем миграцию данных учителей групп...');
    
    // Получаем все группы с teacher_id
    const groups = await Group.findAll({
      where: {
        teacher_id: {
          [sequelize.Op.ne]: null
        }
      },
      transaction
    });
    
    logger.info(`Найдено ${groups.length} групп с teacher_id`);
    
    for (const group of groups) {
      let teacherIds = [];
      
      // Преобразуем teacher_id в массив чисел
      if (Array.isArray(group.teacher_id)) {
        teacherIds = group.teacher_id.map(Number).filter(id => !isNaN(id));
      } else if (typeof group.teacher_id === 'string') {
        // Обрабатываем PostgreSQL array строку
        teacherIds = group.teacher_id
          .replace(/[{}"\s]/g, '') // Удаляем {}, кавычки и пробелы
          .split(',')
          .map(Number)
          .filter(id => !isNaN(id));
      } else if (group.teacher_id) {
        teacherIds = [Number(group.teacher_id)];
      }
      
      if (teacherIds.length > 0) {
        logger.info(`Обрабатываем группу ${group.group_id} с учителями: ${teacherIds.join(', ')}`);
        
        // Проверяем существование учителей
        const teachers = await User.findAll({
          where: {
            user_id: teacherIds,
            role: 'teacher'
          },
          transaction
        });
        
        const validTeacherIds = teachers.map(t => t.user_id);
        
        // Создаем записи в таблице TeacherGroup
        const teacherGroupRecords = validTeacherIds.map(teacherId => ({
          user_id: teacherId,
          group_id: group.group_id
        }));
        
        if (teacherGroupRecords.length > 0) {
          await TeacherGroup.bulkCreate(teacherGroupRecords, { 
            transaction,
            ignoreDuplicates: true 
          });
          
          logger.info(`Создано ${teacherGroupRecords.length} записей для группы ${group.group_id}`);
        }
      }
    }
    
    // Удаляем поле teacher_id из таблицы groups
    await sequelize.query('ALTER TABLE groups DROP COLUMN IF EXISTS teacher_id', { transaction });
    
    await transaction.commit();
    logger.info('Миграция успешно завершена!');
    
  } catch (error) {
    await transaction.rollback();
    logger.error('Ошибка при миграции:', error);
    throw error;
  }
}

// Запуск миграции
if (require.main === module) {
  migrateTeacherGroups()
    .then(() => {
      console.log('Миграция завершена успешно');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Ошибка при миграции:', error);
      process.exit(1);
    });
}

module.exports = { migrateTeacherGroups };
