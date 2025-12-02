import { describe, it, expect, vi } from 'vitest';
import { Informer } from './Informer';

describe('Informer', () => {
  describe('value management', () => {
    it('should return initial value', () => {
      const informer = new Informer(0);
      expect(informer.value).toBe(0);
    });

    it('should update value when update is called', () => {
      const informer = new Informer(0);
      informer.update(5);
      expect(informer.value).toBe(5);
    });

    it('should update value using updateCurrent', () => {
      const informer = new Informer(10);
      informer.updateCurrent((current) => current + 5);
      expect(informer.value).toBe(15);
    });
  });

  describe('listener notifications', () => {
    it('should notify listeners when update is called', () => {
      const informer = new Informer(0);
      const listener = vi.fn();
      informer._subscribe(listener);

      informer.update(5);

      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('should NOT notify listeners when doNotifyListeners is false', () => {
      const informer = new Informer(0);
      const listener = vi.fn();
      informer._subscribe(listener);

      informer.update(5, { doNotifyListeners: false });

      expect(listener).not.toHaveBeenCalled();
      expect(informer.value).toBe(5);
    });

    it('should NOT notify listeners when value is same reference by default', () => {
      const informer = new Informer(5);
      const listener = vi.fn();
      informer._subscribe(listener);

      informer.update(5);

      expect(listener).not.toHaveBeenCalled();
    });

    it('should notify listeners when forceUpdate is true even with same reference', () => {
      const informer = new Informer(5, { forceUpdate: true });
      const listener = vi.fn();
      informer._subscribe(listener);

      informer.update(5);

      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('should notify listeners when rebuild is called', () => {
      const informer = new Informer(0);
      const listener = vi.fn();
      informer._subscribe(listener);

      informer.rebuild();

      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('subscription management', () => {
    it('should allow unsubscribing', () => {
      const informer = new Informer(0);
      const listener = vi.fn();
      const unsubscribe = informer._subscribe(listener);

      unsubscribe();
      informer.update(5);

      expect(listener).not.toHaveBeenCalled();
    });

    it('should clear all listeners when dispose is called', () => {
      const informer = new Informer(0);
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      informer._subscribe(listener1);
      informer._subscribe(listener2);

      informer.dispose();
      informer.update(5);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });
  });

  describe('snapshot for useSyncExternalStore', () => {
    it('should return snapshot with value and version', () => {
      const informer = new Informer(42);
      const snapshot = informer._getSnapshot();

      expect(snapshot.value).toBe(42);
      expect(snapshot.version).toBe(0);
    });

    it('should increment version on update', () => {
      const informer = new Informer(0);
      const initialSnapshot = informer._getSnapshot();

      informer.update(5);
      const newSnapshot = informer._getSnapshot();

      expect(newSnapshot.version).toBe(initialSnapshot.version + 1);
    });
  });
});
