/* eslint-disable @typescript-eslint/no-explicit-any */
// Type augmentation for motion-dom to fix missing .d.ts files in framer-motion v12
declare module "motion-dom" {
  export type AnyResolvedKeyframe = string | number;
  export type OnKeyframesResolved<V> = (
    keyframes: V[],
    finalKeyframe: V
  ) => void;
  export interface KeyframeResolver<V> {
    cancel: () => void;
  }
  export type UnresolvedValueKeyframe = string | number | null;

  export interface MotionValue<V = any> {
    get(): V;
    set(v: V): void;
    onChange(callback: (v: V) => void): () => void;
  }

  export interface TransformProperties {
    x?: string | number;
    y?: string | number;
    z?: string | number;
    translateX?: string | number;
    translateY?: string | number;
    translateZ?: string | number;
    rotate?: string | number;
    rotateX?: string | number;
    rotateY?: string | number;
    rotateZ?: string | number;
    scale?: string | number;
    scaleX?: string | number;
    scaleY?: string | number;
    scaleZ?: string | number;
    skew?: string | number;
    skewX?: string | number;
    skewY?: string | number;
    originX?: string | number;
    originY?: string | number;
    originZ?: string | number;
    perspective?: string | number;
    transformPerspective?: string | number;
  }

  export interface SVGPathProperties {
    pathLength?: number;
    pathOffset?: number;
    pathSpacing?: number;
  }

  export type Easing =
    | [number, number, number, number]
    | "linear"
    | "easeIn"
    | "easeOut"
    | "easeInOut"
    | "circIn"
    | "circOut"
    | "circInOut"
    | "backIn"
    | "backOut"
    | "backInOut"
    | "anticipate"
    | string;

  export interface Transition {
    delay?: number;
    duration?: number;
    ease?: Easing;
    type?: "tween" | "spring" | "inertia" | "keyframes" | string;
    stiffness?: number;
    damping?: number;
    mass?: number;
    bounce?: number;
    restSpeed?: number;
    restDelta?: number;
    repeat?: number;
    repeatType?: "loop" | "reverse" | "mirror";
    repeatDelay?: number;
    [key: string]: string | number | boolean | Easing | undefined;
  }

  export type TargetAndTransition = {
    [key: string]: string | number | boolean | Easing | Transition | undefined;
    transition?: Transition;
  };

  export type VariantLabels = string | string[];

  export type Target = TargetAndTransition;

  export interface DragInfo {
    point: { x: number; y: number };
    delta: { x: number; y: number };
    offset: { x: number; y: number };
    velocity: { x: number; y: number };
  }

  export interface MotionNodeOptions {
    initial?: boolean | Target | VariantLabels;
    animate?: Target | VariantLabels;
    exit?: Target | VariantLabels;
    whileHover?: Target | VariantLabels;
    whileTap?: Target | VariantLabels;
    whileFocus?: Target | VariantLabels;
    whileDrag?: Target | VariantLabels;
    whileInView?: Target | VariantLabels;
    transition?: Transition;
    variants?: {
      [key: string]: Target;
    };
    layout?: boolean | "position" | "size" | "preserve-aspect";
    layoutId?: string;
    onAnimationStart?: (definition: TargetAndTransition | string) => void;
    onAnimationComplete?: (definition: TargetAndTransition | string) => void;
    onUpdate?: (latest: { [key: string]: string | number }) => void;
    onDragStart?: (event: MouseEvent | TouchEvent | PointerEvent, info: DragInfo) => void;
    onDragEnd?: (event: MouseEvent | TouchEvent | PointerEvent, info: DragInfo) => void;
    onDrag?: (event: MouseEvent | TouchEvent | PointerEvent, info: DragInfo) => void;
    drag?: boolean | "x" | "y";
    dragConstraints?: { top?: number; right?: number; bottom?: number; left?: number } | React.RefObject<Element>;
    dragElastic?: number | boolean | { top?: number; right?: number; bottom?: number; left?: number };
    dragMomentum?: boolean;
    dragTransition?: Transition;
    onViewportEnter?: (entry: IntersectionObserverEntry | null) => void;
    onViewportLeave?: (entry: IntersectionObserverEntry | null) => void;
    viewport?: {
      root?: React.RefObject<Element>;
      once?: boolean;
      margin?: string;
      amount?: "some" | "all" | number;
    };
    custom?: string | number | boolean | Record<string, unknown>;
  }

  export type ElementOrSelector = Element | string;
  export type DOMKeyframesDefinition = Record<string, string | number | string[] | number[]>;
  export interface AnimationOptions extends Transition {
    [key: string]: string | number | boolean | Easing | undefined;
  }
  export interface AnimationPlaybackOptions {
    startTime?: number;
  }
  export interface AnimationScope<T = Element> {
    current: T;
  }
  export interface AnimationPlaybackControlsWithThen {
    then: (onResolve: () => void, onReject?: () => void) => Promise<void>;
    stop: () => void;
    cancel: () => void;
    complete: () => void;
  }
  export interface AnimationPlaybackControls {
    stop: () => void;
    cancel: () => void;
    complete: () => void;
  }
  export interface ValueAnimationTransition extends Transition {
    [key: string]: string | number | boolean | Easing | undefined;
  }
  export interface EventInfo {
    point: { x: number; y: number };
  }
  export interface MotionValueEventCallbacks<V = string | number> {
    onChange: (value: V) => void;
    onAnimationStart: () => void;
    onAnimationComplete: () => void;
  }
  export interface SpringOptions {
    stiffness?: number;
    damping?: number;
    mass?: number;
    velocity?: number;
    restSpeed?: number;
    restDelta?: number;
  }
  export interface TransformOptions<T> {
    clamp?: boolean;
    ease?: Easing | Easing[];
    mixer?: (from: T, to: T) => (v: number) => T;
  }
  export interface LegacyAnimationControls {
    start: (definition: TargetAndTransition | string, transitionOverride?: Transition) => Promise<void>;
    stop: () => void;
  }
  export type AnimationDefinition = TargetAndTransition | VariantLabels;
  export type JSAnimation = AnimationPlaybackControls;
  export type Batcher = { schedule: (callback: () => void) => void };
}
