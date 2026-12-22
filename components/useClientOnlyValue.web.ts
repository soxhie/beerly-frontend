import { useSyncExternalStore } from 'react';

// Hydration is the only transition. There are no external events to subscribe to.
const subscribe = () => () => {};

export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return hydrated ? client : server;
}
