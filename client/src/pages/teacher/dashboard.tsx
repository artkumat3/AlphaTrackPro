import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import PerformanceChart from "@/components/performance-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Users, BarChart3, BookOpen, MessageSquare, AlertTriangle, Plus, Edit, Send } from "lucide-react";

export default function TeacherDashboard() {
  const { user } = useAuth();

  const { data: allUsers = [] } = useQuery({
    queryKey: ['/api/users'],
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['/api/grades'],
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ['/api/assignments'],
  });

  const { data: communications = [] } = useQuery({
    queryKey: ['/api/communications', { userId: user?.userId }],
    enabled: !!user?.userId,
  });

  // Calculate statistics
  const students = allUsers.filter((u: any) => u.role === 'student');
  const totalStudents = students.length;
  
  const classAverage = grades.length > 0 
    ? Math.round(grades.reduce((sum: number, grade: any) => sum + grade.percentage, 0) / grades.length)
    : 0;

  const pendingAssignments = assignments.filter((a: any) => a.status === 'active').length;
  const unreadMessages = communications.filter((c: any) => !c.isRead && c.toUserId === user?.userId).length;

  // Class performance by subject
  const subjectPerformance = grades.reduce((acc: any, grade: any) => {
    if (!acc[grade.subject]) {
      acc[grade.subject] = { total: 0, count: 0 };
    }
    acc[grade.subject].total += grade.percentage;
    acc[grade.subject].count += 1;
    return acc;
  }, {});

  const performanceData = Object.entries(subjectPerformance).map(([subject, data]: [string, any]) => ({
    label: subject,
    value: Math.round(data.total / data.count) || 0,
  }));

  // Students requiring attention (below 60%)
  const studentsRequiringAttention = students.filter((student: any) => {
    const studentGrades = grades.filter((g: any) => g.studentUserId === student.userId);
    if (studentGrades.length === 0) return false;
    
    const average = studentGrades.reduce((sum: number, grade: any) => sum + grade.percentage, 0) / studentGrades.length;
    return average < 60;
  });

  // Recent activities
  const recentActivities = [
    { 
      type: 'test_created', 
      message: 'Added new test: "Calculus Application Test"',
      subject: 'Mathematics',
      time: '2 hours ago',
      icon: <Plus className="text-accent" size={16} />
    },
    { 
      type: 'grades_updated', 
      message: 'Updated grades for Unit Test 2',
      subject: '45 students graded',
      time: 'Yesterday',
      icon: <Edit className="text-primary" size={16} />
    },
    { 
      type: 'assignment_sent', 
      message: 'Sent assignment: "Trigonometry Problem Set"',
      subject: 'Assigned to all Class 10 Alpha students',
      time: '3 days ago',
      icon: <Send className="text-secondary" size={16} />
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 p-4">
        <div className="max-w-7xl mx-auto">
          {/* Dashboard Header */}
          <Card className="glass-card mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                  <h1 className="text-2xl font-bold mb-2" data-testid="text-welcome">
                    Welcome, {user?.name}! 👩‍🏫
                  </h1>
                  <p className="text-muted-foreground">Class 10 Alpha Mathematics Teacher • Admin Panel</p>
                </div>
                <div className="flex space-x-2 mt-4 md:mt-0">
                  <Link href="/teacher/users">
                    <Button className="bg-primary hover:opacity-90" data-testid="button-manage-users">
                      <Users size={16} className="mr-2" />
                      Manage Users
                    </Button>
                  </Link>
                  <Link href="/teacher/grades">
                    <Button className="bg-secondary hover:opacity-90" data-testid="button-enter-grades">
                      <BarChart3 size={16} className="mr-2" />
                      Enter Grades
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-accent rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Users className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-total-students">{totalStudents}</h3>
                <p className="text-muted-foreground">Total Students</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <BarChart3 className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-class-average">{classAverage}%</h3>
                <p className="text-muted-foreground">Class Average</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <BookOpen className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-pending-assignments">{pendingAssignments}</h3>
                <p className="text-muted-foreground">Pending Assignments</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <MessageSquare className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-parent-messages">{unreadMessages}</h3>
                <p className="text-muted-foreground">Parent Messages</p>
              </CardContent>
            </Card>
          </div>

          {/* Class Performance & Students Requiring Attention */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <BarChart3 className="mr-2" size={20} />
                  Class Performance Overview
                </h3>
                {performanceData.length > 0 ? (
                  <PerformanceChart 
                    data={performanceData}
                    type="bar"
                    height={300}
                  />
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    No performance data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <AlertTriangle className="mr-2" size={20} />
                  Students Requiring Attention
                </h3>
                <div className="space-y-4">
                  {studentsRequiringAttention.length > 0 ? studentsRequiringAttention.slice(0, 3).map((student: any) => {
                    const studentGrades = grades.filter((g: any) => g.studentUserId === student.userId);
                    const average = studentGrades.length > 0 
                      ? Math.round(studentGrades.reduce((sum: number, grade: any) => sum + grade.percentage, 0) / studentGrades.length)
                      : 0;
                    
                    return (
                      <div key={student.id} className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{student.name} (Roll: {student.rollNumber})</h4>
                            <p className="text-sm text-muted-foreground">
                              Average: {average}% • Missing assignments
                            </p>
                          </div>
                          <Button size="sm" className="bg-red-500 hover:opacity-90" data-testid={`button-contact-parent-${student.id}`}>
                            Contact Parent
                          </Button>
                        </div>
                      </div>
                    );
                  }) : (
                    // Default examples when no data
                    <>
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Amit Gupta (Roll: 05)</h4>
                            <p className="text-sm text-muted-foreground">Mathematics: 45% • Missing 3 assignments</p>
                          </div>
                          <Button size="sm" className="bg-red-500 hover:opacity-90" data-testid="button-contact-parent-amit">
                            Contact Parent
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Ravi Sharma (Roll: 23)</h4>
                            <p className="text-sm text-muted-foreground">Physics: 65% • Declining trend</p>
                          </div>
                          <Button size="sm" className="bg-yellow-500 hover:opacity-90" data-testid="button-monitor-ravi">
                            Monitor
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Pooja Patel (Roll: 18)</h4>
                            <p className="text-sm text-muted-foreground">Chemistry: 58% • Needs extra support</p>
                          </div>
                          <Button size="sm" className="bg-orange-500 hover:opacity-90" data-testid="button-schedule-meeting-pooja">
                            Schedule Meeting
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities Timeline */}
          <Card className="glass-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <BookOpen className="mr-2" size={20} />
                Recent Activities
              </h3>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4" data-testid={`activity-${index}`}>
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                      {activity.icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.message}</p>
                      <p className="text-sm text-muted-foreground">{activity.subject}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
