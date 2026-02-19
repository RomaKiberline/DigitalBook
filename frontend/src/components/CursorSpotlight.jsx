import { useEffect, useState, useRef } from 'react';
import '../styles/cursor-spotlight.css';

function CursorSpotlight() {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const rafRef = useRef(null);
  const pendingUpdate = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      pendingUpdate.current = {
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      };

      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          setPosition(pendingUpdate.current);
          rafRef.current = null;
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div 
      className="cursor-spotlight"
      style={{
        '--cursor-x': `${position.x}%`,
        '--cursor-y': `${position.y}%`,
      }}
    />
  );
}

export default CursorSpotlight;
