// User Types
export interface IUser {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IUserCreate {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
}

export interface IUserUpdate {
  firstName?: string;
  lastName?: string;
  avatar?: string;
  bio?: string;
  isActive?: boolean;
}

export interface IUserLogin {
  email: string;
  password: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  TEST_TAKER = 'TEST_TAKER'
}

// Question Types
export interface IQuestion {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  timeLimit: number;
  memoryLimit: number;
  sampleInput?: string;
  sampleOutput?: string;
  constraints?: string;
  isActive: boolean;
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator?: IUser;
  testCases?: ITestCase[];
  tags?: IQuestionTag[];
}

export interface IQuestionCreate {
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  timeLimit: number;
  memoryLimit: number;
  sampleInput?: string;
  sampleOutput?: string;
  constraints?: string;
  isPublic?: boolean;
  testCases?: ITestCaseCreate[];
  tags?: string[];
}

export interface IQuestionUpdate extends Partial<IQuestionCreate> {
  isActive?: boolean;
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

// Test Case Types
export interface ITestCase {
  id: string;
  questionId: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITestCaseCreate {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  weight?: number;
  order: number;
}

// Question Tags
export interface IQuestionTag {
  id: string;
  questionId: string;
  tag: string;
  createdAt: string;
}

// Submission Types
export interface ISubmission {
  id: string;
  userId: string;
  questionId: string;
  code: string;
  language: ProgrammingLanguage;
  status: SubmissionStatus;
  score?: number;
  executionTime?: number;
  memoryUsed?: number;
  errorMessage?: string;
  submittedAt: string;
  user?: IUser;
  question?: IQuestion;
  testResults?: ITestResult[];
}

export interface ISubmissionCreate {
  questionId: string;
  code: string;
  language: ProgrammingLanguage;
}

export enum ProgrammingLanguage {
  JAVASCRIPT = 'JAVASCRIPT',
  PYTHON = 'PYTHON',
  JAVA = 'JAVA',
  CPP = 'CPP',
  CSHARP = 'CSHARP',
  GO = 'GO',
  RUST = 'RUST',
  SWIFT = 'SWIFT',
  KOTLIN = 'KOTLIN',
  PHP = 'PHP'
}

export enum SubmissionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  ACCEPTED = 'ACCEPTED',
  WRONG_ANSWER = 'WRONG_ANSWER',
  TIME_LIMIT_EXCEEDED = 'TIME_LIMIT_EXCEEDED',
  MEMORY_LIMIT_EXCEEDED = 'MEMORY_LIMIT_EXCEEDED',
  RUNTIME_ERROR = 'RUNTIME_ERROR',
  COMPILATION_ERROR = 'COMPILATION_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

// Test Result Types
export interface ITestResult {
  id: string;
  submissionId: string;
  testCaseId: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status: TestResultStatus;
  executionTime?: number;
  memoryUsed?: number;
  errorMessage?: string;
  createdAt: string;
}

export enum TestResultStatus {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  TIMEOUT = 'TIMEOUT',
  MEMORY_EXCEEDED = 'MEMORY_EXCEEDED',
  RUNTIME_ERROR = 'RUNTIME_ERROR',
  COMPILATION_ERROR = 'COMPILATION_ERROR'
}

// User Progress Types
export interface IUserProgress {
  id: string;
  userId: string;
  questionId: string;
  status: ProgressStatus;
  bestScore?: number;
  attempts: number;
  solvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export enum ProgressStatus {
  NOT_ATTEMPTED = 'NOT_ATTEMPTED',
  ATTEMPTED = 'ATTEMPTED',
  SOLVED = 'SOLVED',
  PARTIALLY_SOLVED = 'PARTIALLY_SOLVED'
}

// Category Types
export interface ICategory {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface IApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: IPagination;
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Code Execution Types
export interface ICodeExecutionRequest {
  code: string;
  language: ProgrammingLanguage;
  input?: string;
  timeLimit?: number;
  memoryLimit?: number;
}

export interface ICodeExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  executionTime: number;
  memoryUsed: number;
  status: SubmissionStatus;
}

// Filter and Query Types
export interface IQuestionFilters {
  difficulty?: Difficulty;
  category?: string;
  isPublic?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface IUserFilters {
  role?: UserRole;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

// Form Types
export interface ILoginForm {
  email: string;
  password: string;
}

export interface IRegisterForm {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
}

export interface IChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// UI State Types
export interface IAuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface IUIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  notifications: INotification[];
}

export interface INotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  title?: string;
  duration?: number;
}

// Code Editor Types
export interface ICodeEditorState {
  code: string;
  language: ProgrammingLanguage;
  theme: string;
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
}

// Dashboard Types
export interface IDashboardStats {
  totalUsers: number;
  totalQuestions: number;
  totalSubmissions: number;
  activeUsers: number;
  questionsByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  submissionsByStatus: Record<SubmissionStatus, number>;
}

// Search and Filter Types
export interface ISearchFilters {
  query: string;
  difficulty?: Difficulty[];
  category?: string[];
  status?: ProgressStatus[];
  language?: ProgrammingLanguage[];
  dateRange?: {
    start: string;
    end: string;
  };
}
