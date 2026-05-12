import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Checkbox,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useSnackbar } from '../../hooks/useSnackbar';
import api from '../../api/api';

const AttendanceTable = ({ groupName, selectedDate }) => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [children, setChildren] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [dirtyCells, setDirtyCells] = useState({});
  const [saving, setSaving] = useState(false);
  // Доверяем выбранную дату родителю, не держим локальную копию
  const [groupId, setGroupId] = useState(null);

  // Получаем дни месяца
  const daysInMonth = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth() + 1,
    0
  ).getDate();

  // Создаем массив всех дней месяца
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Утилита форматирования даты без использования toISOString,
  // чтобы избежать сдвига по часовым поясам
  const formatDate = (year, monthIndex, day) => {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  // Получаем id группы по её названию
  useEffect(() => {
    const fetchGroupId = async () => {
      try {
        const response = await api.groups.getAll();
        console.log('Получены группы:', response);
        
        // Проверяем формат ответа и получаем массив групп
        const groups = Array.isArray(response) ? 
          response : 
          (response?.data || []);
        
        const group = groups.find(g => g.group_name === groupName || g.name === groupName);
        
        if (group) {
          console.log('Найдена группа:', group);
          setGroupId(group.group_id || group.id);
        } else {
          console.log('Группа не найдена:', { groupName, groups });
        }
      } catch (error) {
        console.error('Ошибка при получении ID группы:', error);
      }
    };

    if (groupName) {
      fetchGroupId();
    }
  }, [groupName]);

  useEffect(() => {
    const fetchChildren = async () => {
      try {
        console.log('Запрос детей для группы:', groupId);
        const response = await api.children.getAll({ group_id: groupId });
        console.log('Получены данные детей:', response);
        
        // Проверяем и обрабатываем ответ
        const childrenData = Array.isArray(response) ? 
          response : 
          (response?.data || []);
        
        // Нормализуем данные детей
        const normalizedChildren = childrenData.map(child => ({
          id: child.child_id, // Всегда используем child_id
          name: child.name || child.full_name || `${child.first_name} ${child.last_name}`.trim(),
          group_id: child.group_id
        }));
        
        console.log('Загружено детей:', normalizedChildren.length);
        setChildren(normalizedChildren);
      } catch (error) {
        console.error('Ошибка при загрузке списка детей:', error);
        setError('Ошибка при загрузке списка детей');
      }
    };

    if (groupId) {
      fetchChildren();
    }
  }, [groupId]);

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!groupId) {
        console.log('ID группы не определен');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const now = selectedDate;
        const year = now.getFullYear();
        const month = now.getMonth();
        const formattedStartDate = formatDate(year, month, 1);
        const formattedEndDate = formatDate(
          year,
          month,
          new Date(year, month + 1, 0).getDate()
        );

        console.log('Запрос посещаемости с параметрами:', {
          groupId,
          startDate: formattedStartDate,
          endDate: formattedEndDate
        });

        const response = await api.attendance.getGroupAttendance(
          groupId,
          formattedStartDate,
          formattedEndDate
        );

        console.log('Получены данные посещаемости:', response?.length || 0, 'записей');

        // Преобразуем данные в формат { childId: { day: isPresent } }
        const attendanceMap = {};
        
        const attendanceData = Array.isArray(response) ? response : [];

        attendanceData.forEach((record, index) => {
          const childId = String(record.child_id); // Всегда используем child_id
          // Избегаем смещения часовых поясов, парсим день напрямую из YYYY-MM-DD
          let day;
          if (typeof record.date === 'string' && record.date.includes('-')) {
            const parts = record.date.split('-');
            day = parseInt(parts[2], 10);
          } else {
            const date = new Date(record.date);
            day = date.getDate();
          }
          
          if (!attendanceMap[childId]) {
            attendanceMap[childId] = {};
          }
          
          attendanceMap[childId][day] = record.is_present === true;
        });

        console.log('Обработано детей с данными посещаемости:', Object.keys(attendanceMap).length);
        setAttendance(attendanceMap);
        setError(null);
      } catch (error) {
        console.error('Ошибка при загрузке посещаемости:', error);
        setError('Ошибка при получении данных посещаемости');
      } finally {
        setLoading(false);
      }
    };

    if (groupId) {
      fetchAttendance();
    }
  }, [groupId, selectedDate]);

  // Локальное изменение отметки посещаемости (без немедленного запроса к серверу)
  const handleAttendanceChange = (childId, day, isPresent) => {
    // Обновляем локальное состояние посещаемости
    setAttendance(prev => {
      const newState = { ...prev };
      const childKey = String(childId);
      if (!newState[childKey]) {
        newState[childKey] = {};
      }
      newState[childKey][day] = !isPresent;
      return newState;
    });

    // Помечаем ячейку как изменённую
    setDirtyCells(prev => {
      const next = { ...prev };
      const childKey = String(childId);
      const childDirty = { ...(next[childKey] || {}) };
      childDirty[day] = true;
      next[childKey] = childDirty;
      return next;
    });
  };

  // Сохранение всех изменённых ячеек на сервер
  const handleSave = async () => {
    if (!Object.keys(dirtyCells).length) return;

    try {
      setSaving(true);

      const year = selectedDate.getFullYear();
      const month = selectedDate.getMonth();

      const tasks = [];

      Object.entries(dirtyCells).forEach(([childId, daysMap]) => {
        Object.keys(daysMap).forEach(dayStr => {
          const day = Number(dayStr);
          const isPresent = !!attendance[String(childId)]?.[day];
          const dateStr = formatDate(year, month, day);

          tasks.push(
            api.attendance.markAttendance({
              child_id: Number(childId),
              date: dateStr,
              is_present: isPresent,
              group_name: groupName
            })
          );
        });
      });

      await Promise.all(tasks);

      setDirtyCells({});

      showSnackbar({
        message: 'Посещаемость успешно сохранена',
        severity: 'success'
      });
    } catch (error) {
      console.error('Ошибка при сохранении посещаемости:', error);
      showSnackbar({
        message: 'Ошибка при сохранении посещаемости',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  // Вспомогательные функции
  const isWeekend = (day) => {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    return date.getDay() === 0 || date.getDay() === 6;
  };

  const getDayName = (day) => {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    const dayNames = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    return dayNames[date.getDay()];
  };

  const isFutureDate = (day) => {
    const checkDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Для тестирования: если мы смотрим на 2025 год, считаем все даты прошедшими
    if (selectedDate.getFullYear() === 2025) {
      return false;
    }
    
    return checkDate > today;
  };

  // Проверяем, может ли пользователь редактировать посещаемость
  const canEditAttendance = ['admin', 'teacher'].includes(user?.role);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  if (!children.length) {
    return (
      <Alert severity="info" sx={{ mb: 3 }}>
        В выбранной группе нет детей
      </Alert>
    );
  }

  return (
    <Box>
      {canEditAttendance && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
          <Button
            variant="contained"
            size="small"
            onClick={handleSave}
            disabled={saving || !Object.keys(dirtyCells).length}
            startIcon={null}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            {saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </Box>
      )}
      <TableContainer component={Paper} sx={{ 
        maxHeight: 'calc(100vh - 300px)', 
        overflow: 'auto',
        '& .MuiTable-root': {
          borderCollapse: 'separate',
          borderSpacing: 0,
        }
      }}>
        <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell 
              sx={{ 
                fontWeight: 'bold', 
                width: '200px',
                minWidth: '200px',
                maxWidth: '200px',
                bgcolor: 'background.paper',
                position: 'sticky',
                left: 0,
                zIndex: 3,
                borderRight: '1px solid rgba(224, 224, 224, 1)'
              }}
            >
              ФИО ребенка
            </TableCell>
            {days.map(day => (
              <TableCell
                key={day}
                align="center"
                sx={{
                  width: '50px',
                  minWidth: '50px',
                  maxWidth: '50px',
                  bgcolor: isWeekend(day) ? 'grey.100' : 'background.paper',
                  fontWeight: 'bold',
                  p: 1
                }}
              >
                <Box>
                  <Typography variant="caption" display="block" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                    {getDayName(day)}
                  </Typography>
                  <Typography variant="body2">
                    {day}
                  </Typography>
                </Box>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {children.map(child => (
            <TableRow key={child.id}>
              <TableCell 
                component="th" 
                scope="row" 
                sx={{ 
                  bgcolor: 'background.paper',
                  position: 'sticky',
                  left: 0,
                  zIndex: 2,
                  borderRight: '1px solid rgba(224, 224, 224, 1)'
                }}
              >
                {child.name}
              </TableCell>
              {days.map(day => {
                const isWeekendDay = isWeekend(day);
                const isPresent = !!attendance[child.id]?.[day];
                const isFutureDay = isFutureDate(day);
                


                return (
                  <TableCell
                    key={day}
                    align="center"
                    sx={{
                      width: '50px',
                      minWidth: '50px',
                      maxWidth: '50px',
                      bgcolor: isWeekendDay ? 'grey.100' : isFutureDay ? 'rgba(0, 0, 0, 0.04)' : 'inherit',
                      cursor: canEditAttendance && !isWeekendDay ? 'pointer' : 'not-allowed',
                      p: 0,
                      '& .MuiCheckbox-root': {
                        p: 0.5
                      }
                    }}
                    onClick={() =>
                      canEditAttendance &&
                      !isWeekendDay &&
                      handleAttendanceChange(child.id, day, isPresent)
                    }
                  >
                    <Checkbox
                      checked={isPresent}
                      color="primary"
                      size="small"
                      disabled={!canEditAttendance || isWeekendDay}
                    />
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AttendanceTable; 