import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

const DOCS = [
  { slug: 'main-info', title: 'Основные сведения', fileName: 'Основные сведения.html' },
  { slug: 'structure', title: 'Структура и органы управления образовательной организацией', fileName: 'Структура и органы управления образовательной организацией.html' },
  { slug: 'education', title: 'Образование', fileName: 'Образование.html' },
  { slug: 'standards', title: 'Образовательные стандарты и требования', fileName: 'Образовательные стандарты и требования.html' },
  { slug: 'management', title: 'Руководство', fileName: 'Руководство.html' },
  { slug: 'staff', title: 'Педагогический состав', fileName: 'Педагогический состав.html' },
  { slug: 'equipment', title: 'Материально-техническое обеспечение и оснащенность образовательного процесса. Доступная среда', fileName: 'Материально-техническое обеспечение и оснащенность образовательного процесса. Доступная среда.html' },
  { slug: 'scholarships', title: 'Стипендии и меры поддержки обучающихся', fileName: 'Стипендии и меры поддержки обучающихся.html' },
  { slug: 'paid-services', title: 'Платные образовательные услуги', fileName: 'Платные образовательные услуги.html' },
  { slug: 'finance', title: 'Финансово-хозяйственная деятельность', fileName: 'Финансово-хозяйственная деятельность.html' },
  { slug: 'vacant-places', title: 'Вакантные места для приема (перевода) обучающихся', fileName: 'Вакантные места для приема (перевода) обучающихся.html' },
  { slug: 'international', title: 'Международное сотрудничество', fileName: 'Международное сотрудничество.html' },
  { slug: 'food', title: 'Организация питания в образовательной организации', fileName: 'Организация питания в образовательной организации.html' },
  { slug: 'documents', title: 'Документы', fileName: 'Документы.html' }
];

const Docs = () => {
  const navigate = useNavigate();
  const { docSlug } = useParams();

  const selectedDoc = DOCS.find((doc) => doc.slug === docSlug) || DOCS[0];
  const iframeSrc = `/docs/${encodeURIComponent(selectedDoc.fileName)}`;

  return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #F0F7FF 0%, #E6E9FF 100%)',
        minHeight: '100vh'
      }}
    >
      <Paper
        elevation={0}
        sx={{
          bgcolor: 'white',
          p: 2,
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: 0
        }}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{
            borderRadius: '12px',
            px: 3,
            py: 1.2
          }}
        >
          На главную
        </Button>
        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            startIcon={<DescriptionIcon />}
            onClick={() => navigate('/docs')}
            sx={{
              borderRadius: '12px',
              px: 3,
              py: 1.2,
              background: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)'
            }}
          >
            Документы
          </Button>
        </Stack>
      </Paper>

      <Container maxWidth="xl" sx={{ pb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4} lg={3}>
            <Card sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Разделы
                </Typography>
                <Stack spacing={1}>
                  {DOCS.map((doc) => (
                    <Button
                      key={doc.slug}
                      variant={doc.slug === selectedDoc.slug ? 'contained' : 'outlined'}
                      onClick={() => navigate(`/docs/${doc.slug}`)}
                      sx={{
                        justifyContent: 'flex-start',
                        textTransform: 'none',
                        borderRadius: 2
                      }}
                    >
                      {doc.title}
                    </Button>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8} lg={9}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardContent sx={{ p: 0 }}>
                <iframe
                  title={selectedDoc.title}
                  src={iframeSrc}
                  style={{
                    width: '100%',
                    height: 'calc(100vh - 190px)',
                    border: 0,
                    background: '#fff'
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Docs;
