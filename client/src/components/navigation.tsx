import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { getUserDisplayRole } from "@/lib/auth";
import { GraduationCap, Bell, LogOut } from "lucide-react";

export default function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user || location === "/" || location === "/login") {
    return null;
  }

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <nav className="glass-card fixed top-0 left-0 right-0 z-50 m-4 rounded-lg" data-testid="navigation">
      <div className="flex items-center justify-between p-4">
        <Link href={`/${user.role}/dashboard`} className="flex items-center space-x-3" data-testid="link-home">
          <div className="w-10 h-10 gradient-bg rounded-lg flex items-center justify-center">
            <GraduationCap className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">LFIS AlphaTrack</h1>
            <p className="text-sm text-muted-foreground">Little Flower International School</p>
          </div>
        </Link>
        
        <div className="hidden md:flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium" data-testid="text-username">{user.name}</p>
            <p className="text-xs text-muted-foreground" data-testid="text-role">
              {getUserDisplayRole(user.role)}
              {user.rollNumber && ` • Roll No: ${user.rollNumber}`}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="glass-card rounded-lg hover:bg-muted"
            data-testid="button-notifications"
          >
            <Bell size={18} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="glass-card rounded-lg hover:bg-muted"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut size={18} />
          </Button>
        </div>
      </div>
    </nav>
  );
}
