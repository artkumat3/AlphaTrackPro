import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().unique(), // LFIS2024001, PAR2024001, TEA2024001
  name: text("name").notNull(),
  email: text("email"),
  password: text("password").notNull(),
  role: text("role").notNull(), // student, parent, teacher
  linkedAccounts: jsonb("linked_accounts").default([]), // for parent-child relationships
  isActive: boolean("is_active").default(true),
  rollNumber: integer("roll_number"), // for students
  createdAt: timestamp("created_at").default(sql`now()`),
  lastLogin: timestamp("last_login"),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentUserId: text("student_user_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  startTime: text("start_time").notNull(), // HH:mm format
  endTime: text("end_time").notNull(),
  category: text("category").notNull(), // Study, Assignment Work, Reading, etc.
  subject: text("subject"), // Mathematics, Physics, etc.
  description: text("description"),
  qualityRating: integer("quality_rating"), // 1-5 stars
  moodRating: text("mood_rating"), // emoji or text
  linkedAssignmentId: text("linked_assignment_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const grades = pgTable("grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentUserId: text("student_user_id").notNull(),
  teacherUserId: text("teacher_user_id").notNull(),
  testId: text("test_id").notNull(),
  testName: text("test_name").notNull(),
  testDate: text("test_date").notNull(),
  subject: text("subject").notNull(),
  testType: text("test_type").notNull(), // Unit Test, Monthly Exam, etc.
  marksObtained: real("marks_obtained").notNull(),
  maxMarks: real("max_marks").notNull(),
  percentage: real("percentage").notNull(),
  grade: text("grade"), // A, B, C, etc.
  teacherComments: text("teacher_comments"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const assignments = pgTable("assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherUserId: text("teacher_user_id").notNull(),
  subject: text("subject").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date").notNull(),
  priority: text("priority").default("medium"), // low, medium, high, critical
  assignedStudentIds: jsonb("assigned_student_ids").default([]),
  maxMarks: real("max_marks"),
  submissionFormat: text("submission_format"), // file, text, both
  status: text("status").default("active"), // active, completed, cancelled
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const tests = pgTable("tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  testId: text("test_id").notNull().unique(),
  testName: text("test_name").notNull(),
  subject: text("subject").notNull(),
  testType: text("test_type").notNull(),
  maxMarks: real("max_marks").notNull(),
  testDate: text("test_date").notNull(),
  instructions: text("instructions"),
  teacherUserId: text("teacher_user_id").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const communications = pgTable("communications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: text("from_user_id").notNull(),
  toUserId: text("to_user_id").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertGradeSchema = createInsertSchema(grades).omit({
  id: true,
  createdAt: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments).omit({
  id: true,
  createdAt: true,
});

export const insertTestSchema = createInsertSchema(tests).omit({
  id: true,
  createdAt: true,
});

export const insertCommunicationSchema = createInsertSchema(communications).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

export type Grade = typeof grades.$inferSelect;
export type InsertGrade = z.infer<typeof insertGradeSchema>;

export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;

export type Test = typeof tests.$inferSelect;
export type InsertTest = z.infer<typeof insertTestSchema>;

export type Communication = typeof communications.$inferSelect;
export type InsertCommunication = z.infer<typeof insertCommunicationSchema>;
