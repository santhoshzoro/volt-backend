import { useState, useEffect } from 'react';
import SplitFlapText from './SplitFlapText';

export default function DropTimer({ targetDate }) {
  // Initial state is exactly 11 characters to create the correct number of flaps
  const [timeLeft, setTimeLeft] = useState('00:00:00:00');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft(' DROP LIVE '); // Exactly 11 characters to match
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
      const seconds = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');

      // Force the string to include Days so it perfectly fills all 11 flaps
      setTimeLeft(`${days}:${hours}:${minutes}:${seconds}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px 0' }}>
       <p className="mono" style={{ color: 'var(--lime)', margin: '0 0 10px 0', fontSize: '12px', letterSpacing: '2px' }}>NEXT DROP IN</p>
      <SplitFlapText 
        words={[timeLeft]} 
        flipDuration={0.1} 
        stagger={0} 
        cycleDelay={1000} 
        charset="0123456789: DROP LIVE!" 
        flipsPerChar={1} 
        tileColor="var(--panel)" 
        textColor="var(--white)" 
        fontSize="clamp(16px, 5.5vw, 52px)"
        gap="clamp(2px, 1vw, 6px)"
        tileRadius="clamp(4px, 1vw, 8px)"
        />
    </div>
  );
}