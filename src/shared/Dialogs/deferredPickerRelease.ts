/**
 * Obsidian may close a picker before delivering its selection. Keep the target
 * until the next task, unless the same picker is reopened or destroyed first.
 */
export function deferredPickerRelease(release: () => void) {
  let timer: number | undefined;
  const cancel = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  };
  return {
    cancel,
    defer() {
      cancel();
      timer = window.setTimeout(() => {
        timer = undefined;
        release();
      });
    },
  };
}
