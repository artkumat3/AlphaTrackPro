import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { GraduationCap, ArrowLeft } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    userId: "",
    password: "",
  });

  const loginMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: (data) => {
      login(data.user);
      
      // Redirect based on role
      const role = data.user.role;
      if (role === 'student') {
        setLocation('/student/dashboard');
      } else if (role === 'parent') {
        setLocation('/parent/dashboard');
      } else if (role === 'teacher') {
        setLocation('/teacher/dashboard');
      }
      
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.user.name}!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials. Please check your User ID and password.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.userId || !formData.password) {
      toast({
        title: "Missing Information", 
        description: "Please enter both User ID and password.",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <Card className="glass-card w-full max-w-md">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 gradient-bg rounded-xl mx-auto mb-4 flex items-center justify-center">
              <GraduationCap className="text-white" size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to LFIS AlphaTrack</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">User ID</label>
              <Input
                type="text"
                placeholder="Enter your ID (e.g., LFIS2024001)"
                value={formData.userId}
                onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
                data-testid="input-user-id"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Student: LFIS2024XXX | Parent: PAR2024XXX | Teacher: TEA2024XXX
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <Input
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                data-testid="input-password"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Default: stud1234 (Student) | pare1234 (Parent)
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full gradient-bg hover:opacity-90"
              disabled={loginMutation.isPending}
              data-testid="button-sign-in"
            >
              {loginMutation.isPending ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="text-center mt-6">
            <Link href="/" className="text-primary hover:underline text-sm inline-flex items-center" data-testid="link-back-home">
              <ArrowLeft size={16} className="mr-1" />
              Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
