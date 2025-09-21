import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowLeft, BarChart3, Plus, Edit, FileText, Save, Eye } from "lucide-react";

export default function GradeManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTestId, setSelectedTestId] = useState("");
  const [batchGrades, setBatchGrades] = useState<{ [key: string]: any }>({});

  const [newTest, setNewTest] = useState({
    testName: "",
    subject: "",
    testType: "",
    maxMarks: "",
    testDate: "",
    instructions: "",
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['/api/tests'],
  });

  const { data: students = [] } = useQuery({
    queryKey: ['/api/users'],
    select: (users: any[]) => users.filter(u => u.role === 'student'),
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['/api/grades'],
  });

  const createTestMutation = useMutation({
    mutationFn: async (testData: any) => {
      // Generate test ID
      const testId = `TEST2024${String(tests.length + 1).padStart(3, '0')}`;
      const response = await apiRequest("POST", "/api/tests", {
        ...testData,
        testId,
        teacherUserId: user?.userId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tests'] });
      setNewTest({
        testName: "",
        subject: "",
        testType: "",
        maxMarks: "",
        testDate: "",
        instructions: "",
      });
      toast({
        title: "Test Created",
        description: "New test has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create test.",
        variant: "destructive",
      });
    },
  });

  const createGradeMutation = useMutation({
    mutationFn: async (gradeData: any) => {
      const response = await apiRequest("POST", "/api/grades", gradeData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grades'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save grade.",
        variant: "destructive",
      });
    },
  });

  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newTest.testName || !newTest.subject || !newTest.maxMarks || !newTest.testDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createTestMutation.mutate({
      testName: newTest.testName,
      subject: newTest.subject,
      testType: newTest.testType || "Unit Test",
      maxMarks: parseFloat(newTest.maxMarks),
      testDate: newTest.testDate,
      instructions: newTest.instructions || "Complete all questions. Show your work clearly.",
    });
  };

  const handleLoadStudents = () => {
    if (!selectedTestId) {
      toast({
        title: "No Test Selected",
        description: "Please select a test to grade.",
        variant: "destructive",
      });
      return;
    }

    // Initialize batch grades for all students
    const initialGrades: { [key: string]: any } = {};
    students.forEach((student: any) => {
      // Check if grade already exists for this test
      const existingGrade = grades.find((g: any) => 
        g.studentUserId === student.userId && g.testId === selectedTestId
      );
      
      initialGrades[student.userId] = {
        marksObtained: existingGrade?.marksObtained || "",
        teacherComments: existingGrade?.teacherComments || "",
      };
    });

    setBatchGrades(initialGrades);
    toast({
      title: "Students Loaded",
      description: `Loaded ${students.length} students for grading.`,
    });
  };

  const handleGradeChange = (studentUserId: string, field: string, value: any) => {
    setBatchGrades(prev => ({
      ...prev,
      [studentUserId]: {
        ...prev[studentUserId],
        [field]: value,
      }
    }));
  };

  const calculateGrade = (percentage: number): string => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    return 'D';
  };

  const handlePublishGrades = async () => {
    const selectedTest = tests.find((t: any) => t.testId === selectedTestId);
    if (!selectedTest) {
      toast({
        title: "Error",
        description: "Selected test not found.",
        variant: "destructive",
      });
      return;
    }

    const gradesToCreate = Object.entries(batchGrades)
      .filter(([_, gradeData]: [string, any]) => gradeData.marksObtained !== "")
      .map(([studentUserId, gradeData]: [string, any]) => {
        const percentage = Math.round((parseFloat(gradeData.marksObtained) / selectedTest.maxMarks) * 100);
        
        return {
          studentUserId,
          teacherUserId: user?.userId,
          testId: selectedTest.testId,
          testName: selectedTest.testName,
          testDate: selectedTest.testDate,
          subject: selectedTest.subject,
          testType: selectedTest.testType,
          marksObtained: parseFloat(gradeData.marksObtained),
          maxMarks: selectedTest.maxMarks,
          percentage,
          grade: calculateGrade(percentage),
          teacherComments: gradeData.teacherComments,
        };
      });

    try {
      // Create all grades
      await Promise.all(
        gradesToCreate.map(gradeData => 
          createGradeMutation.mutateAsync(gradeData)
        )
      );

      toast({
        title: "Grades Published",
        description: `Successfully published ${gradesToCreate.length} grades.`,
      });

      setBatchGrades({});
      setSelectedTestId("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to publish some grades. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getGradeBadgeColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-green-500/20 text-green-400';
    if (percentage >= 80) return 'bg-blue-500/20 text-blue-400';
    if (percentage >= 70) return 'bg-yellow-500/20 text-yellow-400';
    if (percentage >= 60) return 'bg-orange-500/20 text-orange-400';
    return 'bg-red-500/20 text-red-400';
  };

  const recentTests = tests
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 p-4">
        <div className="max-w-7xl mx-auto">
          <Card className="glass-card mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <div>
                  <h1 className="text-2xl font-bold mb-2 flex items-center">
                    <BarChart3 className="mr-2" size={28} />
                    Grade Management
                  </h1>
                  <p className="text-muted-foreground">Create tests and manage student grades</p>
                </div>
                <Link href="/teacher/dashboard">
                  <Button variant="outline" className="glass-card mt-4 md:mt-0" data-testid="button-back-dashboard">
                    <ArrowLeft size={16} className="mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Create Test & Recent Tests */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <Plus className="mr-2" size={20} />
                  Create New Test
                </h3>
                <form onSubmit={handleCreateTest} className="space-y-4">
                  <div>
                    <Label>Test Name *</Label>
                    <Input
                      placeholder="e.g., Unit Test 3 - Calculus"
                      value={newTest.testName}
                      onChange={(e) => setNewTest(prev => ({ ...prev, testName: e.target.value }))}
                      data-testid="input-test-name"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Subject *</Label>
                      <Select 
                        value={newTest.subject} 
                        onValueChange={(value) => setNewTest(prev => ({ ...prev, subject: value }))}
                      >
                        <SelectTrigger data-testid="select-subject">
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Mathematics">Mathematics</SelectItem>
                          <SelectItem value="Physics">Physics</SelectItem>
                          <SelectItem value="Chemistry">Chemistry</SelectItem>
                          <SelectItem value="Biology">Biology</SelectItem>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Hindi">Hindi</SelectItem>
                          <SelectItem value="Social Science">Social Science</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Test Type</Label>
                      <Select 
                        value={newTest.testType} 
                        onValueChange={(value) => setNewTest(prev => ({ ...prev, testType: value }))}
                      >
                        <SelectTrigger data-testid="select-test-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Unit Test">Unit Test</SelectItem>
                          <SelectItem value="Monthly Exam">Monthly Exam</SelectItem>
                          <SelectItem value="Mock Test">Mock Test</SelectItem>
                          <SelectItem value="Assignment">Assignment</SelectItem>
                          <SelectItem value="Practical">Practical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Maximum Marks *</Label>
                      <Input
                        type="number"
                        placeholder="100"
                        value={newTest.maxMarks}
                        onChange={(e) => setNewTest(prev => ({ ...prev, maxMarks: e.target.value }))}
                        data-testid="input-max-marks"
                      />
                    </div>
                    
                    <div>
                      <Label>Test Date *</Label>
                      <Input
                        type="date"
                        value={newTest.testDate}
                        onChange={(e) => setNewTest(prev => ({ ...prev, testDate: e.target.value }))}
                        data-testid="input-test-date"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label>Instructions</Label>
                    <Textarea
                      rows={3}
                      placeholder="Additional instructions for students..."
                      value={newTest.instructions}
                      onChange={(e) => setNewTest(prev => ({ ...prev, instructions: e.target.value }))}
                      data-testid="textarea-instructions"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-primary hover:opacity-90"
                    disabled={createTestMutation.isPending}
                    data-testid="button-create-test"
                  >
                    {createTestMutation.isPending ? "Creating..." : "Create Test"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <FileText className="mr-2" size={20} />
                  Recent Tests
                </h3>
                <div className="space-y-3">
                  {recentTests.length > 0 ? recentTests.map((test: any) => (
                    <div key={test.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{test.testName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {test.subject} • {test.maxMarks} marks • {new Date(test.testDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            className="bg-accent hover:opacity-90"
                            onClick={() => setSelectedTestId(test.testId)}
                            data-testid={`button-grade-${test.id}`}
                          >
                            <Edit size={14} className="mr-1" />
                            Grade
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            data-testid={`button-view-${test.id}`}
                          >
                            <Eye size={14} className="mr-1" />
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No tests created yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Batch Grade Entry */}
          <Card className="glass-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <Edit className="mr-2" size={20} />
                Batch Grade Entry
              </h3>
              
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <Select value={selectedTestId} onValueChange={setSelectedTestId}>
                  <SelectTrigger className="md:w-96" data-testid="select-test-to-grade">
                    <SelectValue placeholder="Select test to grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {tests.map((test: any) => (
                      <SelectItem key={test.id} value={test.testId}>
                        {test.testName} - {test.subject} ({test.maxMarks} marks)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  onClick={handleLoadStudents}
                  disabled={!selectedTestId}
                  data-testid="button-load-students"
                >
                  Load Students
                </Button>
              </div>

              {Object.keys(batchGrades).length > 0 && (
                <>
                  <div className="overflow-x-auto mb-6">
                    <table className="w-full">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">Roll No</th>
                          <th className="px-4 py-3 text-left font-medium">Student Name</th>
                          <th className="px-4 py-3 text-left font-medium">Marks Obtained</th>
                          <th className="px-4 py-3 text-left font-medium">Percentage</th>
                          <th className="px-4 py-3 text-left font-medium">Grade</th>
                          <th className="px-4 py-3 text-left font-medium">Comments</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {students.map((student: any) => {
                          const selectedTest = tests.find((t: any) => t.testId === selectedTestId);
                          const marks = batchGrades[student.userId]?.marksObtained || "";
                          const percentage = marks && selectedTest 
                            ? Math.round((parseFloat(marks) / selectedTest.maxMarks) * 100)
                            : 0;
                          const grade = percentage ? calculateGrade(percentage) : '';

                          return (
                            <tr key={student.id} data-testid={`grade-row-${student.userId}`}>
                              <td className="px-4 py-3">{student.rollNumber}</td>
                              <td className="px-4 py-3">{student.name}</td>
                              <td className="px-4 py-3">
                                <Input
                                  type="number"
                                  min="0"
                                  max={selectedTest?.maxMarks || 100}
                                  className="w-20"
                                  placeholder="0"
                                  value={marks}
                                  onChange={(e) => handleGradeChange(student.userId, 'marksObtained', e.target.value)}
                                  data-testid={`input-marks-${student.userId}`}
                                />
                              </td>
                              <td className="px-4 py-3">
                                {percentage > 0 && (
                                  <Badge variant="outline" className={getGradeBadgeColor(percentage)}>
                                    {percentage}%
                                  </Badge>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {grade && (
                                  <Badge variant="outline" className={getGradeBadgeColor(percentage)}>
                                    {grade}
                                  </Badge>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <Input
                                  className="w-32"
                                  placeholder="Comments"
                                  value={batchGrades[student.userId]?.teacherComments || ""}
                                  onChange={(e) => handleGradeChange(student.userId, 'teacherComments', e.target.value)}
                                  data-testid={`input-comments-${student.userId}`}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="flex justify-end space-x-4">
                    <Button 
                      variant="outline"
                      onClick={() => setBatchGrades({})}
                      data-testid="button-save-draft"
                    >
                      <Save size={16} className="mr-2" />
                      Save Draft
                    </Button>
                    <Button 
                      onClick={handlePublishGrades}
                      className="bg-accent hover:opacity-90"
                      disabled={Object.values(batchGrades).every((grade: any) => !grade.marksObtained)}
                      data-testid="button-publish-grades"
                    >
                      Publish Grades
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
