import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  CheckCircle,
  Cancel,
  Search,
  FilterList,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface Question {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  category: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  author: string;
  createdAt: string;
  submissions: number;
  acceptanceRate: number;
}

const AdminQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  // Mock questions data - replace with actual API call
  const mockQuestions: Question[] = [
    {
      id: '1',
      title: 'Two Sum',
      difficulty: 'EASY',
      category: 'Arrays',
      status: 'PUBLISHED',
      author: 'Admin User',
      createdAt: '2024-01-15',
      submissions: 156,
      acceptanceRate: 85,
    },
    {
      id: '2',
      title: 'Add Two Numbers',
      difficulty: 'MEDIUM',
      category: 'Linked Lists',
      status: 'PUBLISHED',
      author: 'Admin User',
      createdAt: '2024-01-10',
      submissions: 89,
      acceptanceRate: 72,
    },
    {
      id: '3',
      title: 'Binary Tree Traversal',
      difficulty: 'MEDIUM',
      category: 'Trees',
      status: 'DRAFT',
      author: 'Admin User',
      createdAt: '2024-01-20',
      submissions: 0,
      acceptanceRate: 0,
    },
    {
      id: '4',
      title: 'Graph Shortest Path',
      difficulty: 'HARD',
      category: 'Graphs',
      status: 'DRAFT',
      author: 'Admin User',
      createdAt: '2024-01-18',
      submissions: 0,
      acceptanceRate: 0,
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return 'success';
      case 'DRAFT':
        return 'warning';
      case 'ARCHIVED':
        return 'default';
      default:
        return 'default';
    }
  };

  const filteredQuestions = mockQuestions.filter((question) => {
    const matchesSearch = question.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || question.status === statusFilter;
    const matchesDifficulty = difficultyFilter === 'ALL' || question.difficulty === difficultyFilter;
    
    return matchesSearch && matchesStatus && matchesDifficulty;
  });

  const handleCreateQuestion = () => {
    navigate('/admin/questions/new');
  };

  const handleEditQuestion = (question: Question) => {
    navigate(`/admin/questions/${question.id}/edit`);
  };

  const handleViewQuestion = (question: Question) => {
    navigate(`/questions/${question.id}`);
  };

  const handleDeleteQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    // TODO: Implement actual deletion
    console.log('Deleting question:', selectedQuestion?.id);
    setDeleteDialogOpen(false);
    setSelectedQuestion(null);
  };

  const handleStatusChange = (questionId: string, newStatus: string) => {
    // TODO: Implement status change
    console.log('Changing status for question', questionId, 'to', newStatus);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1">
            Manage Questions
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleCreateQuestion}
          >
            Create Question
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Create, edit, and manage coding questions
        </Typography>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search questions"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title..."
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="DRAFT">Draft</MenuItem>
                <MenuItem value="PUBLISHED">Published</MenuItem>
                <MenuItem value="ARCHIVED">Archived</MenuItem>
              </Select>
            </FormControl>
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
        </Grid>
      </Paper>

      {/* Questions Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Difficulty</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Submissions</TableCell>
              <TableCell>Acceptance Rate</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredQuestions.map((question) => (
              <TableRow key={question.id}>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {question.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={question.difficulty}
                    color={getDifficultyColor(question.difficulty) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>{question.category}</TableCell>
                <TableCell>
                  <Chip
                    label={question.status}
                    color={getStatusColor(question.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>{question.author}</TableCell>
                <TableCell>{question.createdAt}</TableCell>
                <TableCell>{question.submissions}</TableCell>
                <TableCell>
                  {question.submissions > 0 ? `${question.acceptanceRate}%` : 'N/A'}
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={() => handleViewQuestion(question)}
                      color="primary"
                    >
                      <Visibility />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleEditQuestion(question)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteQuestion(question)}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Empty State */}
      {filteredQuestions.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No questions found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your search criteria or create a new question
          </Typography>
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedQuestion?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminQuestionsPage;
