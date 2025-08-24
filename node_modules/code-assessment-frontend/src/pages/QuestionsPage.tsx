import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Skeleton,
} from '@mui/material';
import { Code, TrendingUp, Schedule } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface Question {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  category: string;
  acceptanceRate: number;
  estimatedTime: number;
  tags: string[];
}

const QuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Mock data - replace with actual API call
  const mockQuestions: Question[] = [
    {
      id: '1',
      title: 'Two Sum',
      difficulty: 'EASY',
      category: 'Arrays',
      acceptanceRate: 85,
      estimatedTime: 15,
      tags: ['Array', 'Hash Table'],
    },
    {
      id: '2',
      title: 'Add Two Numbers',
      difficulty: 'MEDIUM',
      category: 'Linked Lists',
      acceptanceRate: 72,
      estimatedTime: 25,
      tags: ['Linked List', 'Math'],
    },
    {
      id: '3',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'MEDIUM',
      category: 'Strings',
      acceptanceRate: 68,
      estimatedTime: 30,
      tags: ['String', 'Sliding Window'],
    },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'success';
      case 'MEDIUM':
        return 'warning';
      case 'HARD':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredQuestions = mockQuestions.filter((question) => {
    const matchesSearch = question.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'ALL' || question.difficulty === difficultyFilter;
    const matchesCategory = categoryFilter === 'ALL' || question.category === categoryFilter;
    
    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  const handleQuestionClick = (questionId: string) => {
    navigate(`/questions/${questionId}`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Coding Questions
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Practice coding problems to improve your skills
        </Typography>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search questions"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="e.g., Two Sum, Arrays..."
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={difficultyFilter}
                label="Difficulty"
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Difficulties</MenuItem>
                <MenuItem value="EASY">Easy</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HARD">Hard</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Categories</MenuItem>
                <MenuItem value="Arrays">Arrays</MenuItem>
                <MenuItem value="Strings">Strings</MenuItem>
                <MenuItem value="Linked Lists">Linked Lists</MenuItem>
                <MenuItem value="Trees">Trees</MenuItem>
                <MenuItem value="Graphs">Graphs</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {/* Questions List */}
      <Grid container spacing={3}>
        {filteredQuestions.map((question) => (
          <Grid item xs={12} key={question.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" component="h2" sx={{ cursor: 'pointer' }} onClick={() => handleQuestionClick(question.id)}>
                    {question.title}
                  </Typography>
                  <Chip
                    label={question.difficulty}
                    color={getDifficultyColor(question.difficulty) as any}
                    size="small"
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {question.category}
                </Typography>

                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                  {question.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" variant="outlined" />
                  ))}
                </Box>

                <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TrendingUp fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {question.acceptanceRate}% acceptance
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Schedule fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {question.estimatedTime} min
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
              
              <CardActions>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Code />}
                  onClick={() => handleQuestionClick(question.id)}
                >
                  Solve
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {filteredQuestions.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={Math.ceil(filteredQuestions.length / 10)}
            page={currentPage}
            onChange={(_, page) => setCurrentPage(page)}
            color="primary"
          />
        </Box>
      )}

      {/* Empty State */}
      {filteredQuestions.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No questions found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your search criteria or filters
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default QuestionsPage;
