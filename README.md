# @appboypov/informers

Enhanced reactive state management for React with a ValueNotifier-like pattern.

## Installation

```bash
npm install @appboypov/informers
```

## Features

- **ValueNotifier-like pattern** inspired by Flutter's state management
- **Force update mode** to trigger re-renders even when value hasn't changed
- **Silent updates** to update state without triggering re-renders
- **External stores** with `createInformer` for state outside React components
- **React 18 concurrent mode support** via `useSyncExternalStore`

## Quick Start

```tsx
import { useInformer, createInformer, useInformerValue } from '@appboypov/informers';

function Counter() {
  const { value, update, updateCurrent } = useInformer(0);

  return (
    <div>
      <p>Count: {value}</p>
      <button onClick={() => update(value + 1)}>Increment</button>
      <button onClick={() => updateCurrent(n => n + 1)}>Increment (functional)</button>
    </div>
  );
}
```

## API

### `useInformer<T>(initialValue: T, forceUpdate?: boolean)`

React hook for managing reactive state.

### `createInformer<T>(initialValue: T)`

Creates a standalone reactive store for use outside React components.

### `useInformerValue<T>(informer: Informer<T>)`

Hook for subscribing to an external Informer store.

## License

MIT
