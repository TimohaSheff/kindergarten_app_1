import React, { useEffect, useMemo, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Select, MenuItem, FormControl, InputLabel, Table, TableHead, TableRow, TableCell, TableBody, Divider, Alert, Button } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api/api';

const months = [
  'Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'
];

const Finance = () => {
  const { user } = useAuth();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [selectedParentId, setSelectedParentId] = useState(null);
  const [groups, setGroups] = useState([]); // [{group_id, group_name, children: [{child_id, child_name, parent:{user_id,...}}]}]
  const [selectedGroupId, setSelectedGroupId] = useState(''); // string id; 'none' for null
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [parentChildren, setParentChildren] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const yearsOptions = useMemo(() => {
    const now = new Date().getFullYear();
    return [now - 1, now, now + 1];
  }, []);

  const loadGroups = async () => {
    try {
      if (user?.role === 'admin') {
        const response = await apiRequest('/finance/parents');
        const groupsResp = (response.groups || []).map(g => ({
          ...g,
          _value: (g.group_id ?? 'none').toString()
        }));
        setGroups(groupsResp);
        const firstGroup = groupsResp[0];
        const firstChild = firstGroup?.children?.[0];
        setSelectedGroupId(firstGroup?._value || '');
        setSelectedChildId(firstChild ? String(firstChild.child_id) : '');
        const parentId = firstChild?.parent?.user_id || null;
        if (parentId) setSelectedParentId(parentId);
      } else if (user?.role === 'teacher') {
        const resp = await api.groups.getAll();
        const allGroups = Array.isArray(resp.data) ? resp.data : resp;
        const teacherId = String(user.user_id || user.id);
        const myGroup = (allGroups || []).find(g => Array.isArray(g.teachers) && g.teachers.some(t => String(t.user_id || t.id) === teacherId));
        if (myGroup) {
          const childrenResp = await api.children.getAll({ group_id: Number(myGroup.group_id || myGroup.id) });
          const kidsSrc = childrenResp.data || childrenResp || [];
          const kids = kidsSrc.map(c => ({
            child_id: String(c.child_id || c.id),
            child_name: c.name,
            parent: { 
              user_id: String(c.parent_id), 
              first_name: c.parent?.first_name || undefined,
              last_name: c.parent?.last_name || undefined,
              name: c.parent?.name || `${c.parent?.first_name || ''} ${c.parent?.last_name || ''}`.trim()
            }
          }));
          const groupsResp = [{ group_id: String(myGroup.group_id || myGroup.id), group_name: myGroup.group_name || myGroup.name, _value: String(myGroup.group_id || myGroup.id), children: kids }];
          setGroups(groupsResp);
          const firstChild = kids[0];
          setSelectedGroupId(groupsResp[0]._value);
          setSelectedChildId(firstChild ? firstChild.child_id : '');
          setSelectedParentId(firstChild?.parent?.user_id ?? null);
        } else {
          setGroups([]);
          setSelectedChildId('');
        }
      } else if (user?.role === 'parent') {
        const resp = await api.children.getAll();
        const kids = (resp.data || resp || []).map(c => ({ id: String(c.child_id || c.id), name: c.name }));
        setParentChildren(kids);
        if (kids.length) setSelectedChildId(kids[0].id);
      }
    } catch (e) {
      console.error('Ошибка загрузки списка родителей:', e);
    }
  };

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      if (!user) return;
      if (user.role === 'parent' || user.role === 'admin') {
        const params = { year, month };
        if (user.role === 'admin' && selectedParentId) {
          params.parent_id = selectedParentId;
        }
        if (selectedChildId) params.child_id = selectedChildId;
        const resp = await apiGetParentMonthly(year, month, params);
        setData(resp);
      } else if (user.role === 'teacher') {
        // Для воспитателя используем спец. эндпоинт сводки по группе и
        // трансформируем данные по выбранному ребёнку в формат, который уже
        // рендерит текущая страница.
        if (!groups.length || !selectedChildId) {
          setData(null);
          return;
        }
        const groupId = Number(groups[0]?._value || groups[0]?.group_id || selectedGroupId);
        const teacherResp = await apiRequest(`/finance/teacher/group/${groupId}/monthly`, { year, month });
        const childRow = (teacherResp?.children || []).find(c => String(c.child_id) === String(selectedChildId));
        if (!childRow) {
          setData(null);
          return;
        }
        const services = Array.isArray(childRow.services) ? childRow.services : [];
        const services_total = services.reduce((s, x) => s + Number(x.amount || 0), 0);
        const transformed = {
          year: teacherResp.year || year,
          month: teacherResp.month || month,
          children: [{ child_id: childRow.child_id, name: childRow.name }],
          base: childRow.base || { count: 0, price: 0, amount: 0 },
          services,
          services_total,
          benefits: [],
          subtotal: (childRow.subtotal != null ? childRow.subtotal : (Number(childRow.base?.amount||0) + services_total)),
          total_discount: 0,
          total: (childRow.subtotal != null ? childRow.subtotal : (Number(childRow.base?.amount||0) + services_total))
        };
        setData(transformed);
      }
    } catch (e) {
      console.error('Ошибка загрузки финансов:', e);
      setError(e.message || 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  const apiGetParentMonthly = async (y, m, params = {}) => {
    const response = await apiRequest(`/finance/parent/monthly`, { year: y, month: m, ...params });
    return response;
  };

  const apiRequest = async (path, params) => {
    const res = await (await import('../utils/axios')).default.get(path, { params });
    return res.data;
  };

  useEffect(() => {
    if (user) {
      loadGroups();
    }
  }, [user]);

  // При смене группы сбрасываем ребёнка и родителя (для админа)
  useEffect(() => {
    if (user?.role === 'admin' && selectedGroupId && groups.length) {
      const group = groups.find(g => g._value === selectedGroupId);
      const child = group?.children?.[0];
      setSelectedChildId(child?.child_id ?? null);
      setSelectedParentId(child?.parent?.user_id ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGroupId]);

  // При смене ребёнка обновляем выбранного родителя (для админа/воспитателя)
  useEffect(() => {
    if ((user?.role === 'admin' || user?.role === 'teacher') && selectedChildId && groups.length) {
      for (const g of groups) {
        const ch = (g.children || []).find(c => c.child_id === selectedChildId);
        if (ch) {
          setSelectedParentId(ch.parent?.user_id || null);
          break;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChildId]);

  useEffect(() => {
    if (
      (user?.role === 'admin' && selectedParentId) ||
      user?.role === 'parent' ||
      (user?.role === 'teacher' && (selectedParentId || selectedChildId))
    ) {
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, selectedParentId, selectedChildId]);

  return (
    <Box p={3} sx={{ background: 'linear-gradient(180deg, #f7faff 0%, #f2f6ff 100%)', minHeight: '100%' }}>
      <Grid container spacing={2} alignItems="center" mb={3}>
        {(user?.role === 'admin' || user?.role === 'teacher' || (user?.role === 'parent' && parentChildren.length > 1)) && (
          <>
            {user?.role === 'admin' && (
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel id="group-label">Группа</InputLabel>
                  <Select
                    labelId="group-label"
                    label="Группа"
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                  >
                    {(groups || []).map(g => (
                      <MenuItem key={`group_${g._value}`} value={g._value}>
                        {g.group_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel id="child-label">Ребёнок</InputLabel>
                <Select
                  labelId="child-label"
                  label="Ребёнок"
                  value={selectedChildId ?? ''}
                  onChange={(e) => setSelectedChildId(e.target.value)}
                >
                  {(user?.role === 'admin' 
                      ? (groups.find(g => g._value === selectedGroupId)?.children || [])
                      : user?.role === 'teacher'
                        ? (groups?.[0]?.children || [])
                        : parentChildren
                    ).map(ch => (
                    <MenuItem key={`child_${ch.child_id || ch.id}`} value={ch.child_id || ch.id}>
                      <Box>
                        <Typography variant="body1">Ребёнок: {ch.child_name || ch.name}</Typography>
                        {ch.parent && (
                          <Typography variant="body2" color="text.secondary">
                            Родитель: {ch.parent.name || `${ch.parent.last_name || ''} ${ch.parent.first_name || ''}`.trim()}
                          </Typography>
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </>
        )}
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel id="year-label">Год</InputLabel>
            <Select labelId="year-label" label="Год" value={year} onChange={(e) => setYear(e.target.value)}>
              {yearsOptions.map(y => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel id="month-label">Месяц</InputLabel>
            <Select labelId="month-label" label="Месяц" value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((m, idx) => (
                <MenuItem key={idx+1} value={idx+1}>{m}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <Typography sx={{ px: 1, py: 0.5, color: 'text.secondary' }}>Загрузка...</Typography>}
      {user?.role === 'admin' && !selectedParentId && !loading && (
        <Alert severity="info">Выберите группу и ребёнка для просмотра финансовых данных</Alert>
      )}

      {!loading && data && (
        user?.role === 'parent' ||
        (user?.role === 'admin' && selectedParentId) ||
        (user?.role === 'teacher' && selectedChildId)
      ) && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card elevation={0} sx={{ background: 'transparent' }}>
              <CardContent sx={{ pb: 0 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  Финансовый расчёт
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  За {months[(data.month||month)-1]} {data.year||year}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Посещения детского сада</Typography>
                <Divider sx={{ my: 2 }} />
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Количество</TableCell>
                      <TableCell>Цена за 1</TableCell>
                      <TableCell>Сумма</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>{data.base?.count || 0}</TableCell>
                      <TableCell>{data.base?.price?.toFixed ? data.base.price.toFixed(2) : data.base?.price} ₽</TableCell>
                      <TableCell>{data.base?.amount?.toFixed ? data.base.amount.toFixed(2) : data.base?.amount} ₽</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Платные услуги</Typography>
                <Divider sx={{ my: 2 }} />
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Услуга</TableCell>
                      <TableCell>Кол-во</TableCell>
                      <TableCell>Цена за 1</TableCell>
                      <TableCell>Сумма</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(data.services || []).map(s => (
                      <TableRow key={s.service_id}>
                        <TableCell>{s.service_name}</TableCell>
                        <TableCell>{s.count}</TableCell>
                        <TableCell>{s.price?.toFixed ? s.price.toFixed(2) : s.price} ₽</TableCell>
                        <TableCell>{s.amount?.toFixed ? s.amount.toFixed(2) : s.amount} ₽</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3}><b>Итого по услугам</b></TableCell>
                      <TableCell><b>{data.services_total?.toFixed ? data.services_total.toFixed(2) : data.services_total} ₽</b></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Льготы</Typography>
                <Divider sx={{ my: 2 }} />
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Льгота</TableCell>
                      <TableCell>Тип</TableCell>
                      <TableCell>Значение</TableCell>
                      <TableCell>Сумма</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(data.benefits || []).map(b => (
                      <TableRow key={b.benefit_id}>
                        <TableCell>{b.name}</TableCell>
                        <TableCell>{b.type === 'percent' ? 'Процент' : 'Фиксированная'}</TableCell>
                        <TableCell>{b.type === 'percent' ? `${b.value}%` : `${b.value} ₽`}</TableCell>
                        <TableCell>{b.amount?.toFixed ? b.amount.toFixed(2) : b.amount} ₽</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3}><b>Итого льгот</b></TableCell>
                      <TableCell><b>{data.total_discount?.toFixed ? data.total_discount.toFixed(2) : data.total_discount} ₽</b></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Итог</Typography>
                <Divider sx={{ my: 2 }} />
                <Grid container>
                  <Grid item xs={12} md={4}>
                    <Typography>Подытог: {data.subtotal?.toFixed ? data.subtotal.toFixed(2) : data.subtotal} ₽</Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography>Скидка: {data.total_discount?.toFixed ? data.total_discount.toFixed(2) : data.total_discount} ₽</Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="h6">К оплате: {data.total?.toFixed ? data.total.toFixed(2) : data.total} ₽</Typography>
                  </Grid>
                </Grid>
                <Box mt={2} display="flex" justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    onClick={async () => {
                      try {
                        const params = { year, month };
                        if (user?.role === 'admin' && selectedParentId) params.parent_id = selectedParentId;
                        if (selectedChildId) params.child_id = selectedChildId;
                        const resp = await api.finance.downloadInvoice(params);
                        const blob = new Blob([resp.data], { type: 'application/pdf' });
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `invoice_${year}_${month}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        window.URL.revokeObjectURL(url);
                      } catch (e) {
                        console.error('Ошибка скачивания квитанции:', e);
                        alert(e.message || 'Не удалось скачать квитанцию');
                      }
                    }}
                  >
                    Скачать квитанцию (PDF)
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Finance;

