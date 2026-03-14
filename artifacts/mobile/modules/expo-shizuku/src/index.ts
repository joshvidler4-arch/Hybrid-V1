import { NativeModule, requireNativeModule } from "expo";
import { Platform } from "react-native";

export type ExecResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

export type ShizukuStatus =
  | "unavailable"
  | "not_running"
  | "no_permission"
  | "ready";

let _module: any = null;
function getModule() {
  if (Platform.OS !== "android") return null;
  if (!_module) {
    try {
      _module = requireNativeModule("ExpoShizuku");
    } catch {
      _module = null;
    }
  }
  return _module;
}

export function isAvailable(): boolean {
  try {
    return getModule()?.isAvailable() ?? false;
  } catch {
    return false;
  }
}

export function checkPermission(): boolean {
  try {
    return getModule()?.checkPermission() ?? false;
  } catch {
    return false;
  }
}

export async function requestPermission(): Promise<boolean> {
  try {
    return (await getModule()?.requestPermission()) ?? false;
  } catch {
    return false;
  }
}

export async function exec(command: string): Promise<ExecResult> {
  const mod = getModule();
  if (!mod) {
    return {
      stdout: "",
      stderr: "Shizuku module not available on this platform",
      exitCode: -1,
    };
  }
  return mod.exec(command);
}

export async function getStatus(): Promise<ShizukuStatus> {
  if (Platform.OS !== "android") return "unavailable";
  if (!isAvailable()) return "not_running";
  if (!checkPermission()) return "no_permission";
  return "ready";
}
