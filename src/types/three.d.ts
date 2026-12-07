/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'three' {
  export const REVISION: string;
  export const DoubleSide: any;
  export type Material = any;
  export class WebGLRenderer {
    constructor(params?: any);
    domElement: HTMLCanvasElement;
    setPixelRatio(n: number): void;
    setSize(w: number, h: number, updateStyle?: boolean): void;
    setClearColor(color: any, alpha?: number): void;
    render(scene: any, camera: any): void;
    dispose(): void;
  }
  export class Scene { add(...o: any[]): void; background: any; }
  export class PerspectiveCamera {
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    position: { set: (x: number, y: number, z: number) => void; x: number; y: number; z: number };
    aspect: number;
    updateProjectionMatrix(): void;
  }
  export class Group { add(...o: any[]): void; position: { y: number; x: number; z: number }; rotation: { x: number; y: number; z: number }; }
  export class Mesh { constructor(g?: any, m?: any); rotation: { x: number; y: number; z: number }; position: { x: number; y: number; z: number }; geometry: any; material: any; }
  export class Points { constructor(g?: any, m?: any); rotation: { x: number; y: number }; }
  export class AmbientLight { constructor(color?: any, intensity?: number); }
  export class PointLight { constructor(color?: any, intensity?: number, distance?: number); position: { set: (x: number, y: number, z: number) => void }; intensity: number; }
  export class TorusKnotGeometry { constructor(a?: number,b?: number,c?: number,d?: number); dispose(): void; }
  export class IcosahedronGeometry { constructor(r?: number, d?: number); dispose(): void; }
  export class TorusGeometry { constructor(a?: number,b?: number,c?: number,d?: number); dispose(): void; }
  export class BufferGeometry { setAttribute(n: string, a: any): void; dispose(): void; }
  export class BufferAttribute { constructor(array: ArrayLike<number>, itemSize: number); }
  export class MeshStandardMaterial { constructor(p?: any); dispose(): void; }
  export class MeshBasicMaterial { constructor(p?: any); dispose(): void; }
  export class PointsMaterial { constructor(p?: any); dispose(): void; }
  export class CircleGeometry { constructor(r?: number, s?: number); dispose(): void; }
  export class Clock { getElapsedTime(): number; }
}
declare module 'three/build/three.module.js' {
  export * from 'three';
}
