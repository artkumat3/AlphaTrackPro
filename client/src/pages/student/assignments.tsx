import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, BookOpen, Calendar, Clock, AlertCircle, CheckCircle, FileText, BarChart3 } from "lucide-react";

export default function StudentAssignments() {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['/api/assignments', { studentUserId: user?.userId }],
    enabled: !!user?.userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 p-4 flex items-center justify-center">
          <div className="text-foreground">Loading assignments...</div>
        </div>
      </div>
    );
  }

  // Categorize assignments
  const now = new Date();
  const categorizedAssignments = assignments.reduce((acc: any, assignment: any) => {
    const dueDate = new Date(assignment.dueDate);
    const isOverdue = dueDate < now;
    const isUpcoming = dueDate > now;

    if (isOverdue) {
      acc.overdue.push(assignment);
    } else if (isUpcoming) {
      acc.pending.push(assignment);
    }
    
    // For demo purposes, we'll simulate some as in progress, submitted, graded
    if (assignment.title.includes('Wave Motion')) {
      acc.inProgress.push(assignment);
    } else if (assignment.title.includes('Integration')) {
      acc.submitted.push(assignment);
    }

    return acc;
  }, {
    pending: [],
    inProgress: [],
    submitted: [],
    graded: [],
    overdue: []
  });

  // Calendar data for the selected month
  const getCalendarAssignments = () => {
    const selectedDate = new Date(selectedMonth);
    return assignments.filter((assignment: any) => {
      const assignmentDate = new Date(assignment.dueDate);
      return assignmentDate.getFullYear() === selectedDate.getFullYear() &&
             assignmentDate.getMonth() === selectedDate.getMonth();
    });
  };

  const calendarAssignments = getCalendarAssignments();

  // Subject workload distribution
  const subjectWorkload = assignments.reduce((acc: any, assignment: any) => {
    acc[assignment.subject] = (acc[assignment.subject] || 0) + 1;
    return acc;
  }, {});

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="text-yellow-400" size={16} />;
      case 'inProgress': return <FileText className="text-blue-400" size={16} />;
      case 'submitted': return <CheckCircle className="text-green-400" size={16} />;
      case 'graded': return <BarChart3 className="text-purple-400" size={16} />;
      case 'overdue': return <AlertCircle className="text-red-400" size={16} />;
      default: return <BookOpen className="text-muted-foreground" size={16} />;
    }
  };

  const renderAssignmentCard = (assignment: any, status: string) => (
    <Card key={assignment.id} className="glass-card hover:border-primary/50 transition-colors" data-testid={`assignment-${assignment.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-medium mb-1">{assignment.title}</h4>
            <p className="text-sm text-muted-foreground mb-2">{assignment.subject}</p>
            {assignment.description && (
              <p className="text-xs text-muted-foreground mb-2">{assignment.description}</p>
            )}
          </div>
          <div className="flex items-center space-x-2 ml-4">
            {getStatusIcon(status)}
            <Badge variant="outline" className={getPriorityColor(assignment.priority)}>
              {assignment.priority}
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-muted-foreground">
            <Calendar size={14} className="mr-1" />
            Due: {new Date(assignment.dueDate).toLocaleDateString()}
          </div>
          {assignment.maxMarks && (
            <div className="text-muted-foreground">
              {assignment.maxMarks} marks
            </div>
          )}
        </div>

        <div className="mt-3 flex space-x-2">
          <Button size="sm" variant="outline" className="flex-1" data-testid={`button-view-${assignment.id}`}>
            View Details
          </Button>
          {status === 'pending' && (
            <Button size="sm" className="flex-1 bg-primary hover:opacity-90" data-testid={`button-start-${assignment.id}`}>
              Start Work
            </Button>
          )}
          {status === 'inProgress' && (
            <Button size="sm" className="flex-1 bg-secondary hover:opacity-90" data-testid={`button-continue-${assignment.id}`}>
              Continue
            </Button>
          )}
          {status === 'submitted' && (
            <Button size="sm" variant="outline" className="flex-1" disabled data-testid={`button-submitted-${assignment.id}`}>
              Submitted
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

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
                    <BookOpen className="mr-2" size={28} />
                    My Assignments
                  </h1>
                  <p className="text-muted-foreground">Manage your assignments and track progress</p>
                </div>
                <Link href="/student/dashboard">
                  <Button variant="outline" className="glass-card mt-4 md:mt-0" data-testid="button-back-dashboard">
                    <ArrowLeft size={16} className="mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
              </div>

              {/* Assignment Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-muted p-3 rounded-lg text-center">
                  <div className="text-lg font-bold text-yellow-400">{categorizedAssignments.pending.length}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div className="bg-muted p-3 rounded-lg text-center">
                  <div className="text-lg font-bold text-blue-400">{categorizedAssignments.inProgress.length}</div>
                  <div className="text-xs text-muted-foreground">In Progress</div>
                </div>
                <div className="bg-muted p-3 rounded-lg text-center">
                  <div className="text-lg font-bold text-green-400">{categorizedAssignments.submitted.length}</div>
                  <div className="text-xs text-muted-foreground">Submitted</div>
                </div>
                <div className="bg-muted p-3 rounded-lg text-center">
                  <div className="text-lg font-bold text-purple-400">{categorizedAssignments.graded.length}</div>
                  <div className="text-xs text-muted-foreground">Graded</div>
                </div>
                <div className="bg-muted p-3 rounded-lg text-center">
                  <div className="text-lg font-bold text-red-400">{categorizedAssignments.overdue.length}</div>
                  <div className="text-xs text-muted-foreground">Overdue</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assignment Tabs */}
          <Tabs defaultValue="pending" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5 glass-card">
              <TabsTrigger value="pending" data-testid="tab-pending">
                Pending ({categorizedAssignments.pending.length})
              </TabsTrigger>
              <TabsTrigger value="inProgress" data-testid="tab-in-progress">
                In Progress ({categorizedAssignments.inProgress.length})
              </TabsTrigger>
              <TabsTrigger value="submitted" data-testid="tab-submitted">
                Submitted ({categorizedAssignments.submitted.length})
              </TabsTrigger>
              <TabsTrigger value="graded" data-testid="tab-graded">
                Graded ({categorizedAssignments.graded.length})
              </TabsTrigger>
              <TabsTrigger value="overdue" data-testid="tab-overdue">
                Overdue ({categorizedAssignments.overdue.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorizedAssignments.pending.length > 0 ? 
                  categorizedAssignments.pending.map((assignment: any) => 
                    renderAssignmentCard(assignment, 'pending')
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      No pending assignments
                    </div>
                  )
                }
              </div>
            </TabsContent>

            <TabsContent value="inProgress" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorizedAssignments.inProgress.length > 0 ? 
                  categorizedAssignments.inProgress.map((assignment: any) => 
                    renderAssignmentCard(assignment, 'inProgress')
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      No assignments in progress
                    </div>
                  )
                }
              </div>
            </TabsContent>

            <TabsContent value="submitted" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorizedAssignments.submitted.length > 0 ? 
                  categorizedAssignments.submitted.map((assignment: any) => 
                    renderAssignmentCard(assignment, 'submitted')
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      No submitted assignments
                    </div>
                  )
                }
              </div>
            </TabsContent>

            <TabsContent value="graded" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorizedAssignments.graded.length > 0 ? 
                  categorizedAssignments.graded.map((assignment: any) => 
                    renderAssignmentCard(assignment, 'graded')
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      No graded assignments
                    </div>
                  )
                }
              </div>
            </TabsContent>

            <TabsContent value="overdue" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorizedAssignments.overdue.length > 0 ? 
                  categorizedAssignments.overdue.map((assignment: any) => 
                    renderAssignmentCard(assignment, 'overdue')
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      No overdue assignments
                    </div>
                  )
                }
              </div>
            </TabsContent>
          </Tabs>

          {/* Calendar & Workload View */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center">
                    <Calendar className="mr-2" size={20} />
                    Assignment Calendar
                  </h3>
                  <Input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-auto"
                    data-testid="input-calendar-month"
                  />
                </div>
                <div className="space-y-2">
                  {calendarAssignments.length > 0 ? calendarAssignments.map((assignment: any) => (
                    <div key={assignment.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <div>
                        <p className="font-medium text-sm">{assignment.title}</p>
                        <p className="text-xs text-muted-foreground">{assignment.subject}</p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No assignments this month
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <BarChart3 className="mr-2" size={20} />
                  Subject Workload
                </h3>
                <div className="space-y-3">
                  {Object.entries(subjectWorkload).map(([subject, count]: [string, any]) => (
                    <div key={subject} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{subject}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-background rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${Math.min((count / Math.max(...Object.values(subjectWorkload))) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-8">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
