/**
 * Real-time WebGL optical glass & caustic aurora hero canvas.
 * Runs silently behind hero copy with zero external dependencies,
 * smoothly interpolating between dark obsidian and warm alabaster palettes.
 */
(function () {
  "use strict";

  const cfg = window.APP_CONFIG && window.APP_CONFIG.hero;
  const canvas = document.getElementById("heroShader");
  if (!canvas) return;
  // Save GPU when matched dark & light editorial photographs are active.
  if (cfg && cfg.darkImage && cfg.lightImage) {
    canvas.remove();
    return;
  }

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power"
  }) || canvas.getContext("experimental-webgl");

  if (!gl) {
    canvas.remove();
    return;
  }

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Sculptural domain-warped satin glass ribbons with thin-film Fresnel caustics
  const FRAG_SRC = `
    precision highp float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform float u_theme; // 0.0 = dark obsidian, 1.0 = light alabaster

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 1.92 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    // Soft glass ribbon fold evaluator
    float ribbon(vec2 p, float freq, float offset, float width, float t) {
      float wave = sin(p.x * freq + t + sin(p.y * 1.4 - t * 0.6) * 0.85) * 0.32;
      wave += cos(p.y * 1.9 + p.x * 1.1 - t * 0.45) * 0.14;
      float d = abs(p.y - offset - wave);
      float body = smoothstep(width, 0.0, d);
      float rim = exp(-pow((d - width * 0.24) * 18.0, 2.0));
      return body * 0.55 + rim * 0.95;
    }

    void main() {
      vec2 uv = v_uv;
      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      // Gentle diagonal editorial composition leaving left-bottom calm
      float t = u_time * 0.24;
      vec2 m = (u_mouse - 0.5) * vec2(0.18, 0.14);
      vec2 q = p + m;

      // Rotate coordinates so sculptural sweeps travel bottom-right -> upper-center
      float ang = -0.58;
      mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
      vec2 rp = R * (q - vec2(0.16, 0.08));

      // Smooth domain warp (silk / liquid borosilicate glass)
      float n1 = fbm(rp * 1.65 + vec2(t * 0.35, -t * 0.22));
      float n2 = fbm(rp * 2.1 + vec2(n1 * 1.35 - t * 0.2, n1 * 0.9 + t * 0.18));
      vec2 wp = rp + vec2(n1 - 0.5, n2 - 0.5) * 0.46;

      // Three layered sculptural glass folds
      float r1 = ribbon(wp, 2.25,  0.14, 0.40, t * 0.72);
      float r2 = ribbon(wp, 2.85, -0.10, 0.32, -t * 0.58 + 1.9);
      float r3 = ribbon(wp, 3.60, -0.34, 0.26, t * 0.45 + 3.4);

      // Specular optical ridge highlights from gradient approximation
      float field = r1 * 0.9 + r2 * 0.75 + r3 * 0.55;
      float spec = pow(smoothstep(0.32, 1.35, field + n2 * 0.38), 2.8);
      float caustic = pow(smoothstep(0.45, 1.05, sin(wp.x * 5.2 + wp.y * 4.1 + n2 * 4.5 + t) * 0.5 + 0.5), 4.0);

      // Keep top-left & bottom-left calmer for typography
      float calmZone = smoothstep(-0.35, 0.85, uv.x * 0.72 + uv.y * 0.62);

      // DARK PALETTE: Obsidian studio + champagne gold + burnt coral + slate sapphire
      vec3 dBase    = vec3(0.036, 0.036, 0.047);
      vec3 dSapphire= vec3(0.14, 0.29, 0.48);
      vec3 dCoral   = vec3(0.84, 0.36, 0.30);
      vec3 dAmber   = vec3(0.96, 0.73, 0.45);
      vec3 dRim     = vec3(1.00, 0.91, 0.79);

      vec3 darkCol = dBase;
      darkCol = mix(darkCol, dSapphire * 0.85, smoothstep(0.05, 0.95, r3) * (0.45 + 0.45 * calmZone));
      darkCol = mix(darkCol, dCoral * 0.82, smoothstep(0.15, 1.05, r2) * (0.40 + 0.48 * calmZone));
      darkCol = mix(darkCol, dAmber * 0.92, smoothstep(0.28, 1.15, r1 * (0.55 + 0.6 * n1)) * (0.38 + 0.58 * calmZone));
      darkCol += dRim * spec * 0.42 * (0.35 + 0.65 * calmZone);
      darkCol += vec3(0.65, 0.82, 0.98) * caustic * r3 * 0.26;
      // Rich jewel glow near upper-right
      float dSpot = exp(-length(uv - vec2(0.76, 0.68)) * 2.1);
      darkCol += dAmber * dSpot * 0.14;

      // LIGHT PALETTE: Warm alabaster + quartz mist blue + peach champagne
      vec3 lBase    = vec3(0.915, 0.902, 0.875);
      vec3 lMist    = vec3(0.56, 0.68, 0.80);
      vec3 lPeach   = vec3(0.91, 0.65, 0.49);
      vec3 lChamp   = vec3(0.95, 0.84, 0.66);
      vec3 lShadow  = vec3(0.32, 0.28, 0.25);

      vec3 lightCol = lBase;
      lightCol = mix(lightCol, lMist, smoothstep(0.08, 0.95, r3) * 0.58);
      lightCol = mix(lightCol, lPeach, smoothstep(0.16, 1.02, r2) * 0.55);
      lightCol = mix(lightCol, lChamp, smoothstep(0.25, 1.10, r1) * 0.52);
      lightCol = mix(lightCol, lShadow, smoothstep(0.0, 0.55, 1.0 - uv.y) * 0.42);
      lightCol += vec3(1.0, 0.97, 0.92) * spec * 0.48;
      lightCol += vec3(0.98, 0.85, 0.68) * caustic * 0.16;

      vec3 col = mix(darkCol, lightCol, u_theme);

      // Subtle architectural micro-dither to prevent 8-bit banding
      float dither = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.008;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    canvas.remove();
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.remove();
    return;
  }

  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_res");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uTheme = gl.getUniformLocation(prog, "u_theme");

  const frame = document.getElementById("heroFrame") || canvas.parentElement;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 1;
  let height = 1;
  function resize() {
    const rect = frame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }

  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetMX = 0.5;
  let targetMY = 0.5;
  let themeVal = document.documentElement.getAttribute("data-theme") === "light" ? 1.0 : 0.0;

  if (frame && !prefersReduced) {
    frame.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = frame.getBoundingClientRect();
      targetMX = (e.clientX - r.left) / Math.max(r.width, 1);
      targetMY = 1.0 - (e.clientY - r.top) / Math.max(r.height, 1);
    });
    frame.addEventListener("pointerleave", () => {
      targetMX = 0.5;
      targetMY = 0.5;
    });
  }

  window.addEventListener("resize", resize);
  resize();

  const start = performance.now();
  function render(now) {
    const elapsed = prefersReduced ? 3.2 : (now - start) * 0.001 + 3.2;
    const desiredTheme = document.documentElement.getAttribute("data-theme") === "light" ? 1.0 : 0.0;
    themeVal += (desiredTheme - themeVal) * 0.08;
    mouseX += (targetMX - mouseX) * 0.05;
    mouseY += (targetMY - mouseY) * 0.05;

    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uTheme, themeVal);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!prefersReduced) {
      window.requestAnimationFrame(render);
    }
  }

  // Reveal shader gracefully once first frame draws
  render(performance.now());
  canvas.classList.add("is-ready");

  if (prefersReduced) {
    // Re-render once on theme change when reduced motion is enabled
    const obs = new MutationObserver(() => {
      themeVal = document.documentElement.getAttribute("data-theme") === "light" ? 1.0 : 0.0;
      render(performance.now());
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
})();
