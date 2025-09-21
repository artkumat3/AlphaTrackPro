import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import PerformanceChart from "@/components/performance-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, BarChart3, Trophy, TrendingUp, Award } from "lucide-react";
import type { Grade } from "@shared/schema";

export default function StudentGrades() {
  const { user } = useAuth();

  const { data: grades = [], isLoading } = useQuery<Grade[]>({
    queryKey: ['/api/grades', { studentUserId: user?.userId }],
    enabled: !!user?.userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 p-4 flex items-center justify-center">
          <div className="text-foreground">Loading grades...</div>
        </div>
      </div>
    );
  }

  // Group grades by subject
  const gradesBySubject = grades.reduce((acc: Record<string, Grade[]>, grade: Grade) => {
    if (!acc[grade.subject]) {
      acc[grade.subject] = [];
    }
    acc[grade.subject].push(grade);
    return acc;
  }, {});

  // Calculate subject averages and performance data
  const subjectPerformance = Object.entries(gradesBySubject).map(([subject, subjectGrades]: [string, Grade[]]) => {
    const average = subjectGrades.reduce((sum: number, grade: Grade) => sum + grade.percentage, 0) / subjectGrades.length;
    const latest = subjectGrades[subjectGrades.length - 1];
    
    return {
      subject,
      average: Math.round(average),
      grades: subjectGrades,
      latestGrade: latest,
      color: getSubjectColor(subject)
    };
  });

  const performanceChartData = subjectPerformance.map(perf => ({
    label: perf.subject,
    value: perf.average,
    color: perf.color
  }));

  // Get grade progression data for line chart
  const progressionData = grades
    .sort((a: Grade, b: Grade) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime())
    .slice(-6)
    .map((grade: Grade) => ({
      label: new Date(grade.testDate).toLocaleDateString('en-US', { month: 'short' }),
      value: grade.percentage
    }));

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
                    My Grades
                  </h1>
                  <p className="text-muted-foreground">Track your academic performance across all subjects</p>
                </div>
                <Link href="/student/dashboard">
                  <Button variant="outline" className="glass-card mt-4 md:mt-0" data-testid="button-back-dashboard">
                    <ArrowLeft size={16} className="mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Subject Grade Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {subjectPerformance.map(({ subject, average, grades: subjectGrades, latestGrade, color }) => (
              <Card key={subject} className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">{subject}</h3>
                    <span className="text-2xl font-bold" style={{ color }} data-testid={`grade-${subject.toLowerCase()}`}>
                      {average}%
                    </span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2 mb-4">
                    <div 
                      className="h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${average}%`, backgroundColor: color }}
                    />
                  </div>
                  <div className="text-sm space-y-1">
                    {subjectGrades.slice(-3).map((grade: any) => (
                      <div key={grade.id} className="flex justify-between">
                        <span>{grade.testName.substring(0, 20)}...</span>
                        <span>{grade.marksObtained}/{grade.maxMarks}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground">Latest: {latestGrade?.grade || 'N/A'}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Performance Analytics */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <TrendingUp className="mr-2" size={20} />
                  Performance Trend
                </h3>
                {progressionData.length > 0 ? (
                  <PerformanceChart 
                    data={progressionData}
                    type="line"
                    height={250}
                  />
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    No trend data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <Award className="mr-2" size={20} />
                  Achievement Badges
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl mb-2">🏆</div>
                    <p className="text-sm font-medium">Top Performer</p>
                    <p className="text-xs text-muted-foreground">Mathematics</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl mb-2">📈</div>
                    <p className="text-sm font-medium">Most Improved</p>
                    <p className="text-xs text-muted-foreground">Physics</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl mb-2">⭐</div>
                    <p className="text-sm font-medium">Consistent</p>
                    <p className="text-xs text-muted-foreground">5 tests in a row</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl mb-2">🎯</div>
                    <p className="text-sm font-medium">Target Achiever</p>
                    <p className="text-xs text-muted-foreground">85% goal reached</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Subject Performance Overview */}
          {performanceChartData.length > 0 && (
            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <BarChart3 className="mr-2" size={20} />
                  Subject Performance Overview
                </h3>
                <PerformanceChart 
                  data={performanceChartData}
                  type="radar"
                  height={400}
                />
              </CardContent>
            </Card>
          )}

          {/* Recent Test History */}
          <Card className="glass-card mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4">Recent Test History</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted rounded-lg">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Test Name</th>
                      <th className="px-4 py-3 text-left font-medium">Subject</th>
                      <th className="px-4 py-3 text-left font-medium">Date</th>
                      <th className="px-4 py-3 text-left font-medium">Marks</th>
                      <th className="px-4 py-3 text-left font-medium">Grade</th>
                      <th className="px-4 py-3 text-left font-medium">Comments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {grades.length > 0 ? grades
                      .sort((a: any, b: any) => new Date(b.testDate).getTime() - new Date(a.testDate).getTime())
                      .slice(0, 10)
                      .map((grade: any) => (
                        <tr key={grade.id} className="hover:bg-muted/50" data-testid={`grade-row-${grade.id}`}>
                          <td className="px-4 py-3">{grade.testName}</td>
                          <td className="px-4 py-3">{grade.subject}</td>
                          <td className="px-4 py-3">
                            {new Date(grade.testDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-medium">
                              {grade.marksObtained}/{grade.maxMarks}
                            </span>
                            <span className="text-muted-foreground ml-2">
                              ({grade.percentage}%)
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-xs ${getGradeBadgeColor(grade.percentage)}`}>
                              {grade.grade || getGradeFromPercentage(grade.percentage)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {grade.teacherComments || '-'}
                          </td>
                        </tr>
                      )) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                          No grades available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function getSubjectColor(subject: string): string {
  const colors: { [key: string]: string } = {
    'Mathematics': 'hsl(166, 76%, 46%)', // accent
    'Physics': 'hsl(217, 91%, 60%)', // secondary  
    'Chemistry': 'hsl(217, 91%, 42%)', // primary
    'Biology': 'hsl(142, 71%, 45%)', // success
    'English': 'hsl(47, 96%, 53%)', // warning
    'Hindi': 'hsl(336, 84%, 57%)', // pink
    'Social Science': 'hsl(271, 91%, 65%)', // purple
  };
  return colors[subject] || 'hsl(166, 76%, 46%)';
}

function getGradeBadgeColor(percentage: number): string {
  if (percentage >= 90) return 'bg-green-500/20 text-green-400';
  if (percentage >= 80) return 'bg-blue-500/20 text-blue-400';
  if (percentage >= 70) return 'bg-yellow-500/20 text-yellow-400';
  if (percentage >= 60) return 'bg-orange-500/20 text-orange-400';
  return 'bg-red-500/20 text-red-400';
}

function getGradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  return 'D';
}
