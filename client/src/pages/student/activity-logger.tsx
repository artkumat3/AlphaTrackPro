import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import ActivityTimeline from "@/components/activity-timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowLeft, Calendar } from "lucide-react";
import type { Activity } from "@shared/schema";

export default function ActivityLogger() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: activities = [], isLoading } = useQuery<Activity[]>({
    queryKey: ['/api/activities', { studentUserId: user?.userId, date: selectedDate }],
    enabled: !!user?.userId,
  });

  const addActivityMutation = useMutation({
    mutationFn: async (activityData: any) => {
      const response = await apiRequest("POST", "/api/activities", {
        ...activityData,
        studentUserId: user?.userId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      toast({
        title: "Activity Added",
        description: "Your activity has been logged successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add activity.",
        variant: "destructive",
      });
    },
  });

  const updateActivityMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/activities/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      toast({
        title: "Activity Updated",
        description: "Your activity has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update activity.",
        variant: "destructive",
      });
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/activities/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      toast({
        title: "Activity Deleted",
        description: "Your activity has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete activity.",
        variant: "destructive",
      });
    },
  });

  const handleAddActivity = (activityData: any) => {
    addActivityMutation.mutate(activityData);
  };

  const handleUpdateActivity = (id: string, updates: any) => {
    updateActivityMutation.mutate({ id, updates });
  };

  const handleDeleteActivity = (id: string) => {
    deleteActivityMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 p-4 flex items-center justify-center">
          <div className="text-foreground">Loading activities...</div>
        </div>
      </div>
    );
  }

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
                    <Calendar className="mr-2" size={28} />
                    Activity Logger
                  </h1>
                  <p className="text-muted-foreground">Track your daily activities and study patterns</p>
                </div>
                <div className="flex items-center space-x-4 mt-4 md:mt-0">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium">Date:</label>
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-auto"
                      data-testid="input-date"
                    />
                  </div>
                  <Link href="/student/dashboard">
                    <Button variant="outline" className="glass-card" data-testid="button-back-dashboard">
                      <ArrowLeft size={16} className="mr-2" />
                      Back to Dashboard
                    </Button>
                  </Link>
                </div>
              </div>

              <ActivityTimeline
                activities={activities}
                onAddActivity={handleAddActivity}
                onUpdateActivity={handleUpdateActivity}
                onDeleteActivity={handleDeleteActivity}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
