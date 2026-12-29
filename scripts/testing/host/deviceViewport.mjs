/** Preserve declared CSS viewport dimensions when the display clamps or rounds a native window. */
export function constrainedViewportMetrics(profile, measured) {
  // At 150%, a 599 CSS px viewport can still lay out at 599.333 px.
  // Pair 2x window zoom with a half-scale surface for exact breakpoint tests.
  const zoom = profile.boundary && measured.scaleFactor === 1.5 &&
    (profile.width % 2 || profile.height % 2) ? 2 : 1;
  if (zoom === 1 && measured.width === profile.width && measured.height === profile.height) return null;
  if (profile.width <= measured.workArea.width && profile.height <= measured.workArea.height) {
    // At 150% Windows scaling, Electron rounds 875 DIP to 1313 physical
    // pixels and the renderer reports 876 CSS pixels. A request for 874
    // gives 874. Only compensate mismatches explained by that round trip.
    const scale = measured.scaleFactor;
    const rounded = (target, actual) => target === actual ||
      (scale > 1 && !Number.isInteger(target * scale) &&
        Math.ceil(Math.round(target * scale) / scale) === actual);
    if (!rounded(profile.width, measured.width) || !rounded(profile.height, measured.height)) return null;
  }
  return {
    width: profile.width * zoom,
    height: profile.height * zoom,
    mobile: false, // Obsidian's real mobile mode owns platform classification.
    deviceScaleFactor: 0,
    scale: Math.min(1, measured.width / profile.width, measured.height / profile.height) / zoom,
  };
}

/** CDP input uses the displayed surface, while DOM hit tests use CSS viewport coordinates. */
export function viewportInput(method, params, scale = 1) {
  if (!(scale > 0 && scale <= 1)) throw Error("Invalid owned viewport scale");
  if (scale === 1) return params;
  if (method === "Input.dispatchTouchEvent") return {...params, touchPoints:params.touchPoints.map(point=>({...point,x:point.x*scale,y:point.y*scale}))};
  if (method === "Input.dispatchMouseEvent") return {...params,x:params.x*scale,y:params.y*scale};
  return params;
}
