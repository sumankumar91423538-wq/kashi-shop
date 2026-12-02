import { useEffect, useState } from 'react';
import { getInstallState, promptPwaInstall, subscribeInstall } from '../pwa';

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/i.test(ua) || (ua.includes('Mac') && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true;
  return ios && !standalone;
}

export default function usePwaInstall() {
  const [state, setState] = useState(getInstallState);

  useEffect(() => {
    const unsubscribe = subscribeInstall(setState);
    let media = null;
    const onChange = () => setState(getInstallState());
    try {
      media = window.matchMedia('(display-mode: standalone)');
      media.addEventListener?.('change', onChange);
    } catch {
      media = null;
    }
    return () => {
      unsubscribe();
      media?.removeEventListener?.('change', onChange);
    };
  }, []);

  return {
    ...state,
    isIos: isIosDevice(),
    promptInstall: promptPwaInstall,
  };
}
