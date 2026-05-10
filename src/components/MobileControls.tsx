import React, { useState, useRef } from 'react';
import { mobileInput } from '../store';

export const MobileControls: React.FC = () => {
  const [joystickData, setJoystickData] = useState({ x: 0, y: 0, active: false });
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const joystickTouchId = useRef<number | null>(null);
  const lookTouchId = useRef<number | null>(null);
  const lastLookPos = useRef({ x: 0, y: 0 });

  // ─── Joystick Handlers ───
  const handleJoystickStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    const touch = e.changedTouches[0];
    joystickTouchId.current = touch.identifier;
    setJoystickData(prev => ({ ...prev, active: true }));
    updateJoystick(touch);
  };

  const updateJoystick = (touch: React.Touch) => {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = rect.width / 2;
    const angle = Math.atan2(dy, dx);
    const clampedDistance = Math.min(distance, maxDistance);
    const x = Math.cos(angle) * clampedDistance;
    const y = Math.sin(angle) * clampedDistance;
    setJoystickData({ x, y, active: true });
    mobileInput.joystick.x = x / maxDistance;
    mobileInput.joystick.y = y / maxDistance;
  };

  const handleJoystickMove = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (joystickTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joystickTouchId.current) {
        updateJoystick(e.changedTouches[i]);
        break;
      }
    }
  };

  const handleJoystickEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joystickTouchId.current) {
        joystickTouchId.current = null;
        setJoystickData({ x: 0, y: 0, active: false });
        mobileInput.joystick = { x: 0, y: 0 };
        break;
      }
    }
  };

  // ─── Look Handlers ───
  const handleLookStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    const touch = e.changedTouches[0];
    lookTouchId.current = touch.identifier;
    lastLookPos.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookMove = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (lookTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId.current) {
        const touch = e.changedTouches[i];
        const dx = touch.clientX - lastLookPos.current.x;
        const dy = touch.clientY - lastLookPos.current.y;
        mobileInput.lookDelta.x += dx;
        mobileInput.lookDelta.y += dy;
        lastLookPos.current = { x: touch.clientX, y: touch.clientY };
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId.current) {
        lookTouchId.current = null;
        break;
      }
    }
  };

  return (
    <div className="absolute inset-0 z-40 select-none pointer-events-none" style={{ touchAction: 'none' }}>
      
      {/* Look Area — covers right 60% of screen, BEHIND buttons */}
      <div
        className="absolute inset-0 pointer-events-auto"
        style={{ left: '35%', touchAction: 'none' }}
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
      />

      {/* Joystick Area — bottom left */}
      <div
        className="absolute pointer-events-auto flex items-center justify-center"
        style={{ bottom: 40, left: 28, width: 140, height: 140, touchAction: 'none' }}
        onTouchStart={handleJoystickStart}
        onTouchMove={handleJoystickMove}
        onTouchEnd={handleJoystickEnd}
        onTouchCancel={handleJoystickEnd}
      >
        <div
          ref={joystickBaseRef}
          style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.2)',
            position: 'relative', backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              position: 'absolute', width: 44, height: 44, borderRadius: '50%',
              background: joystickData.active ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)',
              border: '1.5px solid rgba(255,255,255,0.6)',
              left: '50%', top: '50%',
              transform: `translate(calc(-50% + ${joystickData.x}px), calc(-50% + ${joystickData.y}px))`,
              transition: joystickData.active ? 'none' : 'transform 0.15s ease-out',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          />
        </div>
      </div>

      {/* Jump Button — bottom right */}
      <button
        className="absolute pointer-events-auto"
        style={{
          bottom: 50, right: 40, width: 60, height: 60, borderRadius: '50%',
          background: 'rgba(255,255,255,0.15)', border: '1.5px solid rgba(255,255,255,0.25)',
          backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: 28, lineHeight: 1, touchAction: 'none',
        }}
        onPointerDown={() => (mobileInput.jump = true)}
        onPointerUp={() => (mobileInput.jump = false)}
        onPointerCancel={() => (mobileInput.jump = false)}
      >
        ↑
      </button>

      {/* Teleport Buttons — top right */}
      <div className="absolute pointer-events-auto" style={{ top: 80, right: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[
          { name: 'Living', id: 'Living Room' },
          { name: 'Kitchen', id: 'Kitchen' },
          { name: 'Bed', id: 'Bedroom 1' },
          { name: 'Out', id: 'Outside' },
        ].map((room) => (
          <button
            key={room.id}
            onClick={() => (mobileInput.jumpRequest = room.id)}
            style={{
              background: 'rgba(0,0,0,0.5)', color: 'white',
              padding: '6px 10px', borderRadius: 10, fontSize: 10,
              fontWeight: 700, border: '1px solid rgba(255,255,255,0.08)',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              backdropFilter: 'blur(6px)', textAlign: 'right',
              touchAction: 'none',
            }}
          >
            {room.name}
          </button>
        ))}
      </div>
    </div>
  );
};
