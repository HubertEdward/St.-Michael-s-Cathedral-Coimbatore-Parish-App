// Where the apps' data comes from: the parish's Supabase backend (api.ts), or, for a demo build that shows
// every feature on one device without a server, data kept on the device (demoApi.ts). Screens never choose:
// the hooks call `api`, and each app picks the source once, before it renders.
import * as live from './api';
import * as demo from './demoApi';
import { resetDemoData, subscribeToDemoData } from './demoStore';

export type Api = typeof live;

/** The functions the hooks call; the backend's until chooseDemoData() switches them. */
export const api: Api = { ...live };

let usingDemo = false;

/** Keeps all data on this device: sample families, groups and requests, with sample logins for every role. */
export function chooseDemoData() {
  // The demo must offer exactly what the backend offers; TypeScript checks it here.
  const offered: Api = { ...demo, intentionsClock: live.intentionsClock };
  Object.assign(api, offered);
  usingDemo = true;
}

export const isDemo = () => usingDemo;

/** Demo builds only: back to the sample data. */
export const resetDemo = resetDemoData;

/** Demo builds only: calls `listener` when another tab or frame changes the data (web). */
export const onDemoDataChange = subscribeToDemoData;
