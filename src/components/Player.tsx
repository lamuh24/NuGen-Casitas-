import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, Euler } from 'three';
import { useSphere } from '@react-three/cannon';
import { mobileInput, isTouchDevice } from '../store';

interface PlayerProps {
  onRoomChange?: (room: string) => void;
  onPositionChange?: (pos: [number, number, number]) => void;
  startPosition?: [number, number, number];
  teleportTarget?: [number, number, number] | null;
  onTeleportComplete?: () => void;
}

const Player: React.FC<PlayerProps> = ({ 
  onRoomChange, 
  onPositionChange, 
  startPosition = [0, 1.63, 6],
  teleportTarget,
  onTeleportComplete
}) => {
  const { camera, gl } = useThree();
  const lastRoom = useRef('');
  const bobTimer = useRef(0);
  const isMouseDown = useRef(false);

  // Consolidated Mouse Tracking (Walk & Look)
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.code] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const element = gl.domElement;
    
    const handleDown = (e: MouseEvent) => {
      if (e.target !== element) return;
      isMouseDown.current = true;
      isDragging.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleUp = () => {
      isMouseDown.current = false;
      isDragging.current = false;
    };

    const handleMove = (e: MouseEvent) => {
      if (isDragging.current) {
        const deltaX = e.clientX - lastMousePos.current.x;
        const deltaY = e.clientY - lastMousePos.current.y;
        targetEuler.current.y -= deltaX * 0.005;
        targetEuler.current.x -= deltaY * 0.005;
        targetEuler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetEuler.current.x));
        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };

    element.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mousemove', handleMove);
    
    return () => {
      element.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
    };
  }, [gl]);

  // Player physics body
  const [ref, api] = useSphere(() => ({
    mass: 1,
    type: 'Dynamic',
    position: startPosition,
    args: [0.18], 
    fixedRotation: true,
  }));

  // Velocity tracking
  const velocity = useRef([0, 0, 0]);
  useEffect(() => {
    const unsubscribe = api.velocity.subscribe((v) => (velocity.current = v));
    return unsubscribe;
  }, [api.velocity]);

  const smoothedVelocity = useRef(new Vector3());

  // Position tracking
  const pos = useRef([0, 0, 0]);
  useEffect(() => {
    const unsubscribe = api.position.subscribe((p) => (pos.current = p));
    return unsubscribe;
  }, [api.position]);

  // Teleport logic
  useEffect(() => {
    if (teleportTarget) {
      api.position.set(teleportTarget[0], 1.63, teleportTarget[2]);
      api.velocity.set(0, 0, 0);
      onTeleportComplete?.();
    }
  }, [teleportTarget, api, onTeleportComplete]);

  // Rotation tracking
  const targetEuler = useRef(new Euler(0, 0, 0, 'YXZ'));
  const currentEuler = useRef(new Euler(0, 0, 0, 'YXZ'));

  useFrame((state, delta) => {
    const touchMode = isTouchDevice();

    // --- Camera Rotation Logic ---
    if (touchMode) {
      targetEuler.current.y -= mobileInput.lookDelta.x * 0.005;
      targetEuler.current.x -= mobileInput.lookDelta.y * 0.005;
      targetEuler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetEuler.current.x));
    }
    
    // Smoothly interpolate current rotation towards target (Both Desktop & Mobile)
    currentEuler.current.x += (targetEuler.current.x - currentEuler.current.x) * 15 * delta;
    currentEuler.current.y += (targetEuler.current.y - currentEuler.current.y) * 15 * delta;
    camera.quaternion.setFromEuler(currentEuler.current);

    if (touchMode) {
      mobileInput.lookDelta.x = 0;
      mobileInput.lookDelta.y = 0;
    }

    // --- Movement Logic (WASD + Mouse) ---
    const inputDirection = new Vector3();

    if (touchMode) {
      inputDirection.x = mobileInput.joystick.x;
      inputDirection.z = mobileInput.joystick.y;
    } else {
      // Keyboard Controls (WASD / Arrows)
      if (keys.current['KeyW'] || keys.current['ArrowUp']) inputDirection.z -= 1;
      if (keys.current['KeyS'] || keys.current['ArrowDown']) inputDirection.z += 1;
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) inputDirection.x -= 1;
      if (keys.current['KeyD'] || keys.current['ArrowRight']) inputDirection.x += 1;
      
      // Legacy Mouse Only (Hold Left Click to Walk Forward)
      if (isMouseDown.current && inputDirection.length() === 0) {
        inputDirection.z -= 1;
      }
    }

    if (inputDirection.length() > 0) {
      inputDirection.normalize();
    }

    // Rotate direction by camera's Y rotation
    inputDirection.applyEuler(new Euler(0, currentEuler.current.y, 0));

    const walkSpeed = 4.5; // Slightly slower for better control by non-gamers
    const targetVelocity = inputDirection.multiplyScalar(walkSpeed);
    
    const lerpFactor = 10 * delta;
    smoothedVelocity.current.lerp(targetVelocity, lerpFactor);

    // Apply velocity
    api.velocity.set(smoothedVelocity.current.x, velocity.current[1], smoothedVelocity.current.z);

    // --- Room Jump Request (UI Triggered) ---
    if (mobileInput.jumpRequest) {
      const room = mobileInput.jumpRequest;
      mobileInput.jumpRequest = null;
      if (room === 'Living Room') api.position.set(-1.5, 1.63, 1.0);
      if (room === 'Kitchen') api.position.set(-2.1, 1.63, -2.0);
      if (room === 'Bedroom 1' || room === 'Bedroom') api.position.set(1.87, 1.63, -1.0);
      if (room === 'Bedroom 2') api.position.set(2.1, 1.63, 1.8);
      if (room === 'Bathroom') api.position.set(-0.04, 1.63, -0.8);
      if (room === 'Outside') api.position.set(0, 1.63, 6);
      api.velocity.set(0, 0, 0);
    }

    // --- Camera Sync & Head Bob ---
    camera.position.set(pos.current[0], 1.63, pos.current[2]);

    const horizontalVelocity = Math.sqrt(velocity.current[0] ** 2 + velocity.current[2] ** 2);
    
    if (horizontalVelocity > 0.1) {
      bobTimer.current += delta * 10;
      const bobY = Math.sin(bobTimer.current) * 0.04;
      const bobX = Math.cos(bobTimer.current * 0.5) * 0.03;
      const rightVec = new Vector3(1, 0, 0).applyEuler(new Euler(0, currentEuler.current.y, 0));
      camera.position.add(rightVec.multiplyScalar(bobX));
      camera.position.y += bobY;
    }

    // --- Room Detection ---
    const x = pos.current[0];
    const z = pos.current[2];
    let currentRoom = 'Living Room';

    if (x < -3.1 || x > 3.1 || z < -2.8 || z > 2.8) currentRoom = 'Outside';
    else if (x > 1.1) currentRoom = 'Bedroom';
    else if (x > -0.7 && x <= 1.1 && z < -1.0) currentRoom = 'Bathroom';
    else if (x <= -0.7 && z < -1.0) currentRoom = 'Kitchen';

    if (currentRoom !== lastRoom.current) {
      lastRoom.current = currentRoom;
      onRoomChange?.(currentRoom);
    }

    onPositionChange?.([x, pos.current[1], z]);
  });

  return (
    <mesh ref={ref as any}>
      <sphereGeometry args={[0.4]} />
      <meshStandardMaterial transparent opacity={0} />
    </mesh>
  );
};

export default Player;

