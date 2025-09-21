import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import PerformanceChart from "@/components/performance-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Clock, Trophy, CheckCircle, MessageSquare, AlertCircle, Target, Users } from "lucide-react";

export default function ParentDashboard() {
  const { user } = useAuth();
  
  // Get child's user ID from linked accounts
  const childUserId = user?.linkedAccounts?.[0];

  const { data: childUser } = useQuery({
    queryKey: ['/api/users'],
    select: (users: any[]) => users.find(u => u.userId === childUserId),
    enabled: !!childUserId,
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['/api/grades', { studentUserId: childUserId }],
    enabled: !!childUserId,
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ['/api/assignments', { studentUserId: childUserId }],
    enabled: !!childUserId,
  });

  const { data: activities = [] } = useQuery({
    queryKey: ['/api/activities', { studentUserId: childUserId }],
    enabled: !!childUserId,
  });

  const { data: communications = [] } = useQuery({
    queryKey: ['/api/communications', { userId: user?.userId }],
    enabled: !!user?.userId,
  });

  if (!childUser) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 p-4 flex items-center justify-center">
          <div className="text-foreground">Loading child information...</div>
        </div>
      </div>
    );
  }

  // Calculate academic statistics
  const overallAverage = grades.length > 0 
    ? Math.round(grades.reduce((sum: number, grade: any) => sum + grade.percentage, 0) / grades.length)
    : 0;

  const classRank = 7; // Simulated rank
  const assignmentCompletionRate = assignments.length > 0 
    ? Math.round((assignments.filter((a: any) => a.status === 'completed').length / assignments.length) * 100)
    : 95;

  // Calculate weekly study pattern
  const weeklyStudyHours = {
    'Monday': 6.8,
    'Tuesday': 6.0,
    'Wednesday': 7.2,
    'Thursday': 6.4,
    'Friday': 5.6,
    'Saturday': 4.2,
    'Sunday': 3.8
  };

  // Subject performance data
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

  // Recent communications
  const recentCommunications = communications
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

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
                    Hello, {user?.name}! 👨‍👩‍👧‍👦
                  </h1>
                  <p className="text-muted-foreground">
                    {childUser.name}'s Academic Progress • Class 10 Alpha
                  </p>
                </div>
                <div className="flex space-x-2 mt-4 md:mt-0">
                  <Button className="bg-primary hover:opacity-90" data-testid="button-message-teacher">
                    <MessageSquare size={16} className="mr-2" />
                    Message Teacher
                  </Button>
                  <Button className="bg-secondary hover:opacity-90" data-testid="button-view-reports">
                    View Reports
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Child Overview Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-accent rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <BarChart3 className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-overall-average">{overallAverage}%</h3>
                <p className="text-muted-foreground">Overall Average</p>
                <p className="text-xs text-accent mt-1">↑ 3% from last month</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Trophy className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-class-rank">#{classRank}</h3>
                <p className="text-muted-foreground">Class Rank</p>
                <p className="text-xs text-primary mt-1">Top 15% of class</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Clock className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-daily-study">6.5h</h3>
                <p className="text-muted-foreground">Daily Study Avg</p>
                <p className="text-xs text-secondary mt-1">Above recommended</p>
              </CardContent>
            </Card>
            
            <Card className="glass-card">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <CheckCircle className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold" data-testid="text-assignment-rate">{assignmentCompletionRate}%</h3>
                <p className="text-muted-foreground">Assignment Rate</p>
                <p className="text-xs text-green-400 mt-1">Excellent completion</p>
              </CardContent>
            </Card>
          </div>

          {/* Academic Performance & Study Patterns */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <TrendingUp className="mr-2" size={20} />
                  Academic Performance
                </h3>
                {performanceData.length > 0 ? (
                  <PerformanceChart 
                    data={performanceData}
                    type="radar"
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
                  <Clock className="mr-2" size={20} />
                  Weekly Study Pattern
                </h3>
                <div className="space-y-4">
                  {Object.entries(weeklyStudyHours).map(([day, hours]) => (
                    <div key={day} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{day}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-background rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${(hours / 8) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12">{hours}h</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights & Recent Communications */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <Target className="mr-2" size={20} />
                  AI Insights & Recommendations
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="text-white" size={16} />
                      </div>
                      <div>
                        <h4 className="font-medium">Strong Performance</h4>
                        <p className="text-sm text-muted-foreground">
                          {childUser.name} shows consistent improvement in Mathematics. On track for 85%+ in boards.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <AlertCircle className="text-white" size={16} />
                      </div>
                      <div>
                        <h4 className="font-medium">Attention Needed</h4>
                        <p className="text-sm text-muted-foreground">
                          Chemistry organic compounds need extra 2 hours practice weekly. Consider additional tutoring.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Target className="text-white" size={16} />
                      </div>
                      <div>
                        <h4 className="font-medium">Study Optimization</h4>
                        <p className="text-sm text-muted-foreground">
                          Peak focus time: 8-10 AM. Schedule difficult subjects during this window.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <MessageSquare className="mr-2" size={20} />
                  Recent Communications
                </h3>
                <div className="space-y-4">
                  {recentCommunications.length > 0 ? recentCommunications.map((comm: any) => (
                    <div key={comm.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">Teacher Update</h4>
                          <p className="text-sm text-muted-foreground">{comm.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(comm.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button size="sm" variant="ghost" className="text-primary hover:underline" data-testid={`button-reply-${comm.id}`}>
                          Reply
                        </Button>
                      </div>
                    </div>
                  )) : (
                    // Default communication examples
                    <>
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">Mrs. Priya Singh (Math)</h4>
                            <p className="text-sm text-muted-foreground">
                              {childUser.name}'s performance in calculus is excellent. Keep up the good work!
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">2 days ago</p>
                          </div>
                          <Button size="sm" variant="ghost" className="text-primary hover:underline" data-testid="button-reply-math">
                            Reply
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">Mr. Ashok Kumar (Physics)</h4>
                            <p className="text-sm text-muted-foreground">
                              Physics practical exam scheduled for Jan 15. Please ensure lab coat availability.
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">5 days ago</p>
                          </div>
                          <Button size="sm" variant="ghost" className="text-primary hover:underline" data-testid="button-reply-physics">
                            Reply
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">System Notification</h4>
                            <p className="text-sm text-muted-foreground">
                              Monthly progress report is now available for download.
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">1 week ago</p>
                          </div>
                          <Button size="sm" variant="ghost" className="text-primary hover:underline" data-testid="button-download-report">
                            Download
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Subject Performance Details */}
          <Card className="glass-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <BarChart3 className="mr-2" size={20} />
                Subject Performance Details
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {performanceData.map(subject => (
                  <div key={subject.label} className="p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">{subject.label}</h4>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-bold text-accent">{subject.value}%</span>
                      <Badge variant="outline" className={
                        subject.value >= 80 ? 'bg-green-500/20 text-green-400' :
                        subject.value >= 70 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }>
                        {subject.value >= 80 ? 'Excellent' : subject.value >= 70 ? 'Good' : 'Needs Attention'}
                      </Badge>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div 
                        className="bg-accent h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${subject.value}%` }}
                      />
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
