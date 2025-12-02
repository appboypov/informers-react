import { useSyncExternalStore } from 'react';

/**
 * Options for updating an Informer's value.
 */
export interface InformerUpdateOptions {
  /** If false, listeners will not be notified of this update. Default: true */
  doNotifyListeners?: boolean;
}

/**
 * Options for creating an Informer.
 */
export interface InformerOptions {
  /** If true, notifies listeners even when the new value equals the old value (by reference). Default: false */
  forceUpdate?: boolean;
}

/**
 * A reactive state container that notifies listeners when its value changes.
 * Mirrors Flutter's ValueNotifier/Informer pattern.
 *
 * @template T - The type of value held by the Informer
 *
 * @example
 * ```tsx
 * // Create an informer
 * const counter = new Informer(0);
 *
 * // Update the value
 * counter.update(5);
 *
 * // Update using current value
 * counter.updateCurrent(current => current + 1);
 *
 * // Force rebuild without changing value
 * counter.rebuild();
 *
 * // Use in React component
 * function Counter() {
 *   const count = useInformerValue(counter);
 *   return <div>{count}</div>;
 * }
 * ```
 */
export class Informer<T> {
  private _value: T;
  private _listeners = new Set<() => void>();
  private _forceUpdate: boolean;
  private _version = 0;
  private _cachedSnapshot: { value: T; version: number };

  constructor(initialValue: T, options?: InformerOptions) {
    this._value = initialValue;
    this._forceUpdate = options?.forceUpdate ?? false;
    this._cachedSnapshot = { value: initialValue, version: 0 };
  }

  /**
   * Gets the current value.
   */
  get value(): T {
    return this._value;
  }

  /**
   * Updates the value and optionally notifies listeners.
   *
   * @param newValue - The new value to set
   * @param options - Update options
   */
  update(newValue: T, options?: InformerUpdateOptions): void {
    const doNotify = options?.doNotifyListeners ?? true;
    const valueChanged = !Object.is(this._value, newValue);

    this._value = newValue;

    if (doNotify && (valueChanged || this._forceUpdate)) {
      this._notifyListeners();
    }
  }

  /**
   * Updates the value using a function that receives the current value.
   *
   * @param updater - Function that receives current value and returns new value
   * @param options - Update options
   */
  updateCurrent(updater: (current: T) => T, options?: InformerUpdateOptions): void {
    const newValue = updater(this._value);
    this.update(newValue, options);
  }

  /**
   * Forces listeners to be notified without changing the value.
   * Useful for triggering rebuilds when internal state of the value has changed.
   */
  rebuild(): void {
    this._notifyListeners();
  }

  /**
   * Disposes of the Informer, clearing all listeners.
   */
  dispose(): void {
    this._listeners.clear();
  }

  /**
   * @internal
   * Subscribes a listener to value changes.
   *
   * Note: This method uses underscore prefix to indicate it's internal API,
   * but must remain public because React's useSyncExternalStore requires
   * direct access to subscribe/getSnapshot functions.
   * Do not call this method directly - use useInformerValue hook instead.
   */
  _subscribe = (listener: () => void): (() => void) => {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  };

  /**
   * @internal
   * Gets a snapshot of the current state for useSyncExternalStore.
   *
   * Note: Returns a cached snapshot object. The snapshot is only recreated
   * when notifyListeners is called (version changes). This is required because
   * useSyncExternalStore uses Object.is() comparison - returning a new object
   * on every call would cause an infinite render loop.
   */
  _getSnapshot = (): { value: T; version: number } => {
    return this._cachedSnapshot;
  };

  private _notifyListeners(): void {
    this._version++;
    // Create a new snapshot object so React detects the change via Object.is()
    this._cachedSnapshot = { value: this._value, version: this._version };
    this._listeners.forEach((listener) => listener());
  }
}

/**
 * React hook that subscribes to an Informer and returns its current value.
 * The component will re-render whenever the Informer's value changes.
 *
 * Named after Flutter's ValueListenable pattern - this hook "listens" to the Informer.
 * Use `informer.value` for direct access without subscription.
 *
 * @template T - The type of value held by the Informer
 * @param informer - The Informer to subscribe to
 * @returns The current value of the Informer
 *
 * @example
 * ```tsx
 * const counter = new Informer(0);
 *
 * function Counter() {
 *   const count = useInformerListenable(counter);
 *   return (
 *     <div>
 *       <p>Count: {count}</p>
 *       <button onClick={() => counter.update(count + 1)}>Increment</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useInformerListenable<T>(informer: Informer<T>): T {
  const snapshot = useSyncExternalStore(
    informer._subscribe,
    informer._getSnapshot,
    informer._getSnapshot
  );
  return snapshot.value;
}
