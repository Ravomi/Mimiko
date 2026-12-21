declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.jpg' {
  const src: string;
  export default src;
}
declare module '*.svg' {
  const src: string;
  export default src;
}

declare interface NativeModulesType {
  bridge?: {
    call(
      method: string,
      params?: unknown,
      callback?: (response: unknown) => void
    ): void;
  };
  nodejs?: {
    exposed?: Record<string, unknown>;
  };
}

declare const NativeModules: NativeModulesType | undefined;
