import assert from "node:assert/strict";
import test from "node:test";
import { constrainedViewportMetrics, viewportInput } from "./deviceViewport.mjs";
import { restoreWindowBounds } from "./deviceRecovery.mjs";

test("device cleanup compensates for single-pixel size rounding and leaves real clamps visible", () => {
  const saved = {x: 341, y: 79, width: 1024, height: 802};
  for (const [dx, dy, retries] of [[0, 0, 0], [0, 1, 1], [-1, 0, 1], [1, 1, 1], [0, -30, 0]]) {
    let actual, calls = 0;
    restoreWindowBounds({
      setBounds(bounds) {
        calls++;
        actual = {...bounds, width: bounds.width + dx, height: bounds.height + dy};
      },
      getBounds: () => actual,
    }, saved);
    assert.equal(calls, 1 + retries);
    assert.deepEqual(actual, dy === -30 ? {...saved, height: 772} : saved);
  }
});
test("a display clamp keeps the requested viewport instead of changing a device profile", () => {
  const profile={width:1200,height:900};
  const metrics=constrainedViewportMetrics(profile,{width:1200,height:875,workArea:{width:1440,height:875}});
  assert.equal(metrics.width,1200);assert.equal(metrics.height,900);assert.ok(metrics.scale<1);assert.equal(metrics.mobile,false);
});
test("matching windows and unexplained viewport mismatches do not receive an emulation bypass", () => {
  assert.equal(constrainedViewportMetrics({width:1200,height:900},{width:1200,height:900,workArea:{width:1440,height:1000}}),null);
  assert.equal(constrainedViewportMetrics({width:1200,height:900},{width:1100,height:900,workArea:{width:1440,height:1000}}),null);
  const narrow = { width: 900, height: 875 };
  const measured = { width: 900, height: 876, scaleFactor: 1.5, workArea: { width: 1707, height: 960 } };
  assert.deepEqual(constrainedViewportMetrics(narrow, measured),
    { ...narrow, scale: 1, mobile: false, deviceScaleFactor: 0 });
  assert.equal(constrainedViewportMetrics(narrow, { ...measured, scaleFactor: 1 }), null);
  assert.equal(constrainedViewportMetrics(narrow, { ...measured, width: 901 }), null);
  assert.equal(constrainedViewportMetrics(narrow, { ...measured, height: 874 }), null);
});

test("odd editor breakpoints at 150% use whole device pixels and preserve CSS hits", () => {
  const measured = {width:600,height:900,workArea:{width:1707,height:960},scaleFactor:1.5};
  const profile = {width:599,height:900,boundary:true};
  for (const width of [599,600]) {
    const metrics = constrainedViewportMetrics(profile, {...measured, width});
    assert.deepEqual(metrics, {width:1198,height:1800,scale:0.5,deviceScaleFactor:0,mobile:false});
    assert.equal(metrics.width * metrics.scale, profile.width);
    assert.equal(metrics.height * metrics.scale, profile.height);
    assert.equal(viewportInput("Input.dispatchTouchEvent", {touchPoints:[{x:200,y:100}]}, metrics.scale).touchPoints[0].x, 100);
  }
  assert.equal(constrainedViewportMetrics(profile, {...measured, width:601}), null);
  assert.equal(constrainedViewportMetrics({...profile,width:600}, measured), null);
  assert.equal(constrainedViewportMetrics({...profile,boundary:false}, measured).scale, 1);
});

test("scaled native input lands on the CSS hit-test point without mutating the request",()=>{
  const touch={type:"touchStart",touchPoints:[{x:335,y:26,id:1,force:1}]};
  const mapped=viewportInput("Input.dispatchTouchEvent",touch,.8);
  assert.deepEqual(mapped.touchPoints,[{x:268,y:20.8,id:1,force:1}]);
  assert.equal(touch.touchPoints[0].x,335);
  const mouse=viewportInput("Input.dispatchMouseEvent",{type:"mousePressed",x:100,y:200,buttons:1},.8);
  assert.deepEqual(mouse,{type:"mousePressed",x:80,y:160,buttons:1});
  const key={type:"keyDown",key:"p"};assert.equal(viewportInput("Input.dispatchKeyEvent",key,.8),key);
  assert.equal(viewportInput("Input.dispatchTouchEvent",touch),touch);
  assert.throws(()=>viewportInput("Input.dispatchTouchEvent",touch,0),/Invalid/);
});
