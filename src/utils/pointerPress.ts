const PRESS_MOVEMENT_TOLERANCE = 10;

/** Observes a press without taking pointer capture or preventing native scroll. */
export function observePointerPress(
  element: HTMLElement,
  start: PointerEvent,
  onEnd: (canceled: boolean) => void,
): () => void {
  const doc = element.ownerDocument;
  const ownerWindow = doc.defaultView;
  const controller = new ownerWindow.AbortController();
  const options = { capture: true, passive: true, signal: controller.signal };
  const { pointerId, clientX, clientY } = start;
  const moved = (event: PointerEvent) =>
    Math.abs(event.clientX - clientX) > PRESS_MOVEMENT_TOLERANCE ||
    Math.abs(event.clientY - clientY) > PRESS_MOVEMENT_TOLERANCE;
  const end = (canceled: boolean) => {
    if (controller.signal.aborted) return;
    controller.abort();
    onEnd(canceled);
  };
  const cancel = () => end(true);
  const cancelPointer = (event: PointerEvent) => {
    if (event.pointerId === pointerId) cancel();
  };
  doc.addEventListener("pointermove", event => {
    if (event.pointerId === pointerId && moved(event)) cancel();
  }, options);
  doc.addEventListener("pointerup", event => {
    if (event.pointerId === pointerId) end(moved(event));
  }, options);
  doc.addEventListener("pointercancel", cancelPointer, options);
  element.addEventListener("lostpointercapture", cancelPointer, options);
  doc.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch" && event.pointerId !== pointerId) cancel();
  }, options);
  doc.addEventListener("scroll", event => {
    if (event.target instanceof ownerWindow.Node && event.target.contains(element)) cancel();
  }, options);
  ownerWindow.addEventListener("blur", event => {
    // Capture also sees element blur when the press focuses a different control.
    if (event.target === ownerWindow) cancel();
  }, options);
  return cancel;
}
