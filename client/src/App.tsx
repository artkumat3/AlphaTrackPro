import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import StudentDashboard from "@/pages/student/dashboard";
import ActivityLogger from "@/pages/student/activity-logger";
import StudentGrades from "@/pages/student/grades";
import StudentAssignments from "@/pages/student/assignments";
import ParentDashboard from "@/pages/parent/dashboard";
import TeacherDashboard from "@/pages/teacher/dashboard";
import UserManagement from "@/pages/teacher/user-management";
import GradeManagement from "@/pages/teacher/grade-management";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/student/dashboard" component={StudentDashboard} />
      <Route path="/student/activities" component={ActivityLogger} />
      <Route path="/student/grades" component={StudentGrades} />
      <Route path="/student/assignments" component={StudentAssignments} />
      <Route path="/parent/dashboard" component={ParentDashboard} />
      <Route path="/teacher/dashboard" component={TeacherDashboard} />
      <Route path="/teacher/users" component={UserManagement} />
      <Route path="/teacher/grades" component={GradeManagement} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <div className="dark">
            <Toaster />
            <Router />
          </div>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
