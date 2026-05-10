export interface WallData {
  start: [number, number];
  end: [number, number];
  height: number;
  hasWindow?: boolean;
  hasDoor?: boolean;
  doorWidth?: number;
  color?: string;
  isExterior?: boolean;
  isBathroom?: boolean;
}

export interface FloorplanData {
  id: string;
  name: string;
  description: string;
  width: number;
  depth: number;
  walls: WallData[];
  startPosition: [number, number, number];
  image?: string;
}

export const floorplans: FloorplanData[] = [
  {
    id: 'nugen-10ft',
    name: 'Nugen 10ft Micro Casita',
    description: 'A ultra-compact 10ft module. Perfect for a backyard office, garden studio, or off-grid mini retreat.',
    width: 3.1,
    depth: 5.9,
    startPosition: [0, 1.63, 4],
    image: '/nugen-10ft.png',
    walls: [
      { start: [-1.55, -2.95], end: [1.55, -2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-1.55, -2.95], end: [-1.55, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [1.55, -2.95], end: [1.55, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-1.55, 2.95], end: [1.55, 2.95], height: 3, hasDoor: true, doorWidth: 1.2, isExterior: true },
      { start: [-1.55, -0.5], end: [0, -0.5], height: 3, isBathroom: true },
      { start: [0, -2.95], end: [0, -0.5], height: 3, hasDoor: true, doorWidth: 0.8, isBathroom: true },
    ]
  },
  {
    id: 'nugen-20ft-a',
    name: 'Nugen 20ft Expandable (A)',
    description: 'The flagship 20ft model (37m²). Features an asymmetric layout with a large living area and twin bedroom wing.',
    width: 6.2,
    depth: 5.9,
    startPosition: [0, 1.63, 5],
    image: '/nugen-20ft.png',
    walls: [
      { start: [-3.1, -2.95], end: [3.1, -2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-3.1, -2.95], end: [-3.1, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [3.1, -2.95], end: [3.1, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-3.1, 2.95], end: [3.1, 2.95], height: 3, hasDoor: true, doorWidth: 2.2, isExterior: true },
      { start: [-0.73, -2.95], end: [-0.73, -0.45], height: 3, isBathroom: true }, 
      { start: [-0.73, -0.45], end: [0.65, -0.45], height: 3, hasDoor: true, doorWidth: 0.8, isBathroom: true }, 
      { start: [0.65, -2.95], end: [0.65, 2.95], height: 3, hasDoor: true, doorWidth: 0.9, color: '#f1f5f9' }, 
      { start: [0.65, 0.45], end: [3.1, 0.45], height: 3, hasDoor: true, doorWidth: 0.8, color: '#f1f5f9' }, 
    ]
  },
  {
    id: 'nugen-20ft-b',
    name: 'Nugen 20ft Expandable (B)',
    description: 'Symmetric 20ft layout. Two corner bedrooms separated by a central high-end bathroom suite.',
    width: 6.2,
    depth: 5.9,
    startPosition: [0, 1.63, 5],
    image: '/nugen-20ft.png',
    walls: [
      { start: [-3.1, -2.95], end: [3.1, -2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-3.1, -2.95], end: [-3.1, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [3.1, -2.95], end: [3.1, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-3.1, 2.95], end: [3.1, 2.95], height: 3, hasDoor: true, doorWidth: 2.2, isExterior: true },
      { start: [-0.6, -2.95], end: [-0.6, -0.55], height: 3, isBathroom: true }, 
      { start: [0.6, -2.95], end: [0.6, -0.55], height: 3, isBathroom: true }, 
      { start: [-0.6, -0.55], end: [0.6, -0.55], height: 3, hasDoor: true, doorWidth: 0.8, isBathroom: true }, 
      { start: [-3.1, 0.35], end: [-0.6, 0.35], height: 3, hasDoor: true, doorWidth: 0.8, color: '#f1f5f9' }, 
      { start: [0.6, 0.35], end: [3.1, 0.35], height: 3, hasDoor: true, doorWidth: 0.8, color: '#f1f5f9' }, 
    ]
  },
  {
    id: 'nugen-30ft',
    name: 'Nugen 30ft Estate Casita',
    description: 'The ultimate 30ft residence (~55m²). Expansive open-plan living with two full-sized master suites.',
    width: 9.3,
    depth: 5.9,
    startPosition: [0, 1.63, 7],
    image: '/nugen-30ft.png',
    walls: [
      { start: [-4.65, -2.95], end: [4.65, -2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-4.65, -2.95], end: [-4.65, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [4.65, -2.95], end: [4.65, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-4.65, 2.95], end: [4.65, 2.95], height: 3, hasDoor: true, doorWidth: 2.2, isExterior: true },
      { start: [-1, -2.95], end: [-1, -0.5], height: 3, isBathroom: true },
      { start: [1, -2.95], end: [1, -0.5], height: 3, isBathroom: true },
      { start: [-1, -0.5], end: [1, -0.5], height: 3, hasDoor: true, doorWidth: 0.8, isBathroom: true },
      { start: [-4.65, 0.5], end: [-1, 0.5], height: 3, hasDoor: true, doorWidth: 0.9, color: '#f1f5f9' },
      { start: [1, 0.5], end: [4.65, 0.5], height: 3, hasDoor: true, doorWidth: 0.9, color: '#f1f5f9' },
    ]
  },
  {
    id: 'nugen-40ft',
    name: 'Nugen 40ft Presidential Casita',
    description: 'The pinnacle of the Nugen range (~74m²). A sprawling three-bedroom residence with expansive glass frontage and premium luxury finishes.',
    width: 12.4,
    depth: 5.9,
    startPosition: [0, 1.63, 10],
    image: '/nugen-40ft.png',
    walls: [
      { start: [-6.2, -2.95], end: [6.2, -2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-6.2, -2.95], end: [-6.2, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [6.2, -2.95], end: [6.2, 2.95], height: 3, hasWindow: true, isExterior: true },
      { start: [-6.2, 2.95], end: [6.2, 2.95], height: 3, hasDoor: true, doorWidth: 2.2, isExterior: true },
      // Interior Dividers
      { start: [-2.5, -2.95], end: [-2.5, -0.5], height: 3, isBathroom: true },
      { start: [2.5, -2.95], end: [2.5, -0.5], height: 3, isBathroom: true },
      { start: [-2.5, -0.5], end: [2.5, -0.5], height: 3, hasDoor: true, doorWidth: 0.8, isBathroom: true },
      // Master Suite Left
      { start: [-6.2, 0.5], end: [-2.5, 0.5], height: 3, hasDoor: true, doorWidth: 0.9, color: '#f1f5f9' },
      // Master Suite Right
      { start: [2.5, 0.5], end: [6.2, 0.5], height: 3, hasDoor: true, doorWidth: 0.9, color: '#f1f5f9' },
      // Third Bedroom Divider
      { start: [0, -2.95], end: [0, -0.5], height: 3, hasDoor: true, doorWidth: 0.8, color: '#f1f5f9' },
    ]
  }
];
