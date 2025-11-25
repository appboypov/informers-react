import { useState, useCallback, useRef, useSyncExternalStore } from 'react';

export interface InformerState<T> {
  value: T;
  update: (value: T) => void;
  updateCurrent: (updater: (current: T) => T) => void;
  silentUpdate: (value: T) => void;
  rebuild: () => void;
}

export function useInformer<T>(initialValue: T, forceUpdate: boolean = false): InformerState<T> {
  const [state, setState] = useState<{ value: T; version: number }>({ value: initialValue, version: 0 });
  const silentRef = useRef<T>(initialValue);

  const update = useCallback((newValue: T) => {
    silentRef.current = newValue;
    setState(prev => {
      if (forceUpdate) return { value: newValue, version: prev.version + 1 };
      if (Object.is(prev.value, newValue)) return prev;
      return { value: newValue, version: prev.version };
    });
  }, [forceUpdate]);

  const updateCurrent = useCallback((updater: (current: T) => T) => {
    setState(prev => {
      const newValue = updater(prev.value);
      silentRef.current = newValue;
      if (forceUpdate) return { value: newValue, version: prev.version + 1 };
      if (Object.is(prev.value, newValue)) return prev;
      return { value: newValue, version: prev.version };
    });
  }, [forceUpdate]);

  const silentUpdate = useCallback((newValue: T) => { silentRef.current = newValue; }, []);
  const rebuild = useCallback(() => { setState(prev => ({ ...prev, version: prev.version + 1 })); }, []);

  return { value: state.value, update, updateCurrent, silentUpdate, rebuild };
}

export interface Informer<T> {
  getValue: () => T;
  setValue: (value: T) => void;
  updateCurrent: (updater: (current: T) => T) => void;
  subscribe: (listener: (value: T) => void) => () => void;
}

export function createInformer<T>(initialValue: T): Informer<T> {
  let value = initialValue;
  const listeners = new Set<(value: T) => void>();
  return {
    getValue: () => value,
    setValue: (newValue: T) => { value = newValue; listeners.forEach(l => l(value)); },
    updateCurrent: (updater: (current: T) => T) => { value = updater(value); listeners.forEach(l => l(value)); },
    subscribe: (listener: (value: T) => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}

export function useInformerValue<T>(informer: Informer<T>): T {
  return useSyncExternalStore(informer.subscribe, informer.getValue, informer.getValue);
}
