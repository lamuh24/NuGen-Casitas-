export const mobileInput = {
  joystick: { x: 0, y: 0 },
  lookDelta: { x: 0, y: 0 },
  jumpRequest: null as string | null,
  jump: false,
};

export const isTouchDevice = () => {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    // @ts-ignore
    (navigator.msMaxTouchPoints > 0)
  );
};
