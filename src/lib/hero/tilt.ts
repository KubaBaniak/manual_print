// Żyroskop dla rozpasowania płyt: nasłuch deviceorientation tylko wtedy, gdy jest zgoda i hero widać na ekranie.
import { tiltOffset, type Offset, type Tilt } from '@/lib/hero/misregistration-math';

export interface TiltState {
  /** Pozycja telefonu przy pierwszym odczycie; od niej liczymy przechylenie. */
  base: Tilt | null;
  /** Przyszedł choć jeden prawdziwy odczyt (komputery wysyłają zdarzenie z wartościami null). */
  hasSignal: boolean;
  /** Nasłuch ma sens: przeglądarka nie pyta o zgodę albo jeszcze jej nie odmówiono. */
  allowed: boolean;
  inView: boolean;
  listening: boolean;
  handler: (event: DeviceOrientationEvent) => void;
}

type PermissionRequest = () => Promise<string>;

/** iOS 13+ wymaga zgody, o którą wolno poprosić tylko w reakcji na dotknięcie. */
function permissionRequest(): PermissionRequest | null {
  const api = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
    requestPermission?: PermissionRequest;
  };
  return typeof api.requestPermission === 'function' ? api.requestPermission.bind(api) : null;
}

export function tiltSupported(): boolean {
  return 'DeviceOrientationEvent' in window;
}

export function tiltNeedsPermission(): boolean {
  return permissionRequest() !== null;
}

export function createTilt(onOffset: (offset: Offset) => void): TiltState {
  const state: TiltState = {
    base: null,
    hasSignal: false,
    allowed: true,
    inView: false,
    listening: false,
    handler: (event) => {
      if (event.gamma === null || event.beta === null) return;
      const sample = { gamma: event.gamma, beta: event.beta };
      state.hasSignal = true;
      state.base ??= sample;
      onOffset(tiltOffset(sample, state.base));
    },
  };
  return state;
}

/** Podpina albo odpina nasłuch według stanu (zgoda + widoczność hero). */
export function syncTilt(state: TiltState): void {
  const wanted = state.allowed && state.inView;
  if (wanted === state.listening) return;
  state.listening = wanted;
  if (wanted) window.addEventListener('deviceorientation', state.handler, { passive: true });
  else window.removeEventListener('deviceorientation', state.handler);
}

async function askPermission(): Promise<boolean> {
  const request = permissionRequest();
  if (!request) return true;
  try {
    return (await request()) === 'granted';
  } catch {
    return false;
  }
}

/** Prosi o zgodę (wywołać synchronicznie w obsłudze kliknięcia). Odmowa i błąd dają false. */
export async function requestTilt(state: TiltState): Promise<boolean> {
  const granted = await askPermission();
  // Po zgodzie podpinamy nasłuch od nowa: Safari nie musi budzić nasłuchu dodanego przed zgodą.
  state.allowed = false;
  syncTilt(state);
  state.allowed = granted;
  syncTilt(state);
  return granted;
}
