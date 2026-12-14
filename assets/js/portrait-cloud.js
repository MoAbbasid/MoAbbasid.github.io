/* Hovering the sidebar photo turns it into a 3D dot cloud of the same person, tilting toward the mouse;
   dragging with the button held spins it further (round the back if you like), letting go eases it back.
   Desktop only (a mouse that can hover), nothing under reduced motion. The ~11 KB of dots
   (assets/portrait-cloud.bin, made by tools/make_pointcloud.py) are fetched on the first hover. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fig = document.querySelector('.portrait'), img = fig && fig.querySelector('img');
  if (!img || !window.fetch) return;

  var DUR = 420, SWAY = 0.12, MAX_YAW = 0.45, MAX_PITCH = 0.225, RELIEF = 1, FOCAL = 3.2;
  var cv, ctx, P, N, hx, hy, zoom, colour = '#19c26b';
  var X, Y, Q, loading = false, failed = false, inside = false;
  var target = 0, t = 0, yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, raf = 0, last = 0, t0 = 0;
  var drag = null;   // {x, y, yaw, pitch} at the moment the button went down

  function load() {
    loading = true;
    fetch('/assets/portrait-cloud.bin').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.arrayBuffer();
    }).then(function (buf) {
      var b = new Uint8Array(buf), minX = 1, maxX = -1, minY = 1, maxY = -1;
      N = b.length >> 2; P = new Float32Array(N * 4);
      for (var i = 0; i < b.length; i += 4) {
        var x = b[i] / 127.5 - 1, y = b[i + 1] / 127.5 - 1;
        P[i] = x; P[i + 1] = y; P[i + 2] = b[i + 2] / 255; P[i + 3] = b[i + 3] / 255;
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      // the cloud turns around the figure's centre and is scaled to sit inside the box
      hx = (minX + maxX) / 2; hy = (minY + maxY) / 2; zoom = 1.75 / Math.max(maxX - minX, maxY - minY);
      X = new Float32Array(N); Y = new Float32Array(N); Q = new Uint8Array(N);
      cv = document.createElement('canvas');
      cv.className = 'portrait__cloud'; cv.setAttribute('aria-hidden', 'true');
      fig.insertBefore(cv, img.nextSibling);
      ctx = cv.getContext('2d');
      if (inside) enter();
    }).catch(function () { failed = true; });   // photo simply stays as it is
  }

  function draw() {
    var W = cv.width, H = cv.height, ir = img.getBoundingClientRect(), cr = cv.getBoundingClientRect();
    var s = W / cr.width, half = ir.width / 2 * s;
    var ox = (ir.left - cr.left) * s + half, oy = (ir.top - cr.top) * s + half;
    var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    var depth = RELIEF * e, cy = Math.cos(yaw * e), sy = Math.sin(yaw * e), cp = Math.cos(pitch * e), sp = Math.sin(pitch * e);
    var sc = 1 + (zoom - 1) * e, cx0 = hx * (1 - e), cy0 = hy * (1 - e);
    for (var n = 0, i = 0; n < N; n++, i += 4) {
      var x = P[i] - hx, y = P[i + 1] - hy, z = (P[i + 2] - 0.35) * depth;
      var x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      var k = FOCAL / (FOCAL - z2) * sc;
      X[n] = ox + (cx0 + x1 * k) * half; Y[n] = oy + (cy0 + y1 * k) * half;
      // nearer and lighter dots are drawn bigger and stronger: that is what shows the shape in one colour
      var near = 0.6 * (z2 + 0.45) / 0.9 + 0.5 * P[i + 3];
      Q[n] = near <= 0 ? 0 : near >= 1 ? 3 : (near * 4) | 0;
    }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = colour;
    for (var q = 0; q < 4; q++) {
      var r = (0.5 + 0.15 * q) * s * 1.25 * (1 + 0.35 * (sc - 1));
      ctx.globalAlpha = (0.25 + 0.25 * q) * e;
      ctx.beginPath();
      for (var m = 0; m < N; m++) if (Q[m] === q) { ctx.moveTo(X[m] + r, Y[m]); ctx.arc(X[m], Y[m], r, 0, 6.2832); }
      ctx.fill();
    }
  }

  function frame(now) {
    var dt = Math.min(50, now - (last || now)); last = now;
    t = Math.max(0, Math.min(1, t + (target ? dt : -dt) / DUR));
    var sway = target && !drag ? Math.sin((now - t0) / 1400) * SWAY : 0;
    yaw += (tYaw + sway - yaw) * 0.08; pitch += (tPitch - pitch) * 0.08;
    draw();
    if (t > 0 || target) raf = requestAnimationFrame(frame);
    else { raf = 0; ctx.clearRect(0, 0, cv.width, cv.height); }   // idle: no work at all
  }

  function enter() {
    var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);   // re-sized each time, follows zoom and resizes
    colour = getComputedStyle(fig).getPropertyValue('--box').trim() || colour;
    target = 1; t0 = performance.now(); fig.classList.add('is-cloud');
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }

  fig.addEventListener('pointerenter', function (ev) {
    if (ev.pointerType && ev.pointerType !== 'mouse') return;
    inside = true;
    if (cv) enter(); else if (!loading && !failed) load();
  });
  function leave() {
    if (!cv || !target) return;
    target = 0; tYaw = 0; tPitch = 0; fig.classList.remove('is-cloud');
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  fig.addEventListener('pointerleave', function () {
    inside = false;
    if (!drag) leave();   // while dragging the pointer is captured; leave() runs on release instead
  });
  fig.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType !== 'mouse' || ev.button !== 0 || !cv || !target) return;
    ev.preventDefault();   // no image drag or text selection
    drag = { x: ev.clientX, y: ev.clientY, yaw: tYaw, pitch: tPitch };
    fig.setPointerCapture(ev.pointerId); fig.classList.add('is-dragging');
  });
  function release(ev) {
    if (!drag) return;
    drag = null; fig.classList.remove('is-dragging');
    var r = fig.getBoundingClientRect();
    inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    // spin back the short way round to the hover tilt
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    if (inside) tilt(ev); else leave();
  }
  fig.addEventListener('pointerup', release);
  fig.addEventListener('pointercancel', release);
  fig.addEventListener('pointermove', function (ev) {
    if (drag) {
      tYaw = drag.yaw + (ev.clientX - drag.x) / fig.offsetWidth * Math.PI * 1.5;
      tPitch = Math.max(-0.7, Math.min(0.7, drag.pitch - (ev.clientY - drag.y) / fig.offsetHeight * 1.2));
      return;
    }
    tilt(ev);
  });
  function tilt(ev) {
    var r = fig.getBoundingClientRect();
    tYaw = ((ev.clientX - r.left) / r.width - 0.5) * 2 * MAX_YAW;
    tPitch = -((ev.clientY - r.top) / r.height - 0.5) * 2 * MAX_PITCH;
  }
})();
