/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import React from 'react';
import { Informer, useInformerListenable } from './Informer';
import { InformerListenableBuilder, InformerListenableBuilder2 } from './InformerBuilder';

// Clean up after each test to prevent DOM elements from persisting
afterEach(() => {
  cleanup();
});

describe('Informer Integration Tests', () => {
  describe('useInformerListenable hook', () => {
    it('should render initial value from Informer', () => {
      const counter = new Informer(42);

      function TestComponent() {
        const value = useInformerListenable(counter);
        return <div data-testid="value">{value}</div>;
      }

      render(<TestComponent />);
      expect(screen.getByTestId('value').textContent).toBe('42');
    });

    it('should re-render when Informer value is updated', () => {
      const counter = new Informer(0);

      function TestComponent() {
        const value = useInformerListenable(counter);
        return <div data-testid="value">{value}</div>;
      }

      render(<TestComponent />);
      expect(screen.getByTestId('value').textContent).toBe('0');

      act(() => {
        counter.update(10);
      });

      expect(screen.getByTestId('value').textContent).toBe('10');
    });

    it('should re-render when rebuild is called', () => {
      const informer = new Informer({ count: 0 });
      let renderCount = 0;

      function TestComponent() {
        const value = useInformerListenable(informer);
        renderCount++;
        return <div data-testid="value">{value.count}</div>;
      }

      render(<TestComponent />);
      const initialRenderCount = renderCount;

      act(() => {
        informer.rebuild();
      });

      expect(renderCount).toBeGreaterThan(initialRenderCount);
    });

    it('should NOT re-render when doNotifyListeners is false', () => {
      const counter = new Informer(0);
      let renderCount = 0;

      function TestComponent() {
        const value = useInformerListenable(counter);
        renderCount++;
        return <div data-testid="value">{value}</div>;
      }

      render(<TestComponent />);
      const initialRenderCount = renderCount;

      act(() => {
        counter.update(5, { doNotifyListeners: false });
      });

      // Value is updated internally but component didn't re-render
      expect(counter.value).toBe(5);
      expect(renderCount).toBe(initialRenderCount);
    });
  });

  describe('InformerListenableBuilder component', () => {
    it('should render with initial value', () => {
      const counter = new Informer(100);

      render(
        <InformerListenableBuilder
          informer={counter}
          builder={(value) => <div data-testid="value">{value}</div>}
        />
      );

      expect(screen.getByTestId('value').textContent).toBe('100');
    });

    it('should re-render when Informer updates', () => {
      const counter = new Informer(0);

      render(
        <InformerListenableBuilder
          informer={counter}
          builder={(value) => <div data-testid="value">{value}</div>}
        />
      );

      expect(screen.getByTestId('value').textContent).toBe('0');

      act(() => {
        counter.update(50);
      });

      expect(screen.getByTestId('value').textContent).toBe('50');
    });
  });

  describe('InformerListenableBuilder2 component', () => {
    it('should render with both values', () => {
      const firstName = new Informer('John');
      const lastName = new Informer('Doe');

      render(
        <InformerListenableBuilder2
          informer1={firstName}
          informer2={lastName}
          builder={(first, last) => (
            <div data-testid="name">
              {first} {last}
            </div>
          )}
        />
      );

      expect(screen.getByTestId('name').textContent).toBe('John Doe');
    });

    it('should re-render when either Informer updates', () => {
      const firstName = new Informer('John');
      const lastName = new Informer('Doe');

      render(
        <InformerListenableBuilder2
          informer1={firstName}
          informer2={lastName}
          builder={(first, last) => (
            <div data-testid="name">
              {first} {last}
            </div>
          )}
        />
      );

      act(() => {
        firstName.update('Jane');
      });

      expect(screen.getByTestId('name').textContent).toBe('Jane Doe');

      act(() => {
        lastName.update('Smith');
      });

      expect(screen.getByTestId('name').textContent).toBe('Jane Smith');
    });
  });
});
