import { useSyncExternalStore } from 'react';

const mobileAgent = /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i;
const isMobile = () => typeof window !== 'undefined' && mobileAgent.test(window.navigator.userAgent);
const serverSnapshot = () => false;
const subscribe = () => () => {};

// The user agent is static. Hydrate the server's desktop markup before switching to a native select.
export const useMobilePicker = () => useSyncExternalStore(subscribe, isMobile, serverSnapshot);
