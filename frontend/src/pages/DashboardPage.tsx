import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Button,
} from '@mui/material';
import { useAuthStore } from '@/store/authStore';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome back, {user?.firstName || 'User'}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your coding assessments
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Submissions
              </Typography>
              <Typography variant="h3" color="primary">
                0
              </Typography>
              <Typography variant="body2" color="text.secondary">
                No submissions yet
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Questions Solved
              </Typography>
              <Typography variant="h3" color="success.main">
                0
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Start solving questions to see progress
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Success Rate
              </Typography>
              <Typography variant="h3" color="info.main">
                0%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Based on your submissions
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No recent activity
              </Typography>
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                href="/questions"
              >
                Browse Questions
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                fullWidth
                href="/questions"
              >
                Browse Questions
              </Button>
              <Button
                variant="outlined"
                fullWidth
                href="/profile"
              >
                View Profile
              </Button>
              {user?.role === 'ADMIN' && (
                <Button
                  variant="outlined"
                  fullWidth
                  href="/admin"
                >
                  Admin Panel
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;
