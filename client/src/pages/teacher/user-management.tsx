import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { generateNextUserId, getDefaultPassword } from "@/lib/auth";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowLeft, Plus, Search, Filter, Users, UserPlus, MoreHorizontal } from "lucide-react";

export default function UserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("students");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    rollNumber: "",
    parentName: "",
    parentEmail: "",
    dateOfBirth: "",
  });

  const { data: allUsers = [], isLoading } = useQuery({
    queryKey: ['/api/users'],
  });

  const students = allUsers.filter((u: any) => u.role === 'student');
  const parents = allUsers.filter((u: any) => u.role === 'parent');
  const teachers = allUsers.filter((u: any) => u.role === 'teacher');

  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest("POST", "/api/users", userData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setIsAddModalOpen(false);
      setNewUser({
        name: "",
        email: "",
        rollNumber: "",
        parentName: "",
        parentEmail: "",
        dateOfBirth: "",
      });
      toast({
        title: "User Created",
        description: "Student and parent accounts have been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user.",
        variant: "destructive",
      });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/users/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "User Updated",
        description: "User has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user.",
        variant: "destructive",
      });
    },
  });

  const handleCreateStudent = async () => {
    if (!newUser.name || !newUser.rollNumber) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Generate student and parent IDs
      const allUserIds = allUsers.map((u: any) => u.userId);
      const studentUserId = generateNextUserId('student', allUserIds);
      const parentUserId = generateNextUserId('parent', allUserIds);

      // Create student
      const studentData = {
        userId: studentUserId,
        name: newUser.name,
        email: newUser.email,
        password: getDefaultPassword('student'),
        role: 'student',
        rollNumber: parseInt(newUser.rollNumber),
        linkedAccounts: [],
        isActive: true,
      };

      await createUserMutation.mutateAsync(studentData);

      // Create parent if parent information is provided
      if (newUser.parentName) {
        const parentData = {
          userId: parentUserId,
          name: newUser.parentName,
          email: newUser.parentEmail,
          password: getDefaultPassword('parent'),
          role: 'parent',
          linkedAccounts: [studentUserId],
          isActive: true,
        };

        await createUserMutation.mutateAsync(parentData);
      }
    } catch (error) {
      console.error('Error creating users:', error);
    }
  };

  const handleStatusChange = (userId: string, isActive: boolean) => {
    const userToUpdate = allUsers.find((u: any) => u.userId === userId);
    if (userToUpdate) {
      updateUserMutation.mutate({
        id: userToUpdate.id,
        updates: { isActive }
      });
    }
  };

  const handlePasswordReset = (userId: string, role: string) => {
    const userToUpdate = allUsers.find((u: any) => u.userId === userId);
    if (userToUpdate) {
      updateUserMutation.mutate({
        id: userToUpdate.id,
        updates: { password: getDefaultPassword(role) }
      });
      toast({
        title: "Password Reset",
        description: `Password has been reset to default for ${userToUpdate.name}.`,
      });
    }
  };

  const filterUsers = (users: any[]) => {
    return users.filter((user: any) => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.userId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || 
                           (statusFilter === 'active' && user.isActive) ||
                           (statusFilter === 'inactive' && !user.isActive);
      return matchesSearch && matchesStatus;
    });
  };

  const renderUserTable = (users: any[], userType: string) => (
    <div className="glass-card rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-4 text-left font-medium">ID</th>
              <th className="px-6 py-4 text-left font-medium">Name</th>
              {userType === 'students' && <th className="px-6 py-4 text-left font-medium">Roll No</th>}
              {userType === 'students' && <th className="px-6 py-4 text-left font-medium">Parent ID</th>}
              {userType === 'parents' && <th className="px-6 py-4 text-left font-medium">Child ID</th>}
              <th className="px-6 py-4 text-left font-medium">Status</th>
              <th className="px-6 py-4 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length > 0 ? users.map((u: any) => {
              const linkedParent = userType === 'students' 
                ? parents.find((p: any) => p.linkedAccounts?.includes(u.userId))
                : null;
              const linkedStudent = userType === 'parents' 
                ? students.find((s: any) => u.linkedAccounts?.includes(s.userId))
                : null;

              return (
                <tr key={u.id} className="hover:bg-muted/50" data-testid={`user-row-${u.userId}`}>
                  <td className="px-6 py-4 font-mono text-sm">{u.userId}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-muted-foreground">{u.email || 'No email'}</p>
                    </div>
                  </td>
                  {userType === 'students' && (
                    <>
                      <td className="px-6 py-4">{u.rollNumber || '-'}</td>
                      <td className="px-6 py-4 font-mono text-sm">
                        {linkedParent?.userId || 'No parent linked'}
                      </td>
                    </>
                  )}
                  {userType === 'parents' && (
                    <td className="px-6 py-4 font-mono text-sm">
                      {linkedStudent?.userId || 'No child linked'}
                    </td>
                  )}
                  <td className="px-6 py-4">
                    <Badge 
                      variant={u.isActive ? "default" : "secondary"}
                      className={u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-primary hover:underline"
                        data-testid={`button-edit-${u.userId}`}
                      >
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-yellow-500 hover:underline"
                        onClick={() => handlePasswordReset(u.userId, u.role)}
                        data-testid={`button-reset-password-${u.userId}`}
                      >
                        Reset Password
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className={u.isActive ? 'text-red-500 hover:underline' : 'text-green-500 hover:underline'}
                        onClick={() => handleStatusChange(u.userId, !u.isActive)}
                        data-testid={`button-toggle-status-${u.userId}`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={userType === 'students' ? 6 : 5} className="px-6 py-8 text-center text-muted-foreground">
                  No {userType} found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      <div className="p-4 border-t border-border flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Showing {users.length} {userType}</p>
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" disabled>Previous</Button>
          <Button size="sm" className="bg-primary">1</Button>
          <Button size="sm" variant="outline" disabled>Next</Button>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 p-4 flex items-center justify-center">
          <div className="text-foreground">Loading users...</div>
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
                    <Users className="mr-2" size={28} />
                    User Management
                  </h1>
                  <p className="text-muted-foreground">Manage students, parents, and teacher accounts</p>
                </div>
                <div className="flex space-x-2 mt-4 md:mt-0">
                  <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary hover:opacity-90" data-testid="button-add-student">
                        <Plus size={16} className="mr-2" />
                        Add Student
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-card border-border max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add New Student</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6 p-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label>Student Name *</Label>
                            <Input
                              placeholder="Enter full name"
                              value={newUser.name}
                              onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                              data-testid="input-student-name"
                            />
                          </div>
                          <div>
                            <Label>Roll Number *</Label>
                            <Input
                              type="number"
                              placeholder="e.g., 25"
                              value={newUser.rollNumber}
                              onChange={(e) => setNewUser(prev => ({ ...prev, rollNumber: e.target.value }))}
                              data-testid="input-roll-number"
                            />
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label>Date of Birth</Label>
                            <Input
                              type="date"
                              value={newUser.dateOfBirth}
                              onChange={(e) => setNewUser(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                              data-testid="input-date-of-birth"
                            />
                          </div>
                          <div>
                            <Label>Email Address</Label>
                            <Input
                              type="email"
                              placeholder="student@example.com"
                              value={newUser.email}
                              onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                              data-testid="input-student-email"
                            />
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label>Parent Name</Label>
                            <Input
                              placeholder="Enter parent/guardian name"
                              value={newUser.parentName}
                              onChange={(e) => setNewUser(prev => ({ ...prev, parentName: e.target.value }))}
                              data-testid="input-parent-name"
                            />
                          </div>
                          <div>
                            <Label>Parent Email</Label>
                            <Input
                              type="email"
                              placeholder="parent@example.com"
                              value={newUser.parentEmail}
                              onChange={(e) => setNewUser(prev => ({ ...prev, parentEmail: e.target.value }))}
                              data-testid="input-parent-email"
                            />
                          </div>
                        </div>

                        <Card className="bg-muted">
                          <CardContent className="p-4">
                            <h4 className="font-medium mb-3">Auto-Generated IDs:</h4>
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Student ID:</p>
                                <p className="font-mono font-bold text-accent">
                                  {generateNextUserId('student', allUsers.map((u: any) => u.userId))}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Parent ID:</p>
                                <p className="font-mono font-bold text-primary">
                                  {generateNextUserId('parent', allUsers.map((u: any) => u.userId))}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Student Password:</p>
                                <p className="font-mono">stud1234</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Parent Password:</p>
                                <p className="font-mono">pare1234</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <div className="flex justify-end space-x-4">
                          <Button 
                            variant="outline" 
                            onClick={() => setIsAddModalOpen(false)}
                            data-testid="button-cancel-add"
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleCreateStudent}
                            disabled={createUserMutation.isPending}
                            data-testid="button-create-student"
                          >
                            {createUserMutation.isPending ? "Creating..." : "Create Student & Parent"}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Link href="/teacher/dashboard">
                    <Button variant="outline" className="glass-card" data-testid="button-back-dashboard">
                      <ArrowLeft size={16} className="mr-2" />
                      Back to Dashboard
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Tab Navigation */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 glass-card mb-6">
                  <TabsTrigger value="students" data-testid="tab-students">
                    Students ({students.length})
                  </TabsTrigger>
                  <TabsTrigger value="parents" data-testid="tab-parents">
                    Parents ({parents.length})
                  </TabsTrigger>
                  <TabsTrigger value="teachers" data-testid="tab-teachers">
                    Teachers ({teachers.length})
                  </TabsTrigger>
                </TabsList>

                {/* Search and Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                    <Input
                      placeholder="Search by name or ID..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48" data-testid="select-status-filter">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" className="glass-card" data-testid="button-filter">
                    <Filter size={16} className="mr-2" />
                    Filter
                  </Button>
                </div>

                <TabsContent value="students">
                  {renderUserTable(filterUsers(students), 'students')}
                </TabsContent>

                <TabsContent value="parents">
                  {renderUserTable(filterUsers(parents), 'parents')}
                </TabsContent>

                <TabsContent value="teachers">
                  {renderUserTable(filterUsers(teachers), 'teachers')}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
