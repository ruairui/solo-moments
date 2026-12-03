/*
 * SoloMoments × HAOQI (#01) — 全屏雾蓝百叶阳光着色器 + Three.js 折射玻璃 hello 首屏扉页
 * 配色契约：雾蓝 #BFDDF0 · 墨黑 #000000 · 玻璃蓝 #88A8D9 · 钴蓝 #3080D8 · 云纹奶白 #FBFAF4
 * 缓动契约：cubic-bezier(0.22, 1, 0.36, 1) · 10 秒无缝循环向右上流动
 */
(function () {
  "use strict";

  const DEG2RAD = Math.PI / 180;
  const MAX_TILT_RAD = 12 * DEG2RAD; // 正负 12 度

  // 共享 GLSL 代码段：10 秒无缝周期噪声 + 斜向百叶窗阳光云纹
  const LOUVER_CLOUD_GLSL = `
    // 周期性哈希，确保 period 为整数时在 [0, period) 上无缝循环
    vec2 hash2Periodic(vec2 p, vec2 period) {
      vec2 mp = mod(p, period);
      mp = mod(mp + period, period);
      vec3 p3 = fract(vec3(mp.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return -1.0 + 2.0 * fract((p3.xx + p3.yz) * p3.zy);
    }

    float gradientNoisePeriodic(vec2 x, vec2 period) {
      vec2 i = floor(x);
      vec2 f = fract(x);
      vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

      float a = dot(hash2Periodic(i + vec2(0.0, 0.0), period), f - vec2(0.0, 0.0));
      float b = dot(hash2Periodic(i + vec2(1.0, 0.0), period), f - vec2(1.0, 0.0));
      float c = dot(hash2Periodic(i + vec2(0.0, 1.0), period), f - vec2(0.0, 1.0));
      float d = dot(hash2Periodic(i + vec2(1.0, 1.0), period), f - vec2(1.0, 1.0));

      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    // 计算百叶窗斜向阳光云纹（10 秒无缝向右上流动循环）
    vec3 evalLouverSunlight(vec2 uv, vec2 res, float timeSec, float isDark) {
      float aspect = res.x / max(res.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      // 10 秒一个完整无缝循环：phase 从 0 -> 1
      float phase = fract(timeSec * 0.1);
      float tau = phase * 6.28318530718;

      // 旋转约 -28 度，形成百叶窗斜落墙面的光影倾角，同时云纹沿向右上方向漂移
      float ca = 0.8829476;
      float sa = -0.4694716;
      vec2 rp = mat2(ca, -sa, sa, ca) * p;

      // 各向异性拉伸（斜向丝缕云纹）+ 整数周期平移，严格向右上（+x, +y）流动且 10s 无接缝
      vec2 per1 = vec2(6.0, 6.0);
      vec2 per2 = vec2(12.0, 12.0);
      vec2 flow1 = vec2(6.0, 6.0) * phase;
      vec2 flow2 = vec2(12.0, 12.0) * phase;

      float n1 = gradientNoisePeriodic(vec2(p.x * 2.15, p.y * 2.55) + vec2(3.0) - flow1, per1);
      float n2 = gradientNoisePeriodic(vec2(rp.x * 3.10, rp.y * 5.60) + vec2(5.0) - flow2, per2);
      float n3 = gradientNoisePeriodic(
        vec2(rp.x * 5.20, rp.y * 8.40) - flow2 + vec2(cos(tau), sin(tau)) * 0.42,
        per2
      );

      float cloudFbm = n1 * 0.50 + n2 * 0.34 + n3 * 0.16;

      // 阳光透过百叶窗落在雾蓝墙面上的斜向柔化云纹（每 10s 平移整 2 个周期，云气自然晕染光栅边缘）
      float louverPhase = (rp.y * 3.85 - phase * 2.0 + cloudFbm * 0.82 + n1 * 0.35) * 6.28318530718;
      float louverSlats = 0.5 + 0.5 * cos(louverPhase);
      louverSlats = smoothstep(0.10, 0.90, louverSlats);

      // 大尺度斜向晴空窗框漫射光束（模拟窗格投射范围与柔白云团交织）
      float windowBeam = smoothstep(-0.62, 0.52, p.x * 0.42 + p.y * 0.48 + 0.24 + n1 * 0.34);
      float cloudBody = smoothstep(-0.28, 0.48, cloudFbm * 0.85 + (louverSlats - 0.44) * 0.48);
      float sunMix = clamp(cloudBody * (0.46 + 0.54 * windowBeam), 0.0, 1.0);

      // 浅色精确色值：雾蓝 #BFDDF0 / 微深雾蓝过渡 #B1D4EC / 云纹奶白 #FBFAF4
      vec3 mistBlue = vec3(0.7490, 0.8667, 0.9412);
      vec3 mistDeep = vec3(0.6980, 0.8353, 0.9255);
      vec3 creamCloud = vec3(0.9843, 0.9804, 0.9569);

      vec3 lightCol = mix(mistDeep, mistBlue, smoothstep(-0.5, 0.45, n1 + 0.15));
      lightCol = mix(lightCol, creamCloud, sunMix * 0.88);

      // 暗夜模式：深海夜雾蓝 + 月光百叶斜影
      vec3 nightBase = vec3(0.047, 0.078, 0.129);
      vec3 nightMid  = vec3(0.075, 0.125, 0.204);
      vec3 nightBeam = vec3(0.165, 0.258, 0.388);
      vec3 darkCol = mix(nightBase, nightMid, smoothstep(-0.5, 0.45, n1 + 0.15));
      darkCol = mix(darkCol, nightBeam, sunMix * 0.72);

      return mix(lightCol, darkCol, isDark);
    }
  `;

  // =========================================================================
  // 1. 全屏背景 WebGL 百叶阳光云纹着色器（#louverSkyCanvas）
  // =========================================================================
  const skyEngine = {
    canvas: null,
    gl: null,
    program: null,
    uTime: null,
    uRes: null,
    uDark: null,
    active: false,
    isDark: 0,
    rafId: 0,
    startMs: performance.now()
  };

  function compileGLShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[LouverSky] Shader compile error:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initSkyShader() {
    const canvas = document.getElementById("louverSkyCanvas");
    if (!canvas) return;
    skyEngine.canvas = canvas;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power"
    });
    if (!gl) return;
    skyEngine.gl = gl;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uDark;
      ${LOUVER_CLOUD_GLSL}
      void main() {
        vec3 col = evalLouverSunlight(vUv, uRes, uTime, uDark);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const vs = compileGLShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileGLShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    skyEngine.program = prog;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    skyEngine.uRes = gl.getUniformLocation(prog, "uRes");
    skyEngine.uTime = gl.getUniformLocation(prog, "uTime");
    skyEngine.uDark = gl.getUniformLocation(prog, "uDark");

    resizeSkyCanvas();
    window.addEventListener("resize", resizeSkyCanvas, { passive: true });
  }

  function resizeSkyCanvas() {
    if (!skyEngine.canvas || !skyEngine.gl) return;
    // 背景柔和云纹用 1.25x DPR 即可保持极度丝滑且超低功耗
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (skyEngine.canvas.width !== w || skyEngine.canvas.height !== h) {
      skyEngine.canvas.width = w;
      skyEngine.canvas.height = h;
      skyEngine.gl.viewport(0, 0, w, h);
    }
  }

  function renderSkyLoop(now) {
    if (!skyEngine.active || document.hidden || !skyEngine.gl || !skyEngine.program) {
      skyEngine.rafId = 0;
      return;
    }
    const gl = skyEngine.gl;
    const elapsed = (now - skyEngine.startMs) * 0.001;
    gl.useProgram(skyEngine.program);
    gl.uniform2f(skyEngine.uRes, skyEngine.canvas.width, skyEngine.canvas.height);
    gl.uniform1f(skyEngine.uTime, elapsed);
    gl.uniform1f(skyEngine.uDark, skyEngine.isDark);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    skyEngine.rafId = requestAnimationFrame(renderSkyLoop);
  }

  function setSkyActive(active, isDark) {
    skyEngine.isDark = isDark ? 1 : 0;
    skyEngine.active = Boolean(active);
    document.body.classList.toggle("haoqi-sky-active", skyEngine.active);
    if (skyEngine.active && !skyEngine.rafId && !document.hidden) {
      resizeSkyCanvas();
      skyEngine.rafId = requestAnimationFrame(renderSkyLoop);
    }
  }

  // =========================================================================
  // 2. Three.js 3D 首屏主角：半透明折射玻璃蓝 hello + 钴蓝圆角立体箭头
  // =========================================================================
  const hero3D = {
    initialized: false,
    wrapper: null,
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    helloPivot: null,
    helloMesh: null,
    helloShadowMesh: null,
    glassUniforms: null,
    arrowAnchor: null,
    arrowSpinGroup: null,
    arrowShadow: null,
    arrowMaterial: null,
    isVisibleInViewport: true,
    isStageDisplayed: true,
    rafId: 0,
    lastFrameMs: 0,
    introStartMs: 0,
    // 指针与弹性跟随物理状态
    pointerNormX: 0,
    pointerNormY: 0,
    hasUserPointer: false,
    pointerClientX: 0,
    pointerClientY: 0,
    rotX: 0,
    rotY: 0,
    velRotX: 0,
    velRotY: 0,
    posX: 0,
    posY: 0,
    velPosX: 0,
    velPosY: 0,
    arrowAngle: -Math.PI * 0.42, // 默认指向右下方手记流
    isHoveringArrow: false,
    scramblePlayed: false,
    clockTimer: 0
  };

  // 手写连笔单笔管状 hello 三维空间控制点（含前后交叉微层差，无生硬折角）
  function buildCursiveHelloCurve(THREE) {
    const raw = [
      // 起笔游丝 -> h 长上伸环
      [-3.26, -0.18,  0.04],
      [-2.94,  0.22,  0.00],
      [-2.58,  0.94, -0.07],
      [-2.36,  1.46, -0.10],
      [-2.50,  1.64, -0.03],
      [-2.72,  1.42,  0.06],
      [-2.80,  0.76,  0.11],
      [-2.88, -0.08,  0.10],
      [-2.92, -0.68,  0.06],
      // h 底部回锋与圆拱
      [-2.86, -0.74,  0.00],
      [-2.74, -0.26, -0.05],
      [-2.48,  0.22, -0.04],
      [-2.20,  0.26,  0.00],
      [-2.04, -0.08,  0.05],
      [-2.02, -0.58,  0.06],
      [-1.84, -0.72,  0.04],
      // 连笔至 e
      [-1.54, -0.52, -0.01],
      [-1.28, -0.16, -0.07],
      [-0.96,  0.08, -0.08],
      [-1.02,  0.32, -0.02],
      [-1.30,  0.34,  0.04],
      [-1.50,  0.04,  0.08],
      [-1.46, -0.46,  0.09],
      [-1.20, -0.72,  0.05],
      [-0.84, -0.54,  0.00],
      // 第一个高挑连笔 l
      [-0.48, -0.02, -0.07],
      [-0.14,  0.86, -0.11],
      [ 0.02,  1.44, -0.07],
      [-0.14,  1.64,  0.00],
      [-0.36,  1.36,  0.08],
      [-0.46,  0.56,  0.12],
      [-0.46, -0.34,  0.09],
      [-0.32, -0.70,  0.05],
      [ 0.02, -0.56, -0.01],
      // 第二个高挑连笔 l
      [ 0.38, -0.02, -0.07],
      [ 0.72,  0.84, -0.11],
      [ 0.88,  1.42, -0.07],
      [ 0.72,  1.62,  0.00],
      [ 0.50,  1.34,  0.08],
      [ 0.40,  0.56,  0.12],
      [ 0.40, -0.34,  0.09],
      [ 0.54, -0.70,  0.05],
      [ 0.88, -0.52, -0.01],
      // 圆润饱满的连笔 o + 灵动收尾挑笔
      [ 1.14, -0.16, -0.06],
      [ 1.24, -0.58, -0.02],
      [ 1.58, -0.74,  0.04],
      [ 1.94, -0.46,  0.07],
      [ 2.02,  0.02,  0.05],
      [ 1.78,  0.34,  0.01],
      [ 1.42,  0.28,  0.06],
      [ 1.34,  0.02,  0.13],
      [ 1.66, -0.04,  0.15],
      [ 2.16,  0.12,  0.11],
      [ 2.58,  0.34,  0.06]
    ];

    const pts = raw.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    return new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.45);
  }

  // 构建圆角钴蓝 3D 箭头几何体（指向 +X 轴方向，几何中心居中）
  function buildRoundedArrowGeometry(THREE) {
    const shape = new THREE.Shape();
    // 圆角胶囊箭杆 + 圆润饱满三角箭翼（带 quadraticCurveTo 圆滑转角）
    shape.moveTo(-0.46, -0.11);
    shape.quadraticCurveTo(-0.56, -0.11, -0.56, 0.0);
    shape.quadraticCurveTo(-0.56,  0.11, -0.46, 0.11);
    shape.lineTo(-0.04,  0.11);
    shape.quadraticCurveTo( 0.02,  0.11, -0.02, 0.17);
    shape.lineTo(-0.14,  0.31);
    shape.quadraticCurveTo(-0.20,  0.39, -0.12, 0.44);
    shape.quadraticCurveTo(-0.04,  0.49,  0.05, 0.42);
    shape.lineTo( 0.48,  0.08);
    shape.quadraticCurveTo( 0.58,  0.00,  0.48, -0.08);
    shape.lineTo( 0.05, -0.42);
    shape.quadraticCurveTo(-0.04, -0.49, -0.12, -0.44);
    shape.quadraticCurveTo(-0.20, -0.39, -0.14, -0.31);
    shape.lineTo(-0.02, -0.17);
    shape.quadraticCurveTo( 0.02, -0.11, -0.04, -0.11);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 10,
      steps: 1,
      bevelSize: 0.075,
      bevelThickness: 0.085,
      curveSegments: 24
    });
    geo.center();
    return geo;
  }

  // 生成柔和圆形阴影贴图（零外部图片依赖）
  function createSoftBlobShadowTexture(THREE, r, g, b, maxAlpha) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${maxAlpha})`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${maxAlpha * 0.48})`);
    grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function initHero3DStage() {
    if (hero3D.initialized || !window.THREE) return;
    const wrapper = document.getElementById("haoqiStageWrapper");
    const canvas = document.getElementById("haoqiHero3DCanvas");
    if (!wrapper || !canvas) return;

    const THREE = window.THREE;
    hero3D.wrapper = wrapper;
    hero3D.canvas = canvas;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (err) {
      console.warn("[HaoqiStage] WebGLRenderer fallback:", err);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    hero3D.renderer = renderer;

    const scene = new THREE.Scene();
    hero3D.scene = scene;

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50);
    camera.position.set(0, 0, 8.8);
    hero3D.camera = camera;

    // 灯光（精准校准使立体箭头主受光面呈现纯正钴蓝 #3080D8，斜角带温润高光与深海暗部层次）
    const ambLight = new THREE.AmbientLight(0xd4e6ff, 0.52);
    scene.add(ambLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.72);
    keyLight.position.set(-2.4, 3.8, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ea8f5, 0.36);
    rimLight.position.set(3.4, -2.4, 2.6);
    scene.add(rimLight);

    // ---- 主角 1：半透明折射玻璃蓝 hello ----
    const helloPivot = new THREE.Group();
    scene.add(helloPivot);
    hero3D.helloPivot = helloPivot;

    const curve = buildCursiveHelloCurve(THREE);
    const tubeRadius = 0.168;
    const tubeGeo = new THREE.TubeGeometry(curve, 400, tubeRadius, 34, false);

    // 两端焊接圆润半球封口，让连笔管状首尾饱满圆滑
    const startPt = curve.getPoint(0);
    const endPt = curve.getPoint(1);
    const capGeoStart = new THREE.SphereGeometry(tubeRadius, 32, 20);
    capGeoStart.translate(startPt.x, startPt.y, startPt.z);
    const capGeoEnd = new THREE.SphereGeometry(tubeRadius, 32, 20);
    capGeoEnd.translate(endPt.x, endPt.y, endPt.z);

    const glassUniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1920, 1080) },
      uDark: { value: 0 },
      uLightDir: { value: new THREE.Vector3(-0.38, 0.62, 0.69).normalize() },
      uOpacity: { value: 1.0 }
    };
    hero3D.glassUniforms = glassUniforms;

    // 物理级半透明折射玻璃着色器（#88A8D9 玻璃蓝体积吸收 + RGB 色散折射云纹与十字细网格 + 动态高光）
    const glassMat = new THREE.ShaderMaterial({
      uniforms: glassUniforms,
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vViewPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 mv = viewMatrix * wp;
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vViewPos;

        uniform float uTime;
        uniform vec2 uRes;
        uniform float uDark;
        uniform vec3 uLightDir;
        uniform float uOpacity;

        ${LOUVER_CLOUD_GLSL}

        // 采样底层百叶云纹 + 十字细网格，使透过玻璃管壁能看到真实的扭曲折射纹理
        vec3 sampleBackdropWithGrid(vec2 uv) {
          vec2 clampedUv = clamp(uv, 0.002, 0.998);
          vec3 sky = evalLouverSunlight(clampedUv, uRes, uTime, uDark);
          vec2 px = clampedUv * uRes;
          vec2 cell = mod(px, 48.0);
          float lineX = 1.0 - smoothstep(0.0, 1.15, min(cell.x, 48.0 - cell.x));
          float lineY = 1.0 - smoothstep(0.0, 1.15, min(cell.y, 48.0 - cell.y));
          float gridAlpha = max(lineX, lineY) * (uDark > 0.5 ? 0.06 : 0.045);
          vec3 gridCol = uDark > 0.5 ? vec3(0.75, 0.85, 1.0) : vec3(0.0);
          return mix(sky, gridCol, gridAlpha);
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);

          vec2 screenUv = gl_FragCoord.xy / max(uRes, vec2(1.0));

          // 玻璃管透镜折射偏移（带轻微红蓝棱镜色散）
          vec2 refractBase = N.xy * (0.052 + (1.0 - NdotV) * 0.045);
          vec3 refrCol;
          refrCol.r = sampleBackdropWithGrid(screenUv - refractBase * 0.92).r;
          refrCol.g = sampleBackdropWithGrid(screenUv - refractBase * 1.02).g;
          refrCol.b = sampleBackdropWithGrid(screenUv - refractBase * 1.13).b;

          // 玻璃蓝 #88A8D9 (0.533, 0.659, 0.851) 体积滤光与中心厚度吸收
          vec3 glassTint = vec3(0.5333, 0.6588, 0.8510);
          vec3 deepGlass = vec3(0.388, 0.553, 0.808);
          float centerDepth = pow(NdotV, 0.75);
          vec3 bodyCol = mix(refrCol * mix(vec3(1.0), glassTint * 1.18, 0.62), glassTint, 0.44 * centerDepth + 0.16);
          bodyCol = mix(bodyCol, deepGlass, 0.24 * pow(NdotV, 1.8));

          // 管壁内部下半缘焦散透亮感（Caustic belly glow）
          float caustic = smoothstep(-0.15, -0.88, N.y) * pow(NdotV, 1.1) * 0.22;
          bodyCol += vec3(0.84, 0.92, 1.0) * caustic;

          // 主光源动态高光（随鼠标移动与字形倾侧而平滑流转）
          vec3 L1 = normalize(uLightDir);
          vec3 H1 = normalize(L1 + V);
          float specSharp = pow(max(dot(N, H1), 0.0), 110.0);
          float specSoft  = pow(max(dot(N, H1), 0.0), 20.0);

          // 副光源反光条（模拟左下柔光箱清漆反射）
          vec3 L2 = normalize(vec3(0.52, -0.45, 0.72));
          vec3 H2 = normalize(L2 + V);
          float specFill = pow(max(dot(N, H2), 0.0), 48.0);

          // 菲涅尔边缘高透光环
          float fresnel = pow(1.0 - NdotV, 3.1);
          vec3 rimCol = mix(vec3(0.68, 0.82, 0.98), vec3(0.97, 0.99, 1.0), 0.68);

          vec3 finalCol = bodyCol;
          finalCol = mix(finalCol, rimCol, fresnel * 0.58);
          finalCol += vec3(1.0, 1.0, 1.0) * (specSharp * 0.92 + specSoft * 0.22);
          finalCol += vec3(0.85, 0.93, 1.0) * (specFill * 0.30);

          float alpha = clamp(0.84 + fresnel * 0.14 + specSharp * 0.2, 0.0, 1.0) * uOpacity;
          gl_FragColor = vec4(finalCol, alpha);
        }
      `
    });

    const helloGroup = new THREE.Group();
    helloGroup.add(new THREE.Mesh(tubeGeo, glassMat));
    helloGroup.add(new THREE.Mesh(capGeoStart, glassMat));
    helloGroup.add(new THREE.Mesh(capGeoEnd, glassMat));
    helloPivot.add(helloGroup);
    hero3D.helloMesh = helloGroup;

    // hello 墙面轻柔投影（极淡蓝灰体积漫射影，增强悬浮空间感）
    const helloShadowTex = createSoftBlobShadowTexture(THREE, 36, 72, 122, 0.13);
    const helloShadowMat = new THREE.MeshBasicMaterial({
      map: helloShadowTex,
      transparent: true,
      depthWrite: false
    });
    const helloShadow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.5), helloShadowMat);
    helloShadow.position.set(0.08, -0.32, -0.65);
    helloPivot.add(helloShadow);
    hero3D.helloShadowMesh = helloShadow;

    // ---- 主角 2：右下方圆角钴蓝 #3080D8 立体箭头 + 软阴影 ----
    const arrowAnchor = new THREE.Group();
    scene.add(arrowAnchor);
    hero3D.arrowAnchor = arrowAnchor;

    // 独立软阴影圆盘（不随箭头自转而改变光源投射方向）
    const arrowShadowTex = createSoftBlobShadowTexture(THREE, 24, 62, 128, 0.30);
    const arrowShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({
        map: arrowShadowTex,
        transparent: true,
        depthWrite: false
      })
    );
    arrowShadow.position.set(0.08, -0.15, -0.26);
    arrowAnchor.add(arrowShadow);
    hero3D.arrowShadow = arrowShadow;

    const arrowSpinGroup = new THREE.Group();
    arrowAnchor.add(arrowSpinGroup);
    hero3D.arrowSpinGroup = arrowSpinGroup;

    const arrowGeo = buildRoundedArrowGeometry(THREE);
    const arrowMat = new THREE.MeshPhysicalMaterial({
      color: 0x226bc4, // 受光后正面还原纯正钴蓝 #3080D8
      emissive: 0x0b295c,
      emissiveIntensity: 0.24,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18
    });
    hero3D.arrowMaterial = arrowMat;

    const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
    arrowSpinGroup.add(arrowMesh);

    hero3D.initialized = true;
    hero3D.introStartMs = performance.now();
    hero3D.lastFrameMs = hero3D.introStartMs;

    layoutHero3DViewport();
    bindHeroEvents();
    startHeroClockAndScramble();
    ensureHeroLoop();
  }

  // 自适应窗口与横竖屏构图：桌面端 16:9 大气舒展，手机竖屏完整留白不裁切
  function layoutHero3DViewport() {
    if (!hero3D.initialized || !hero3D.wrapper) return;
    const rect = hero3D.wrapper.getBoundingClientRect();
    const w = Math.max(1, rect.width || window.innerWidth);
    const h = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    hero3D.renderer.setPixelRatio(dpr);
    hero3D.renderer.setSize(w, h, false);
    hero3D.glassUniforms.uRes.value.set(w * dpr, h * dpr);

    const aspect = w / h;
    hero3D.camera.aspect = aspect;
    hero3D.camera.position.z = aspect < 0.85 ? 9.2 : 8.6;
    hero3D.camera.updateProjectionMatrix();

    const vH = 2 * Math.tan((hero3D.camera.fov * DEG2RAD) / 2) * hero3D.camera.position.z;
    const vW = vH * aspect;

    // 按可见视锥宽度自适应缩放 hello（6.25 单位宽），确保手机竖屏左右留白充裕不裁切，桌面 16:9 原尺寸舒展
    const baseHelloScale = Math.min(1.0, (vW * 0.86) / 6.25);
    hero3D.helloPivot.userData.baseScale = baseHelloScale;

    // hello 位于画面中间偏上（大标题在左下角前一层，轻微前压产生真实空间叠层感）
    const baseHelloY = aspect < 0.85 ? vH * 0.105 : vH * 0.062;
    hero3D.helloPivot.userData.baseX = aspect < 0.85 ? 0.12 * baseHelloScale : 0;
    hero3D.helloPivot.userData.baseY = baseHelloY;

    // 钴蓝立体箭头位于 hello 右下方，圆润醒目
    const arrowScale = aspect < 0.85 ? Math.max(0.42, baseHelloScale * 1.05) : 0.76;
    hero3D.arrowAnchor.userData.baseScale = arrowScale;
    hero3D.arrowAnchor.scale.setScalar(arrowScale);
    const arrowX = aspect < 0.85 ? Math.min(vW * 0.30, 2.25 * baseHelloScale) : Math.min(vW * 0.24, 2.48);
    const arrowY = baseHelloY - (aspect < 0.85 ? 1.55 * baseHelloScale + 0.34 : 1.22);
    hero3D.arrowAnchor.userData.baseX = arrowX;
    hero3D.arrowAnchor.userData.baseY = arrowY;
    hero3D.arrowAnchor.position.set(arrowX, arrowY, 0.55);
  }

  function updateCoordReadout(x, y) {
    const el = document.getElementById("heroCoordReadout");
    if (!el) return;
    const sx = String(Math.max(0, Math.round(x))).padStart(4, "0");
    const sy = String(Math.max(0, Math.round(y))).padStart(4, "0");
    el.textContent = `X:${sx}  Y:${sy}`;
  }

  function isPointNearArrow(clientX, clientY) {
    if (!hero3D.initialized || !hero3D.wrapper || !window.THREE) return false;
    const rect = hero3D.wrapper.getBoundingClientRect();
    if (clientY < rect.top || clientY > rect.bottom) return false;
    const v = new window.THREE.Vector3();
    hero3D.arrowAnchor.getWorldPosition(v);
    v.project(hero3D.camera);
    const ax = rect.left + (v.x * 0.5 + 0.5) * rect.width;
    const ay = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
    return Math.hypot(clientX - ax, clientY - ay) <= 54;
  }

  function scrollToMomentsStream() {
    const anchor = document.getElementById("momentsStreamAnchor") || document.getElementById("app");
    if (!anchor) return;
    const startY = window.scrollY || window.pageYOffset;
    const targetY = anchor.getBoundingClientRect().top + startY;
    const dist = targetY - startY;
    const dur = 760;
    const t0 = performance.now();

    // cubic-bezier(0.22, 1, 0.36, 1) 近似高精度五次缓出曲线
    function easeOutQuint(t) {
      return 1 - Math.pow(1 - t, 4.2);
    }

    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, startY + dist * easeOutQuint(p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function bindHeroEvents() {
    window.addEventListener("resize", layoutHero3DViewport, { passive: true });

    window.addEventListener(
      "pointermove",
      (e) => {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        hero3D.pointerClientX = e.clientX;
        hero3D.pointerClientY = e.clientY;
        hero3D.pointerNormX = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
        hero3D.pointerNormY = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
        hero3D.hasUserPointer = true;
        updateCoordReadout(e.clientX, e.clientY);

        if (hero3D.wrapper && hero3D.isStageDisplayed) {
          const near = isPointNearArrow(e.clientX, e.clientY);
          if (near !== hero3D.isHoveringArrow) {
            hero3D.isHoveringArrow = near;
            hero3D.wrapper.style.cursor = near ? "pointer" : "";
          }
        }
      },
      { passive: true }
    );

    // 移动端陀螺仪温和倾侧支持（无需弹窗权限的设备直接生效）
    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (hero3D.hasUserPointer) return;
        if (typeof e.gamma === "number" && typeof e.beta === "number") {
          hero3D.pointerNormX = Math.max(-1, Math.min(1, e.gamma / 28));
          hero3D.pointerNormY = Math.max(-1, Math.min(1, (e.beta - 42) / 28));
        }
      },
      { passive: true }
    );

    // 点击钴蓝 3D 立体箭头丝滑滚入下方朋友圈手记流
    if (hero3D.wrapper) {
      hero3D.wrapper.addEventListener("click", (e) => {
        if (e.target.closest("[data-hero-action]") || e.target.closest("[data-action]")) return;
        if (isPointNearArrow(e.clientX, e.clientY)) {
          scrollToMomentsStream();
        }
      });
    }

    // 离屏自动休眠 Three.js 渲染循环，确保阅读/写动态时零额外功耗
    if ("IntersectionObserver" in window && hero3D.wrapper) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const ent of entries) {
            hero3D.isVisibleInViewport = ent.isIntersecting && ent.intersectionRatio > 0.02;
          }
          ensureHeroLoop();
        },
        { threshold: [0, 0.03, 0.2] }
      );
      io.observe(hero3D.wrapper);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        if (skyEngine.active && !skyEngine.rafId) {
          skyEngine.rafId = requestAnimationFrame(renderSkyLoop);
        }
        hero3D.lastFrameMs = performance.now();
        ensureHeroLoop();
      }
    });
  }

  // 进场标题逐字乱码跳变解码（约 1.2 秒，cubic-bezier(0.22, 1, 0.36, 1) 节奏）
  function playHeadlineScramble() {
    const lines = document.querySelectorAll(".haoqi-headline-line[data-target-text]");
    if (!lines.length) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/&+";
    const duration = 1200;
    const t0 = performance.now();

    const descriptors = Array.from(lines).map((el, lineIdx) => {
      const target = el.getAttribute("data-target-text") || "";
      return { el, target, lineIdx };
    });

    function tick(now) {
      const elapsed = now - t0;
      const linearP = Math.min(1, elapsed / duration);
      // 模拟 cubic-bezier(0.22, 1, 0.36, 1) 快速推进并柔和收尾
      const easedP = 1 - Math.pow(1 - linearP, 3.2);

      for (const item of descriptors) {
        const { el, target, lineIdx } = item;
        const len = target.length;
        let out = "";
        for (let i = 0; i < len; i++) {
          const ch = target[i];
          if (ch === " ") {
            out += " ";
            continue;
          }
          const charThreshold = (lineIdx * 0.16 + (i / Math.max(1, len)) * 0.68);
          if (easedP >= charThreshold || linearP >= 1) {
            out += ch;
          } else {
            const seed = Math.floor(elapsed / 42) + i * 7 + lineIdx * 13;
            out += glyphs[seed % glyphs.length];
          }
        }
        el.textContent = out;
      }

      if (linearP < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  function updateClockWeatherHud() {
    const el = document.getElementById("heroTimeWeatherHud");
    if (!el) return;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const weather = window.__smLatestWeather || "晴空";
    el.textContent = `${timeStr} · ${weather}`;
  }

  function startHeroClockAndScramble() {
    updateClockWeatherHud();
    if (!hero3D.clockTimer) {
      hero3D.clockTimer = window.setInterval(updateClockWeatherHud, 1000);
    }
    if (!hero3D.scramblePlayed) {
      hero3D.scramblePlayed = true;
      playHeadlineScramble();
    }
  }

  function ensureHeroLoop() {
    const shouldRun =
      hero3D.initialized &&
      hero3D.isStageDisplayed &&
      hero3D.isVisibleInViewport &&
      !document.hidden;
    if (shouldRun && !hero3D.rafId) {
      hero3D.lastFrameMs = performance.now();
      hero3D.rafId = requestAnimationFrame(renderHero3DFrame);
    }
  }

  function renderHero3DFrame(now) {
    if (
      !hero3D.initialized ||
      !hero3D.isStageDisplayed ||
      !hero3D.isVisibleInViewport ||
      document.hidden
    ) {
      hero3D.rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - hero3D.lastFrameMs) * 0.001));
    hero3D.lastFrameMs = now;

    // 同步着色器全局时钟（与底层 #louverSkyCanvas 完全同相，保证透过玻璃折射的百叶云纹严丝合缝）
    const sharedElapsed = (now - skyEngine.startMs) * 0.001;
    hero3D.glassUniforms.uTime.value = sharedElapsed;
    hero3D.glassUniforms.uDark.value = skyEngine.isDark;

    // 1. 进场动画：hello 从下方浮上来并轻微回弹（约 1.25s 阻尼回弹）
    const introT = Math.max(0, (now - hero3D.introStartMs) * 0.001);
    let introYOffset = 0;
    let introScale = 1;
    let introArrowScale = 1;
    if (introT < 1.55) {
      const p = Math.min(1, introT / 1.25);
      // 柔和过冲回弹曲线（浮起轻微越过平衡位约 6% 后落定）
      const spring = 1 - Math.exp(-5.4 * p) * Math.cos(4.4 * p);
      introYOffset = -1.65 * (1 - spring);
      introScale = 0.86 + 0.14 * Math.min(1.04, spring);
      hero3D.glassUniforms.uOpacity.value = Math.min(1, introT / 0.48);

      const ap = Math.max(0, Math.min(1, (introT - 0.18) / 1.05));
      const aSpring = 1 - Math.exp(-5.8 * ap) * Math.cos(4.6 * ap);
      introArrowScale = Math.max(0.001, aSpring);
    } else {
      hero3D.glassUniforms.uOpacity.value = 1;
    }

    // 2. 鼠标跟随倾斜（正负 12 度，带弹性）+ 未交互时的轻呼吸微动
    const idleBreathX = hero3D.hasUserPointer ? 0 : Math.sin(sharedElapsed * 0.95) * 0.16;
    const idleBreathY = hero3D.hasUserPointer ? 0 : Math.cos(sharedElapsed * 0.75) * 0.12;
    const nx = hero3D.pointerNormX + idleBreathX;
    const ny = hero3D.pointerNormY + idleBreathY;

    const targetRotY = nx * MAX_TILT_RAD;
    const targetRotX = ny * MAX_TILT_RAD;
    const targetPosX = nx * 0.22;
    const targetPosY = -ny * 0.16;

    const stiffness = 118;
    const damping = 13.8;

    const accRotX = (targetRotX - hero3D.rotX) * stiffness - hero3D.velRotX * damping;
    const accRotY = (targetRotY - hero3D.rotY) * stiffness - hero3D.velRotY * damping;
    hero3D.velRotX += accRotX * dt;
    hero3D.velRotY += accRotY * dt;
    hero3D.rotX += hero3D.velRotX * dt;
    hero3D.rotY += hero3D.velRotY * dt;

    const accPosX = (targetPosX - hero3D.posX) * 72 - hero3D.velPosX * 12;
    const accPosY = (targetPosY - hero3D.posY) * 72 - hero3D.velPosY * 12;
    hero3D.velPosX += accPosX * dt;
    hero3D.velPosY += accPosY * dt;
    hero3D.posX += hero3D.velPosX * dt;
    hero3D.posY += hero3D.velPosY * dt;

    const baseX = hero3D.helloPivot.userData.baseX || 0;
    const baseY = hero3D.helloPivot.userData.baseY || 0.35;
    const baseHelloScale = hero3D.helloPivot.userData.baseScale || 1.0;

    hero3D.helloPivot.position.set(baseX + hero3D.posX * baseHelloScale, baseY + hero3D.posY * baseHelloScale + introYOffset * baseHelloScale, 0);
    hero3D.helloPivot.rotation.set(hero3D.rotX, hero3D.rotY, -hero3D.rotY * 0.18);
    hero3D.helloPivot.scale.setScalar(baseHelloScale * introScale);

    // 玻璃高光位置随鼠标/倾角实时流转
    hero3D.glassUniforms.uLightDir.value
      .set(-0.36 + nx * 0.52, 0.62 - ny * 0.44, 0.72)
      .normalize();

    // 3. 钴蓝立体箭头：始终指向鼠标，转向有 0.2 秒延迟（τ ≈ 0.14s 指数平滑对应 ~0.2s 响应延迟）
    let desiredAngle = -Math.PI * 0.5; // 未移动鼠标前指向正下方手记流
    if (hero3D.hasUserPointer && hero3D.wrapper && window.THREE) {
      const rect = hero3D.wrapper.getBoundingClientRect();
      const v = new window.THREE.Vector3();
      hero3D.arrowAnchor.getWorldPosition(v);
      v.project(hero3D.camera);
      const arrowScreenX = rect.left + (v.x * 0.5 + 0.5) * rect.width;
      const arrowScreenY = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
      const dx = hero3D.pointerClientX - arrowScreenX;
      const dy = -(hero3D.pointerClientY - arrowScreenY);
      if (Math.hypot(dx, dy) > 4) {
        desiredAngle = Math.atan2(dy, dx);
      }
    } else {
      desiredAngle = -Math.PI * 0.5 + Math.sin(sharedElapsed * 1.4) * 0.08;
    }

    const angleDiff = Math.atan2(
      Math.sin(desiredAngle - hero3D.arrowAngle),
      Math.cos(desiredAngle - hero3D.arrowAngle)
    );
    const arrowAlpha = 1 - Math.exp(-dt / 0.13); // ~0.2s 丝滑转向延迟
    hero3D.arrowAngle += angleDiff * arrowAlpha;

    const hoverBoost = hero3D.isHoveringArrow ? 1.09 : 1.0;
    const baseArrowScale = hero3D.arrowAnchor.userData.baseScale || 0.76;
    hero3D.arrowAnchor.scale.setScalar(baseArrowScale * introArrowScale * hoverBoost);
    hero3D.arrowSpinGroup.rotation.set(
      hero3D.rotX * 0.45,
      hero3D.rotY * 0.45,
      hero3D.arrowAngle
    );

    hero3D.renderer.render(hero3D.scene, hero3D.camera);
    hero3D.rafId = requestAnimationFrame(renderHero3DFrame);
  }

  // 供主应用 app.js 同步状态（切换 Tab、展开/收起首屏、更新署名/天气/主题）
  window.HaoqiStageController = {
    sync(opts) {
      const {
        showHeroStage,
        useHaoqiSky,
        isDark,
        nickname,
        weather,
        entriesCount
      } = opts || {};

      window.__smLatestWeather = weather || "晴空";

      if (!skyEngine.gl && document.getElementById("louverSkyCanvas")) {
        initSkyShader();
      }
      setSkyActive(Boolean(useHaoqiSky), Boolean(isDark));

      const wrapper = document.getElementById("haoqiStageWrapper");
      if (!wrapper) return;

      wrapper.classList.toggle("hero-hidden", !showHeroStage);
      wrapper.setAttribute("data-hero-dark", isDark ? "1" : "0");

      const siteEl = document.getElementById("heroSiteBrand");
      if (siteEl) {
        siteEl.textContent = nickname ? `SOLO MOMENTS · ${nickname}` : "SOLO MOMENTS";
      }

      if (!hero3D.hasUserPointer) {
        const coordEl = document.getElementById("heroCoordReadout");
        if (coordEl && coordEl.textContent.includes("----")) {
          const cnt = String(entriesCount || 0).padStart(2, "0");
          coordEl.textContent = `X:0000  Y:0000 · ${cnt} NOTES`;
        }
      }

      updateClockWeatherHud();

      const wasDisplayed = hero3D.isStageDisplayed;
      hero3D.isStageDisplayed = Boolean(showHeroStage);

      if (showHeroStage) {
        if (!hero3D.initialized) {
          initHero3DStage();
        } else {
          if (!wasDisplayed) {
            layoutHero3DViewport();
            hero3D.introStartMs = performance.now();
            playHeadlineScramble();
          }
          ensureHeroLoop();
        }
      }
    },
    scrollToFeed: scrollToMomentsStream,
    replayIntro() {
      if (!hero3D.initialized) return;
      hero3D.introStartMs = performance.now();
      playHeadlineScramble();
      ensureHeroLoop();
    }
  };
})();
