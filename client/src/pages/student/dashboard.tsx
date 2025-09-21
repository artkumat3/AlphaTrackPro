import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import CountdownTimer from "@/components/countdown-timer";
import PerformanceChart from "@/components/performance-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { Clock, BookOpen, Star, Trophy, Target, TrendingUp } from "lucide-react";
import type { Grade, Activity, Assignment } from "@shared/schema";

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: grades = [] } = useQuery<Grade[]>({
    queryKey: ['/api/grades', { studentUserId: user?.userId }],
    enabled: !!user?.userId,
  });

  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: ['/api/assignments', { studentUserId: user?.userId }],
    enabled: !!user?.userId,
  });

  const { data: activities = [] } = useQuery<Activity[]>({
    queryKey: ['/api/activities', { studentUserId: user?.userId, date: new Date().toISOString().split('T')[0] }],
    enabled: !!user?.userId,
  });

  // Calculate performance data
  const subjectPerformance = grades.reduce((acc: Record<string, { total: number; count: number; grades: Grade[] }>, grade: Grade) => {
    if (!acc[grade.subject]) {
      acc[grade.subject] = { total: 0, count: 0, grades: [] };
    }
    acc[grade.subject].total += grade.percentage;
    acc[grade.subject].count += 1;
    acc[grade.subject].grades.push(grade);
    return acc;
  }, {});

  const performanceData = Object.entries(subjectPerformance).map(([subject, data]) => ({
    label: subject,
    value: Math.round(data.total / data.count),
  }));

  const todayStudyHours = activities
    .filter((activity: Activity) => activity.category === 'Study')
    .reduce((total: number, activity: Activity) => {
      const start = new Date(`2000-01-01 ${activity.startTime}`);
      const end = new Date(`2000-01-01 ${activity.endTime}`);
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      return total + (hours > 0 ? hours : 0);
    }, 0);

  const upcomingAssignments = assignments
    .filter((assignment: Assignment) => new Date(assignment.dueDate) > new Date())
    .sort((a: Assignment, b: Assignment) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const latestGrade = grades.length > 0 ? grades[grades.length - 1] : null;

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
                    Hello, {user?.name}! 👋
                  </h1>
                  <p className="text-muted-foreground">
                    Class 10 Alpha • Roll No: {user?.rollNumber}
                  </p>
                </div>
                <div className="flex space-x-2 mt-4 md:mt-0">
                  <Link href="/student/activities">
                    <Button className="bg-primary hover:opacity-90" data-testid="button-log-activity">
                      Log Activity
                    </Button>
                  </Link>
                  <Link href="/student/grades">
                    <Button className="bg-secondary hover:opacity-90" data-testid="button-view-grades">
                      View Grades
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Board Exam Countdown */}
          <Card className="glass-card mb-6 glow-effect">
            <CardContent className="p-6">
              <CountdownTimer targetDate="2026-02-15" />
              
              {/* Subject Readiness Bars */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                {performanceData.slice(0, 6).map(subject => (
                  <div key={subject.label} className="bg-muted p-3 rounded-lg">
                    <p className="text-sm font-medium mb-1">{subject.label}</p>
                    <div className="w-full bg-background rounded-full h-2">
                      <div 
                        className="bg-accent h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${subject.value}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{subject.value}% Ready</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Today's Summary & Quick Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-accent rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Clock className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-study-hours">
                  {todayStudyHours.toFixed(1)}h
                </h3>
                <p className="text-muted-foreground">Study Hours Today</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <BookOpen className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-assignments-due">
                  {upcomingAssignments.length}
                </h3>
                <p className="text-muted-foreground">Assignments Due</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Star className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-latest-grade">
                  {latestGrade ? `${latestGrade.percentage}%` : 'N/A'}
                </h3>
                <p className="text-muted-foreground">
                  Latest Grade {latestGrade ? `(${latestGrade.subject})` : ''}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Class Leaderboard & AI Insights */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <Trophy className="mr-2" size={20} />
                  Class Leaderboard
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-sm font-bold text-white">1</span>
                      <span>Rahul Kumar</span>
                    </div>
                    <span className="font-bold">1,250 pts</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold text-white">2</span>
                      <span>Sneha Patel</span>
                    </div>
                    <span className="font-bold">1,180 pts</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-accent">
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-sm font-bold text-white">7</span>
                      <span className="font-bold">You</span>
                    </div>
                    <span className="font-bold">985 pts</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <Target className="mr-2" size={20} />
                  AI Study Insights
                </h3>
                <div className="space-y-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium mb-1">Daily Tip</h4>
                    <p className="text-sm text-muted-foreground">
                      Focus on Chemistry organic compounds. Your performance in this area can improve by 15% with 2 hours of practice.
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium mb-1">Performance Prediction</h4>
                    <p className="text-sm text-muted-foreground">
                      Based on current trends, you're on track for 82% in board exams. Great progress!
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium mb-1">Focus Area</h4>
                    <p className="text-sm text-muted-foreground">
                      Mathematics calculus needs attention. Schedule 30 mins extra daily practice.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Assignments */}
          <Card className="glass-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <BookOpen className="mr-2" size={20} />
                Upcoming Assignments
              </h3>
              <div className="space-y-3">
                {upcomingAssignments.length > 0 ? upcomingAssignments.map((assignment: Assignment) => (
                  <div key={assignment.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <h4 className="font-medium">{assignment.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded ${
                        assignment.priority === 'high' ? 'bg-red-500 text-white' :
                        assignment.priority === 'medium' ? 'bg-yellow-500 text-white' :
                        'bg-green-500 text-white'
                      }`}>
                        {assignment.priority}
                      </span>
                      <Link href="/student/assignments">
                        <Button size="sm" className="bg-primary hover:opacity-90" data-testid="button-start-assignment">
                          Start
                        </Button>
                      </Link>
                    </div>
                  </div>
                )) : (
                  <p className="text-muted-foreground text-center py-8">No upcoming assignments</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
