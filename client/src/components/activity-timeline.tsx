import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity } from "@shared/schema";

interface ActivityTimelineProps {
  activities: Activity[];
  onAddActivity: (activity: any) => void;
  onUpdateActivity: (id: string, updates: any) => void;
  onDeleteActivity: (id: string) => void;
}

const ACTIVITY_CATEGORIES = [
  "Study",
  "Assignment Work", 
  "Reading & Research",
  "Practice & Problem Solving",
  "Entertainment",
  "Physical Activities",
  "Life Skills",
  "Distractions"
];

const SUBJECTS = [
  "Mathematics",
  "Physics", 
  "Chemistry",
  "Biology",
  "English",
  "Hindi",
  "Social Science"
];

const MOOD_OPTIONS = ["😊", "😐", "😔", "😴", "🔥"];

export default function ActivityTimeline({ 
  activities, 
  onAddActivity, 
  onUpdateActivity, 
  onDeleteActivity 
}: ActivityTimelineProps) {
  const [newActivity, setNewActivity] = useState({
    startTime: "",
    endTime: "",
    category: "",
    subject: "",
    description: "",
    qualityRating: 3,
    moodRating: "😊"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newActivity.startTime && newActivity.endTime && newActivity.category) {
      onAddActivity({
        ...newActivity,
        date: new Date().toISOString().split('T')[0]
      });
      setNewActivity({
        startTime: "",
        endTime: "",
        category: "",
        subject: "",
        description: "",
        qualityRating: 3,
        moodRating: "😊"
      });
    }
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      slots.push({
        hour,
        label: hour.toString().padStart(2, '0'),
        activities: activities.filter(activity => {
          const startHour = parseInt(activity.startTime.split(':')[0]);
          return startHour === hour;
        })
      });
    }
    return slots;
  };

  return (
    <div className="space-y-6" data-testid="activity-timeline">
      {/* Activity Creation Form */}
      <div className="glass-card p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-4">Add Activity</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Time</label>
              <Input
                type="time"
                value={newActivity.startTime}
                onChange={(e) => setNewActivity(prev => ({ ...prev, startTime: e.target.value }))}
                data-testid="input-start-time"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Time</label>
              <Input
                type="time"
                value={newActivity.endTime}
                onChange={(e) => setNewActivity(prev => ({ ...prev, endTime: e.target.value }))}
                data-testid="input-end-time"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <Select 
              value={newActivity.category} 
              onValueChange={(value) => setNewActivity(prev => ({ ...prev, category: value }))}
            >
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {ACTIVITY_CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Subject (Optional)</label>
            <Select 
              value={newActivity.subject} 
              onValueChange={(value) => setNewActivity(prev => ({ ...prev, subject: value }))}
            >
              <SelectTrigger data-testid="select-subject">
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map(subject => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Input
              placeholder="What did you work on?"
              value={newActivity.description}
              onChange={(e) => setNewActivity(prev => ({ ...prev, description: e.target.value }))}
              data-testid="input-description"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Quality Rating</label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map(rating => (
                  <button
                    key={rating}
                    type="button"
                    className={`text-2xl ${rating <= newActivity.qualityRating ? 'text-accent' : 'text-muted-foreground'}`}
                    onClick={() => setNewActivity(prev => ({ ...prev, qualityRating: rating }))}
                    data-testid={`rating-${rating}`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Mood</label>
              <div className="flex space-x-2">
                {MOOD_OPTIONS.map(mood => (
                  <button
                    key={mood}
                    type="button"
                    className={`text-2xl p-1 rounded ${newActivity.moodRating === mood ? 'bg-accent/20' : ''}`}
                    onClick={() => setNewActivity(prev => ({ ...prev, moodRating: mood }))}
                    data-testid={`mood-${mood}`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <Button type="submit" className="w-full" data-testid="button-add-activity">
            Add Activity
          </Button>
        </form>
      </div>

      {/* 24-Hour Timeline */}
      <div className="glass-card p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-4">24-Hour Timeline</h3>
        <div className="bg-muted p-4 rounded-lg">
          {/* Time headers */}
          <div className="grid grid-cols-24 gap-1 mb-4">
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} className="text-xs text-center">
                {i.toString().padStart(2, '0')}
              </div>
            ))}
          </div>
          
          {/* Timeline with activities */}
          <div className="grid grid-cols-24 gap-1 min-h-32">
            {getTimeSlots().map(slot => (
              <div 
                key={slot.hour} 
                className="timeline-slot relative"
                data-testid={`timeslot-${slot.hour}`}
              >
                {slot.activities.map(activity => (
                  <div
                    key={activity.id}
                    className="activity-block p-1 text-xs text-white mb-1"
                    onClick={() => {
                      if (confirm('Delete this activity?')) {
                        onDeleteActivity(activity.id);
                      }
                    }}
                    data-testid={`activity-${activity.id}`}
                  >
                    <div className="font-medium">{activity.category}</div>
                    <div>{activity.startTime}-{activity.endTime}</div>
                    {activity.subject && <div>{activity.subject}</div>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-lg text-center">
          <h4 className="font-medium mb-2">Total Study Time</h4>
          <p className="text-2xl font-bold text-accent" data-testid="text-total-study">
            {Math.round(activities.filter(a => a.category === 'Study').length * 1.5)}h
          </p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h4 className="font-medium mb-2">Activities Logged</h4>
          <p className="text-2xl font-bold text-primary" data-testid="text-activities-count">
            {activities.length}
          </p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h4 className="font-medium mb-2">Avg Quality</h4>
          <p className="text-2xl font-bold text-secondary" data-testid="text-avg-quality">
            {activities.length > 0 
              ? (activities.reduce((sum, a) => sum + (a.qualityRating || 0), 0) / activities.length).toFixed(1)
              : '0'}⭐
          </p>
        </div>
        <div className="glass-card p-4 rounded-lg text-center">
          <h4 className="font-medium mb-2">Most Common Mood</h4>
          <p className="text-2xl" data-testid="text-common-mood">
            {activities.length > 0 ? activities[0].moodRating || '😊' : '😊'}
          </p>
        </div>
      </div>
    </div>
  );
}
