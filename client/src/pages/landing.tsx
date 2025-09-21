import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Users, Presentation, BookOpen, BarChart3, MessageSquare, Target, Clock, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="glass-card fixed top-0 left-0 right-0 z-50 m-4 rounded-lg" data-testid="navigation">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 gradient-bg rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold">LFIS AlphaTrack</h1>
              <p className="text-sm text-muted-foreground">Little Flower International School</p>
            </div>
          </div>
          
          <Link href="/login">
            <Button className="gradient-bg hover:opacity-90" data-testid="button-login">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 p-4">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="mb-8 floating-animation">
              <div className="w-24 h-24 gradient-bg rounded-2xl mx-auto flex items-center justify-center mb-4 glow-effect">
                <GraduationCap className="text-white" size={48} />
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              LFIS AlphaTrack
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Smart Academic Tracking for Class 10 Alpha Students at Little Flower International School, Mau
            </p>
            <Link href="/login">
              <Button size="lg" className="gradient-bg hover:opacity-90 glow-effect text-lg px-8 py-4" data-testid="button-get-started">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Features Showcase */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="glass-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 gradient-bg rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <BookOpen className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold mb-4">For Students</h3>
                <p className="text-muted-foreground mb-4">Track Your Progress</p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-center"><Target className="text-accent mr-2" size={16} />Board exam countdown</li>
                  <li className="flex items-center"><Clock className="text-accent mr-2" size={16} />24-hour activity logging</li>
                  <li className="flex items-center"><BarChart3 className="text-accent mr-2" size={16} />AI study insights</li>
                  <li className="flex items-center"><Star className="text-accent mr-2" size={16} />Grade tracking</li>
                  <li className="flex items-center"><BookOpen className="text-accent mr-2" size={16} />Assignment management</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="glass-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 gradient-bg rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <Users className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold mb-4">For Parents</h3>
                <p className="text-muted-foreground mb-4">Monitor Performance</p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-center"><BarChart3 className="text-accent mr-2" size={16} />Real-time progress updates</li>
                  <li className="flex items-center"><Clock className="text-accent mr-2" size={16} />Study pattern analysis</li>
                  <li className="flex items-center"><MessageSquare className="text-accent mr-2" size={16} />Teacher communication</li>
                  <li className="flex items-center"><Target className="text-accent mr-2" size={16} />Performance predictions</li>
                  <li className="flex items-center"><Star className="text-accent mr-2" size={16} />Achievement notifications</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="glass-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 gradient-bg rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <Presentation className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold mb-4">For Teachers</h3>
                <p className="text-muted-foreground mb-4">Manage Class</p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-center"><Users className="text-accent mr-2" size={16} />User management</li>
                  <li className="flex items-center"><Star className="text-accent mr-2" size={16} />Grade entry system</li>
                  <li className="flex items-center"><BookOpen className="text-accent mr-2" size={16} />Assignment distribution</li>
                  <li className="flex items-center"><BarChart3 className="text-accent mr-2" size={16} />Analytics dashboard</li>
                  <li className="flex items-center"><MessageSquare className="text-accent mr-2" size={16} />Parent communication</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <footer className="glass-card p-8 rounded-lg text-center">
            <h4 className="text-lg font-bold mb-2">Little Flower International School, Mau</h4>
            <p className="text-muted-foreground mb-2">Excellence in Education Since 1995</p>
            <p className="text-sm text-muted-foreground">Contact: info@lfismau.edu.in | +91-5362-123456</p>
            <p className="text-xs text-muted-foreground mt-4">© 2024 LFIS AlphaTrack. All rights reserved.</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
