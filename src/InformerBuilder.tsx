import React from 'react';
import { Informer, useInformerListenable } from './Informer';

/**
 * Props for InformerListenableBuilder component.
 */
export interface InformerListenableBuilderProps<T> {
  /** The Informer to subscribe to */
  informer: Informer<T>;
  /** Render function that receives the current value */
  builder: (value: T) => React.ReactNode;
}

/**
 * Component that rebuilds when an Informer's value changes.
 * Alternative to using the useInformerListenable hook directly.
 *
 * @template T - The type of value held by the Informer
 *
 * @example
 * ```tsx
 * const counter = new Informer(0);
 *
 * function App() {
 *   return (
 *     <InformerListenableBuilder
 *       informer={counter}
 *       builder={(count) => (
 *         <div>
 *           <p>Count: {count}</p>
 *           <button onClick={() => counter.update(count + 1)}>
 *             Increment
 *           </button>
 *         </div>
 *       )}
 *     />
 *   );
 * }
 * ```
 */
export function InformerListenableBuilder<T>({
  informer,
  builder,
}: InformerListenableBuilderProps<T>): React.ReactElement {
  const value = useInformerListenable(informer);
  return <>{builder(value)}</>;
}

/**
 * Props for InformerListenableBuilder2 component.
 */
export interface InformerListenableBuilder2Props<T1, T2> {
  /** First Informer to subscribe to */
  informer1: Informer<T1>;
  /** Second Informer to subscribe to */
  informer2: Informer<T2>;
  /** Render function that receives both values */
  builder: (value1: T1, value2: T2) => React.ReactNode;
}

/**
 * Component that rebuilds when either of two Informers' values change.
 *
 * @template T1 - The type of value held by the first Informer
 * @template T2 - The type of value held by the second Informer
 *
 * @example
 * ```tsx
 * const firstName = new Informer('John');
 * const lastName = new Informer('Doe');
 *
 * function FullName() {
 *   return (
 *     <InformerListenableBuilder2
 *       informer1={firstName}
 *       informer2={lastName}
 *       builder={(first, last) => (
 *         <p>Full name: {first} {last}</p>
 *       )}
 *     />
 *   );
 * }
 * ```
 */
export function InformerListenableBuilder2<T1, T2>({
  informer1,
  informer2,
  builder,
}: InformerListenableBuilder2Props<T1, T2>): React.ReactElement {
  const value1 = useInformerListenable(informer1);
  const value2 = useInformerListenable(informer2);
  return <>{builder(value1, value2)}</>;
}

/**
 * Props for InformerListenableBuilder3 component.
 */
export interface InformerListenableBuilder3Props<T1, T2, T3> {
  /** First Informer to subscribe to */
  informer1: Informer<T1>;
  /** Second Informer to subscribe to */
  informer2: Informer<T2>;
  /** Third Informer to subscribe to */
  informer3: Informer<T3>;
  /** Render function that receives all three values */
  builder: (value1: T1, value2: T2, value3: T3) => React.ReactNode;
}

/**
 * Component that rebuilds when any of three Informers' values change.
 *
 * @template T1 - The type of value held by the first Informer
 * @template T2 - The type of value held by the second Informer
 * @template T3 - The type of value held by the third Informer
 *
 * @example
 * ```tsx
 * const firstName = new Informer('John');
 * const lastName = new Informer('Doe');
 * const age = new Informer(30);
 *
 * function Profile() {
 *   return (
 *     <InformerListenableBuilder3
 *       informer1={firstName}
 *       informer2={lastName}
 *       informer3={age}
 *       builder={(first, last, userAge) => (
 *         <div>
 *           <p>Name: {first} {last}</p>
 *           <p>Age: {userAge}</p>
 *         </div>
 *       )}
 *     />
 *   );
 * }
 * ```
 */
export function InformerListenableBuilder3<T1, T2, T3>({
  informer1,
  informer2,
  informer3,
  builder,
}: InformerListenableBuilder3Props<T1, T2, T3>): React.ReactElement {
  const value1 = useInformerListenable(informer1);
  const value2 = useInformerListenable(informer2);
  const value3 = useInformerListenable(informer3);
  return <>{builder(value1, value2, value3)}</>;
}
