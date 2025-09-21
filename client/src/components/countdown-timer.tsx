import { useState, useEffect } from "react";

interface CountdownTimerProps {
  targetDate: string; // YYYY-MM-DD format
  label?: string;
}

export default function CountdownTimer({ targetDate, label = "Board Exams" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const targetDateTime = new Date(`${targetDate} 09:00:00`).getTime();
      const now = new Date().getTime();
      const difference = targetDateTime - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="text-center" data-testid="countdown-timer">
      <h2 className="text-xl font-bold mb-4">🎯 {label} Countdown</h2>
      <div className="text-4xl font-bold text-accent mb-2" data-testid="text-countdown">
        {timeLeft.days} Days
      </div>
      <p className="text-muted-foreground mb-4">Until {new Date(targetDate).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })}</p>
      <div className="flex justify-center space-x-4 text-sm">
        <div className="text-center">
          <div className="text-lg font-semibold">{timeLeft.hours}</div>
          <div className="text-muted-foreground">Hours</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold">{timeLeft.minutes}</div>
          <div className="text-muted-foreground">Minutes</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold">{timeLeft.seconds}</div>
          <div className="text-muted-foreground">Seconds</div>
        </div>
      </div>
    </div>
  );
}
