export interface AuthUser {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  role: 'student' | 'parent' | 'teacher';
  linkedAccounts?: string[];
  rollNumber?: number | null;
}

export interface ActivityData {
  date: string;
  startTime: string;
  endTime: string;
  category: string;
  subject?: string;
  description?: string;
  qualityRating?: number;
  moodRating?: string;
  linkedAssignmentId?: string;
}

export interface GradeData {
  studentUserId: string;
  teacherUserId: string;
  testId: string;
  testName: string;
  testDate: string;
  subject: string;
  testType: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade?: string;
  teacherComments?: string;
}

export interface AssignmentData {
  teacherUserId: string;
  subject: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedStudentIds: string[];
  maxMarks?: number;
  submissionFormat?: string;
}

export interface TestData {
  testId: string;
  testName: string;
  subject: string;
  testType: string;
  maxMarks: number;
  testDate: string;
  instructions?: string;
  teacherUserId: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface PerformanceData {
  subject: string;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  lastGrade: string;
}
