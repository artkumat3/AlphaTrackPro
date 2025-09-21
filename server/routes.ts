import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertActivitySchema, insertGradeSchema, 
         insertAssignmentSchema, insertTestSchema, insertCommunicationSchema } from "@shared/schema";
import { z } from "zod";

// Login schema
const loginSchema = z.object({
  userId: z.string(),
  password: z.string(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { userId, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUserId(userId);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "Account is inactive" });
      }

      // Update last login
      await storage.updateUser(user.id, { lastLogin: new Date() });

      res.json({
        user: {
          id: user.id,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role,
          linkedAccounts: user.linkedAccounts,
          rollNumber: user.rollNumber,
        },
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // User management routes
  app.get("/api/users", async (req, res) => {
    const { role } = req.query;
    try {
      const users = role 
        ? await storage.getUsersByRole(role as string)
        : await storage.getAllUsers();
      
      const safeUsers = users.map(user => ({
        id: user.id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        linkedAccounts: user.linkedAccounts,
        isActive: user.isActive,
        rollNumber: user.rollNumber,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      }));
      
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if userId already exists
      const existingUser = await storage.getUserByUserId(userData.userId);
      if (existingUser) {
        return res.status(409).json({ message: "User ID already exists" });
      }

      const user = await storage.createUser(userData);
      res.status(201).json({
        id: user.id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        linkedAccounts: user.linkedAccounts,
        isActive: user.isActive,
        rollNumber: user.rollNumber,
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        linkedAccounts: user.linkedAccounts,
        isActive: user.isActive,
        rollNumber: user.rollNumber,
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Activity routes
  app.get("/api/activities", async (req, res) => {
    const { studentUserId, date } = req.query;
    try {
      if (!studentUserId) {
        return res.status(400).json({ message: "Student user ID is required" });
      }
      
      const activities = await storage.getActivitiesByStudent(
        studentUserId as string, 
        date as string | undefined
      );
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const activityData = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(activityData);
      res.status(201).json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid activity data" });
    }
  });

  app.patch("/api/activities/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const activity = await storage.updateActivity(id, updates);
      if (!activity) {
        return res.status(404).json({ message: "Activity not found" });
      }

      res.json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.delete("/api/activities/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteActivity(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Activity not found" });
      }

      res.json({ message: "Activity deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete activity" });
    }
  });

  // Grade routes
  app.get("/api/grades", async (req, res) => {
    const { studentUserId, testId } = req.query;
    try {
      let grades;
      if (studentUserId) {
        grades = await storage.getGradesByStudent(studentUserId as string);
      } else if (testId) {
        grades = await storage.getGradesByTest(testId as string);
      } else {
        return res.status(400).json({ message: "Student user ID or test ID is required" });
      }
      
      res.json(grades);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grades" });
    }
  });

  app.post("/api/grades", async (req, res) => {
    try {
      const gradeData = insertGradeSchema.parse(req.body);
      const grade = await storage.createGrade(gradeData);
      res.status(201).json(grade);
    } catch (error) {
      res.status(400).json({ message: "Invalid grade data" });
    }
  });

  app.patch("/api/grades/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const grade = await storage.updateGrade(id, updates);
      if (!grade) {
        return res.status(404).json({ message: "Grade not found" });
      }

      res.json(grade);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Assignment routes
  app.get("/api/assignments", async (req, res) => {
    const { studentUserId, teacherUserId } = req.query;
    try {
      let assignments;
      if (studentUserId) {
        assignments = await storage.getAssignmentsByStudent(studentUserId as string);
      } else if (teacherUserId) {
        assignments = await storage.getAssignmentsByTeacher(teacherUserId as string);
      } else {
        assignments = await storage.getAllAssignments();
      }
      
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post("/api/assignments", async (req, res) => {
    try {
      const assignmentData = insertAssignmentSchema.parse(req.body);
      const assignment = await storage.createAssignment(assignmentData);
      res.status(201).json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assignment data" });
    }
  });

  app.patch("/api/assignments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const assignment = await storage.updateAssignment(id, updates);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }

      res.json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Test routes
  app.get("/api/tests", async (req, res) => {
    const { teacherUserId } = req.query;
    try {
      const tests = teacherUserId 
        ? await storage.getTestsByTeacher(teacherUserId as string)
        : await storage.getAllTests();
      res.json(tests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tests" });
    }
  });

  app.post("/api/tests", async (req, res) => {
    try {
      const testData = insertTestSchema.parse(req.body);
      const test = await storage.createTest(testData);
      res.status(201).json(test);
    } catch (error) {
      res.status(400).json({ message: "Invalid test data" });
    }
  });

  app.patch("/api/tests/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const test = await storage.updateTest(id, updates);
      if (!test) {
        return res.status(404).json({ message: "Test not found" });
      }

      res.json(test);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Communication routes
  app.get("/api/communications", async (req, res) => {
    const { userId } = req.query;
    try {
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const communications = await storage.getCommunicationsByUser(userId as string);
      res.json(communications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch communications" });
    }
  });

  app.post("/api/communications", async (req, res) => {
    try {
      const communicationData = insertCommunicationSchema.parse(req.body);
      const communication = await storage.createCommunication(communicationData);
      res.status(201).json(communication);
    } catch (error) {
      res.status(400).json({ message: "Invalid communication data" });
    }
  });

  app.patch("/api/communications/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.markAsRead(id);
      
      if (!success) {
        return res.status(404).json({ message: "Communication not found" });
      }

      res.json({ message: "Marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark as read" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
