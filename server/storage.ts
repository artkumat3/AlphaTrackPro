import { type User, type InsertUser, type Activity, type InsertActivity, 
         type Grade, type InsertGrade, type Assignment, type InsertAssignment,
         type Test, type InsertTest, type Communication, type InsertCommunication } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUserId(userId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  getAllUsers(): Promise<User[]>;
  
  // Activity management
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByStudent(studentUserId: string, date?: string): Promise<Activity[]>;
  updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | undefined>;
  deleteActivity(id: string): Promise<boolean>;
  
  // Grade management
  createGrade(grade: InsertGrade): Promise<Grade>;
  getGradesByStudent(studentUserId: string): Promise<Grade[]>;
  getGradesByTest(testId: string): Promise<Grade[]>;
  updateGrade(id: string, updates: Partial<Grade>): Promise<Grade | undefined>;
  
  // Assignment management
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  getAssignmentsByStudent(studentUserId: string): Promise<Assignment[]>;
  getAssignmentsByTeacher(teacherUserId: string): Promise<Assignment[]>;
  updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined>;
  getAllAssignments(): Promise<Assignment[]>;
  
  // Test management
  createTest(test: InsertTest): Promise<Test>;
  getTestsByTeacher(teacherUserId: string): Promise<Test[]>;
  getTestById(id: string): Promise<Test | undefined>;
  updateTest(id: string, updates: Partial<Test>): Promise<Test | undefined>;
  getAllTests(): Promise<Test[]>;
  
  // Communication management
  createCommunication(communication: InsertCommunication): Promise<Communication>;
  getCommunicationsByUser(userId: string): Promise<Communication[]>;
  markAsRead(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private activities: Map<string, Activity>;
  private grades: Map<string, Grade>;
  private assignments: Map<string, Assignment>;
  private tests: Map<string, Test>;
  private communications: Map<string, Communication>;

  constructor() {
    this.users = new Map();
    this.activities = new Map();
    this.grades = new Map();
    this.assignments = new Map();
    this.tests = new Map();
    this.communications = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample users
    const sampleUsers = [
      // Students
      { userId: "LFIS2024001", name: "Priya Sharma", email: "priya.sharma@lfismau.edu.in", password: "stud1234", role: "student", rollNumber: 15 },
      { userId: "LFIS2024002", name: "Rahul Kumar", email: "rahul.kumar@lfismau.edu.in", password: "stud1234", role: "student", rollNumber: 8 },
      { userId: "LFIS2024003", name: "Amit Gupta", email: "amit.gupta@lfismau.edu.in", password: "stud1234", role: "student", rollNumber: 5 },
      
      // Parents
      { userId: "PAR2024001", name: "Mr. Rakesh Sharma", email: "rakesh.sharma@gmail.com", password: "pare1234", role: "parent", linkedAccounts: ["LFIS2024001"] },
      { userId: "PAR2024002", name: "Mrs. Sunita Kumar", email: "sunita.kumar@gmail.com", password: "pare1234", role: "parent", linkedAccounts: ["LFIS2024002"] },
      
      // Teachers
      { userId: "TEA2024001", name: "Mrs. Priya Singh", email: "priya.singh@lfismau.edu.in", password: "teach123", role: "teacher" },
      { userId: "TEA2024002", name: "Mr. Ashok Kumar", email: "ashok.kumar@lfismau.edu.in", password: "teach123", role: "teacher" },
    ];

    sampleUsers.forEach(userData => {
      const user: User = {
        id: randomUUID(),
        userId: userData.userId,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        linkedAccounts: userData.linkedAccounts || [],
        isActive: true,
        rollNumber: userData.rollNumber || null,
        createdAt: new Date(),
        lastLogin: null,
      };
      this.users.set(user.id, user);
    });

    // Create sample tests
    const sampleTests = [
      { testId: "TEST2024001", testName: "Unit Test 2 - Trigonometry", subject: "Mathematics", testType: "Unit Test", maxMarks: 100, testDate: "2024-12-20", teacherUserId: "TEA2024001" },
      { testId: "TEST2024002", testName: "Physics Practical - Optics", subject: "Physics", testType: "Practical", maxMarks: 30, testDate: "2024-12-18", teacherUserId: "TEA2024002" },
    ];

    sampleTests.forEach(testData => {
      const test: Test = {
        id: randomUUID(),
        testId: testData.testId,
        testName: testData.testName,
        subject: testData.subject,
        testType: testData.testType,
        maxMarks: testData.maxMarks,
        testDate: testData.testDate,
        instructions: "Complete all questions. Show your work clearly.",
        teacherUserId: testData.teacherUserId,
        createdAt: new Date(),
      };
      this.tests.set(test.id, test);
    });

    // Create sample grades
    const sampleGrades = [
      { studentUserId: "LFIS2024001", teacherUserId: "TEA2024001", testId: "TEST2024001", testName: "Unit Test 2 - Trigonometry", testDate: "2024-12-20", subject: "Mathematics", testType: "Unit Test", marksObtained: 85, maxMarks: 100, percentage: 85, grade: "A", teacherComments: "Excellent work in trigonometry!" },
      { studentUserId: "LFIS2024001", teacherUserId: "TEA2024002", testId: "TEST2024002", testName: "Physics Practical - Optics", testDate: "2024-12-18", subject: "Physics", testType: "Practical", marksObtained: 22, maxMarks: 30, percentage: 73.33, grade: "B+", teacherComments: "Good practical skills" },
    ];

    sampleGrades.forEach(gradeData => {
      const grade: Grade = {
        id: randomUUID(),
        studentUserId: gradeData.studentUserId,
        teacherUserId: gradeData.teacherUserId,
        testId: gradeData.testId,
        testName: gradeData.testName,
        testDate: gradeData.testDate,
        subject: gradeData.subject,
        testType: gradeData.testType,
        marksObtained: gradeData.marksObtained,
        maxMarks: gradeData.maxMarks,
        percentage: gradeData.percentage,
        grade: gradeData.grade,
        teacherComments: gradeData.teacherComments,
        createdAt: new Date(),
      };
      this.grades.set(grade.id, grade);
    });

    // Create sample assignments
    const sampleAssignments = [
      { teacherUserId: "TEA2024002", subject: "Physics", title: "Wave Motion Problems", description: "Solve problems 1-15 from Chapter 12", dueDate: "2024-12-27", priority: "high", assignedStudentIds: ["LFIS2024001", "LFIS2024002", "LFIS2024003"], maxMarks: 50 },
      { teacherUserId: "TEA2024001", subject: "Mathematics", title: "Calculus Integration Practice", description: "Complete the integration worksheet", dueDate: "2024-12-30", priority: "medium", assignedStudentIds: ["LFIS2024001", "LFIS2024002"], maxMarks: 40 },
    ];

    sampleAssignments.forEach(assignmentData => {
      const assignment: Assignment = {
        id: randomUUID(),
        teacherUserId: assignmentData.teacherUserId,
        subject: assignmentData.subject,
        title: assignmentData.title,
        description: assignmentData.description,
        dueDate: assignmentData.dueDate,
        priority: assignmentData.priority,
        assignedStudentIds: assignmentData.assignedStudentIds,
        maxMarks: assignmentData.maxMarks,
        submissionFormat: "file",
        status: "active",
        createdAt: new Date(),
      };
      this.assignments.set(assignment.id, assignment);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUserId(userId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.userId === userId);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      email: insertUser.email ?? null,
      linkedAccounts: insertUser.linkedAccounts ?? [],
      isActive: insertUser.isActive ?? true,
      rollNumber: insertUser.rollNumber ?? null,
      id,
      createdAt: new Date(),
      lastLogin: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Activity methods
  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = { 
      ...insertActivity,
      subject: insertActivity.subject ?? null,
      description: insertActivity.description ?? null,
      qualityRating: insertActivity.qualityRating ?? null,
      moodRating: insertActivity.moodRating ?? null,
      linkedAssignmentId: insertActivity.linkedAssignmentId ?? null,
      id,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async getActivitiesByStudent(studentUserId: string, date?: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(activity => 
      activity.studentUserId === studentUserId && 
      (!date || activity.date === date)
    );
  }

  async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | undefined> {
    const activity = this.activities.get(id);
    if (!activity) return undefined;
    
    const updatedActivity = { ...activity, ...updates };
    this.activities.set(id, updatedActivity);
    return updatedActivity;
  }

  async deleteActivity(id: string): Promise<boolean> {
    return this.activities.delete(id);
  }

  // Grade methods
  async createGrade(insertGrade: InsertGrade): Promise<Grade> {
    const id = randomUUID();
    const grade: Grade = { 
      ...insertGrade,
      grade: insertGrade.grade ?? null,
      teacherComments: insertGrade.teacherComments ?? null,
      id,
      createdAt: new Date(),
    };
    this.grades.set(id, grade);
    return grade;
  }

  async getGradesByStudent(studentUserId: string): Promise<Grade[]> {
    return Array.from(this.grades.values()).filter(grade => grade.studentUserId === studentUserId);
  }

  async getGradesByTest(testId: string): Promise<Grade[]> {
    return Array.from(this.grades.values()).filter(grade => grade.testId === testId);
  }

  async updateGrade(id: string, updates: Partial<Grade>): Promise<Grade | undefined> {
    const grade = this.grades.get(id);
    if (!grade) return undefined;
    
    const updatedGrade = { ...grade, ...updates };
    this.grades.set(id, updatedGrade);
    return updatedGrade;
  }

  // Assignment methods
  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = randomUUID();
    const assignment: Assignment = { 
      ...insertAssignment,
      description: insertAssignment.description ?? null,
      maxMarks: insertAssignment.maxMarks ?? null,
      submissionFormat: insertAssignment.submissionFormat ?? null,
      status: insertAssignment.status ?? "active",
      priority: insertAssignment.priority ?? "medium",
      assignedStudentIds: insertAssignment.assignedStudentIds ?? [],
      id,
      createdAt: new Date(),
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async getAssignmentsByStudent(studentUserId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => 
      Array.isArray(assignment.assignedStudentIds) && 
      assignment.assignedStudentIds.includes(studentUserId)
    );
  }

  async getAssignmentsByTeacher(teacherUserId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.teacherUserId === teacherUserId);
  }

  async updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined> {
    const assignment = this.assignments.get(id);
    if (!assignment) return undefined;
    
    const updatedAssignment = { ...assignment, ...updates };
    this.assignments.set(id, updatedAssignment);
    return updatedAssignment;
  }

  async getAllAssignments(): Promise<Assignment[]> {
    return Array.from(this.assignments.values());
  }

  // Test methods
  async createTest(insertTest: InsertTest): Promise<Test> {
    const id = randomUUID();
    const test: Test = { 
      ...insertTest,
      instructions: insertTest.instructions ?? null,
      id,
      createdAt: new Date(),
    };
    this.tests.set(id, test);
    return test;
  }

  async getTestsByTeacher(teacherUserId: string): Promise<Test[]> {
    return Array.from(this.tests.values()).filter(test => test.teacherUserId === teacherUserId);
  }

  async getTestById(id: string): Promise<Test | undefined> {
    return this.tests.get(id);
  }

  async updateTest(id: string, updates: Partial<Test>): Promise<Test | undefined> {
    const test = this.tests.get(id);
    if (!test) return undefined;
    
    const updatedTest = { ...test, ...updates };
    this.tests.set(id, updatedTest);
    return updatedTest;
  }

  async getAllTests(): Promise<Test[]> {
    return Array.from(this.tests.values());
  }

  // Communication methods
  async createCommunication(insertCommunication: InsertCommunication): Promise<Communication> {
    const id = randomUUID();
    const communication: Communication = { 
      ...insertCommunication,
      subject: insertCommunication.subject ?? null,
      isRead: insertCommunication.isRead ?? false,
      id,
      createdAt: new Date(),
    };
    this.communications.set(id, communication);
    return communication;
  }

  async getCommunicationsByUser(userId: string): Promise<Communication[]> {
    return Array.from(this.communications.values()).filter(comm => 
      comm.fromUserId === userId || comm.toUserId === userId
    );
  }

  async markAsRead(id: string): Promise<boolean> {
    const communication = this.communications.get(id);
    if (!communication) return false;
    
    communication.isRead = true;
    this.communications.set(id, communication);
    return true;
  }
}

export const storage = new MemStorage();
