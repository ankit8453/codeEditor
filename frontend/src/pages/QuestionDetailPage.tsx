import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  Tabs,
  Tab,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { ArrowBack, PlayArrow, Send } from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`question-tabpanel-${index}`}
      aria-labelledby={`question-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

const QuestionDetailPage: React.FC = () => {
  const { questionId } = useParams<{ questionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [tabValue, setTabValue] = useState(0);
  const [code, setCode] = useState(`// Write your solution here
function solution(nums, target) {
    // Your code here
    return [];
}`);

  // Mock question data - replace with actual API call
  const question = {
    id: questionId || '1',
    title: 'Two Sum',
    difficulty: 'EASY',
    category: 'Arrays',
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    tags: ['Array', 'Hash Table']
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRunCode = () => {
    // TODO: Implement code execution
    console.log('Running code:', code);
  };

  const handleSubmitCode = () => {
    // TODO: Implement code submission
    console.log('Submitting code:', code);
  };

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

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/questions')}
          sx={{ mb: 2 }}
        >
          Back to Questions
        </Button>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {question.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}>
              <Chip
                label={question.difficulty}
                color={getDifficultyColor(question.difficulty) as any}
                size="small"
              />
              <Chip label={question.category} variant="outlined" size="small" />
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<PlayArrow />}
              onClick={handleRunCode}
            >
              Run Code
            </Button>
            <Button
              variant="contained"
              startIcon={<Send />}
              onClick={handleSubmitCode}
            >
              Submit
            </Button>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Question Details */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 'fit-content' }}>
            <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
              <Tab label="Description" />
              <Tab label="Examples" />
              <Tab label="Constraints" />
            </Tabs>
            
            <Divider sx={{ mb: 2 }} />

            <TabPanel value={tabValue} index={0}>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                {question.description}
              </Typography>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              {question.examples.map((example, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Example {index + 1}:
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2" component="div">
                      <strong>Input:</strong> {example.input}
                    </Typography>
                    <Typography variant="body2" component="div">
                      <strong>Output:</strong> {example.output}
                    </Typography>
                    {example.explanation && (
                      <Typography variant="body2" component="div" sx={{ mt: 1 }}>
                        <strong>Explanation:</strong> {example.explanation}
                      </Typography>
                    )}
                  </Paper>
                </Box>
              ))}
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Typography variant="subtitle2" gutterBottom>
                Constraints:
              </Typography>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {question.constraints.map((constraint, index) => (
                  <li key={index}>
                    <Typography variant="body2">{constraint}</Typography>
                  </li>
                ))}
              </ul>
            </TabPanel>
          </Paper>
        </Grid>

        {/* Code Editor */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Code Editor
            </Typography>
            
            {/* Language Selector */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Language: JavaScript (Node.js)
              </Typography>
            </Box>

            {/* Code Editor Placeholder */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: 'grey.900',
                color: 'white',
                fontFamily: 'monospace',
                fontSize: '14px',
                minHeight: '400px',
                whiteSpace: 'pre-wrap',
                overflow: 'auto'
              }}
            >
              {code}
            </Paper>

            {/* TODO: Replace with actual Monaco Editor */}
            <Alert severity="info" sx={{ mt: 2 }}>
              Code editor integration coming soon! This will include syntax highlighting, 
              autocomplete, and real-time code execution.
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default QuestionDetailPage;
