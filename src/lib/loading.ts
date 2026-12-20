export function keepSkeletonVisible() {
  // A fast local read can otherwise complete before the browser paints the skeleton.
  return new Promise<void>((resolve) => setTimeout(resolve, 450));
}
