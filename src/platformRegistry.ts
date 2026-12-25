/** Register public platform keys here for shared configuration navigation. */
export const platformRegistry=["neon","bred","bsg","banz","benk"] as const;
export type PlatformKey=(typeof platformRegistry)[number];
