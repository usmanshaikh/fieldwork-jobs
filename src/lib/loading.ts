/** Gives the browser time to paint the loading skeleton when a local read is fast. */
export function keepSkeletonVisible() {
  return new Promise<void>((resolve) => setTimeout(resolve, 450));
}
