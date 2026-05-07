import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, Euler } from 'three';
import { useSphere } from '@react-three/cannon';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { mobileInput, isTouchDevice } from '../store';

interface PlayerProps {
  onRoomChange?: (room: string) => void;
  onPositionChange?: (pos: [number, number, number]) => void;
  startPosition?: [number, number, number];
}

const Player: React.FC<PlayerProps> = ({ onRoomChange, onPositionChange, startPosition = [0, 1.63, 6] }) => {
  const { camera } = useThree();
  const movement = useKeyboardControls();
  const lastRoom = useRef('');
  const bobTimer = useRef(0);

  // Player physics body (sphere for smooth movement over small bumps)
  const [ref, api] = useSphere(() => ({
    mass: 1,
    type: 'Dynamic',
    position: startPosition,
    args: [0.18], // radius
    fixedRotation: true, // Prevent the player from rolling like a ball
  }));

  // Velocity tracking
  const velocity = useRef([0, 0, 0]);
  useEffect(() => {
    const unsubscribe = api.velocity.subscribe((v) => (velocity.current = v));
    return unsubscribe;
  }, [api.velocity]);

  // Smoothed velocity for internal calculations
  const smoothedVelocity = useRef(new Vector3());

  // Position tracking
  const pos = useRef([0, 0, 0]);
  useEffect(() => {
    const unsubscribe = api.position.subscribe((p) => (pos.current = p));
    return unsubscribe;
  }, [api.position]);

  // Rotation tracking for mobile
  const targetEuler = useRef(new Euler(0, 0, 0, 'YXZ'));
  const currentEuler = useRef(new Euler(0, 0, 0, 'YXZ'));

  useFrame((state, delta) => {
    const { forward, backward, left, right, jump } = movement;
    const touchMode = isTouchDevice();

    // --- Camera Rotation Logic ---
    if (touchMode) {
      // Accumulate target rotation from mobile input
      targetEuler.current.y -= mobileInput.lookDelta.x * 0.005;
      targetEuler.current.x -= mobileInput.lookDelta.y * 0.005;
      // Clamp pitch to avoid flipping
      targetEuler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetEuler.current.x));

      // Smoothly interpolate current rotation towards target
      currentEuler.current.x += (targetEuler.current.x - currentEuler.current.x) * 15 * delta;
      currentEuler.current.y += (targetEuler.current.y - currentEuler.current.y) * 15 * delta;

      camera.quaternion.setFromEuler(currentEuler.current);

      // Reset deltas
      mobileInput.lookDelta.x = 0;
      mobileInput.lookDelta.y = 0;
    } else {
      // Desktop uses PointerLockControls, so we just sync our euler tracking
      targetEuler.current.setFromQuaternion(camera.quaternion);
      currentEuler.current.copy(targetEuler.current);
    }

    // --- Movement Logic ---
    const inputDirection = new Vector3();

    if (touchMode) {
      // Joystick input (x is left/right, y is forward/backward)
      inputDirection.x = mobileInput.joystick.x;
      inputDirection.z = mobileInput.joystick.y;
    } else {
      if (forward) inputDirection.z -= 1;
      if (backward) inputDirection.z += 1;
      if (left) inputDirection.x -= 1;
      if (right) inputDirection.x += 1;
    }

    if (inputDirection.length() > 1) {
      inputDirection.normalize();
    }

    // Rotate direction by camera's Y rotation
    inputDirection.applyEuler(new Euler(0, currentEuler.current.y, 0));

    const targetVelocity = inputDirection.multiplyScalar(6); // Normal walking speed
    
    // Smoothly transition current velocity towards target velocity
    const lerpFactor = 10 * delta;
    smoothedVelocity.current.lerp(targetVelocity, lerpFactor);

    // Apply velocity to physics body
    api.velocity.set(smoothedVelocity.current.x, velocity.current[1], smoothedVelocity.current.z);

    // Jump logic (Desktop & Mobile)
    const canJump = Math.abs(velocity.current[1]) < 0.05;
    if ((jump || mobileInput.jump) && canJump) {
      api.velocity.set(velocity.current[0], 5, velocity.current[2]);
    }

    // --- Jump to Room Logic ---
    if (mobileInput.jumpRequest) {
      const room = mobileInput.jumpRequest;
      mobileInput.jumpRequest = null;
      if (room === 'Living Room') api.position.set(-1.5, 1.63, 1.0);
      if (room === 'Kitchen') api.position.set(-2.1, 1.63, -2.0);
      if (room === 'Bedroom 1') api.position.set(1.87, 1.63, -1.0);
      if (room === 'Bedroom 2') api.position.set(2.1, 1.63, 1.8);
      if (room === 'Bathroom') api.position.set(-0.04, 1.63, -0.8);
      if (room === 'Outside') api.position.set(0, 1.63, 6);
      api.velocity.set(0, 0, 0);
    }

    // --- Camera Sync & Head Bob ---
    // Fixed eye-level at 1.63 units (approx 5'8" height)
    camera.position.set(pos.current[0], 1.63, pos.current[2]);

    const isMoving = inputDirection.length() > 0.1;
    const horizontalVelocity = Math.sqrt(velocity.current[0] ** 2 + velocity.current[2] ** 2);
    
    if (isMoving && horizontalVelocity > 0.1) {
      bobTimer.current += delta * 12; // Speed of walking step
      // Simulate vertical bounce (Y) and horizontal sway (X)
      const bobY = Math.sin(bobTimer.current) * 0.06;
      const bobX = Math.cos(bobTimer.current * 0.5) * 0.04;
      
      // Apply bobbing to position relative to the camera's looking direction
      const right = new Vector3(1, 0, 0).applyEuler(new Euler(0, currentEuler.current.y, 0));
      camera.position.add(right.multiplyScalar(bobX));
      camera.position.y += bobY;
      
      // Simulate footstep audio trigger at bottom of bob (sin approx -1)
      if (Math.sin(bobTimer.current) < -0.95) {
         // Placeholder: playFootstepAudio(currentRoom);
      }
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
