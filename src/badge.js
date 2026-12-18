import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createCardNormalMap() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    const streak = Math.sin(y * 0.7) * 6;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const noise = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const grain = (noise - 0.5) * 14;
      data[idx] = Math.max(0, Math.min(255, 128 + grain));
      data[idx + 1] = Math.max(0, Math.min(255, 128 + streak + grain * 0.5));
      data[idx + 2] = 255;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

function createGlossStreakTexture() {
  const w = 512;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.52);

  const bands = [
    { x: -170, width: 110, alpha: 0.34 },
    { x: -20, width: 34, alpha: 0.45 },
    { x: 110, width: 160, alpha: 0.16 }
  ];

  for (const band of bands) {
    const grad = ctx.createLinearGradient(band.x - band.width, 0, band.x + band.width, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, `rgba(240,255,250,${band.alpha})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(band.x - band.width, -h, band.width * 2, h * 2);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStrapTextures() {
  const w = 192;
  const h = 768;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.038)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let x = 14; x < w - 14; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(244,244,244,0.68)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(11, h);
  ctx.moveTo(w - 11, 0);
  ctx.lineTo(w - 11, h);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.translate(w * 0.62, 24);
  ctx.rotate(Math.PI / 2);
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(241, 247, 245, 0.88)';
  for (let i = 0; i < 4; i++) {
    ctx.fillText('THANH DUY  ///  ', i * 330, 0);
  }
  ctx.restore();

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.ClampToEdgeWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(1, 2);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = w;
  normCanvas.height = h;
  const nctx = normCanvas.getContext('2d');
  const img = nctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const nx = Math.sin(x * 1.15 + (y % 4) * 0.8) * 32;
      const ny = Math.cos(y * 1.15) * 28;
      d[idx] = Math.max(0, Math.min(255, 128 + nx));
      d[idx + 1] = Math.max(0, Math.min(255, 128 + ny));
      d[idx + 2] = 245;
      d[idx + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);
  const normalTex = new THREE.CanvasTexture(normCanvas);
  normalTex.wrapS = THREE.ClampToEdgeWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.repeat.set(1, 2);

  return { colorTex, normalTex };
}

function applyFoilShader(material, foilStrength = 0.85) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFoilStrength = { value: foilStrength };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uFoilStrength;`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 foilN = normalize(vNormal);
        vec3 foilV = normalize(vViewPosition);
        float foilFres = pow(1.0 - clamp(abs(dot(foilN, foilV)), 0.0, 1.0), 2.1);
        float foilBand = sin((foilV.x * 4.5 + foilN.y * 5.0 + foilN.x * 3.2) * 3.14159) * 0.5 + 0.5;
        vec3 foilMint = vec3(0.0, 0.90, 0.76);
        vec3 foilLilac = vec3(0.68, 0.60, 1.0);
        vec3 foilCol = mix(foilMint, foilLilac, foilBand);
        gl_FragColor.rgb += foilCol * (foilFres * 0.24 + foilBand * foilFres * 0.16) * uFoilStrength;
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `td-foil-${foilStrength}`;
}

export function createWorkspace(container) {
  const hero = document.querySelector('.hero');
  hero.append(container);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 641 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  camera.position.set(0, 0.35, 8.6);
  camera.lookAt(0, 0.35, 0);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
  keyLight.position.set(-2.5, 4, 6);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd8fff5, 0.4);
  fillLight.position.set(3, -1, 4);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0x00e5c3, 4.5, 12);
  rimLight.position.set(2.8, 0.2, 2.6);
  scene.add(rimLight);

  const card = new THREE.Group();
  card.position.set(0, -0.32, 0);
  scene.add(card);

  const width = 2.45;
  const height = 3.48;
  const radius = 0.17;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2 + radius, -height / 2);
  shape.lineTo(width / 2 - radius, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
  shape.lineTo(width / 2, height / 2 - radius);
  shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
  shape.lineTo(-width / 2 + radius, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
  shape.lineTo(-width / 2, -height / 2 + radius);
  shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.018
  });
  bodyGeo.center();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x171a1b,
    metalness: 0.45,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  card.add(body);

  const silverMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8e2df,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1
  });

  const slotCollar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.11, 0.11), silverMat);
  slotCollar.position.set(0, height / 2 - 0.09, 0);
  card.add(slotCollar);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.026, 14, 32), silverMat);
  ring.position.set(0, height / 2 + 0.14, 0);
  card.add(ring);

  const clipBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.18, 18), silverMat);
  clipBase.position.set(0, height / 2 + 0.29, 0);
  card.add(clipBase);

  const clipGate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.09), silverMat);
  clipGate.position.set(0, height / 2 + 0.41, 0);
  card.add(clipGate);

  const artworkScale = Math.min(2.5, renderer.capabilities.maxTextureSize / 1024);
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 720 * artworkScale;
  frontCanvas.height = 1024 * artworkScale;
  const fctx = frontCanvas.getContext('2d');

  const backCanvas = document.createElement('canvas');
  backCanvas.width = 720 * artworkScale;
  backCanvas.height = 1024 * artworkScale;
  const bctx = backCanvas.getContext('2d');

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.minFilter = THREE.LinearMipmapLinearFilter;
  frontTex.magFilter = THREE.LinearFilter;
  frontTex.generateMipmaps = true;
  frontTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  let avatarImage = null;

  function paintFront() {
    fctx.setTransform(artworkScale, 0, 0, artworkScale, 0, 0);
    fctx.imageSmoothingEnabled = true;
    fctx.imageSmoothingQuality = 'high';
    fctx.clearRect(0, 0, 720, 1024);
    fctx.save();
    fctx.beginPath();
    fctx.roundRect(0, 0, 720, 1024, 38);
    fctx.clip();

    fctx.fillStyle = '#0d1412';
    fctx.fillRect(0, 0, 720, 1024);

    const glow = fctx.createRadialGradient(540, 260, 20, 420, 380, 660);
    glow.addColorStop(0, 'rgba(0, 229, 195, 0.22)');
    glow.addColorStop(0.55, 'rgba(17, 42, 34, 0.35)');
    glow.addColorStop(1, '#0a0d0c');
    fctx.fillStyle = glow;
    fctx.fillRect(0, 0, 720, 1024);

    fctx.strokeStyle = 'rgba(0, 229, 195, 0.065)';
    fctx.lineWidth = 1;
    for (let x = 0; x < 720; x += 36) {
      fctx.beginPath();
      fctx.moveTo(x, 0);
      fctx.lineTo(x, 1024);
      fctx.stroke();
    }
    for (let y = 0; y < 1024; y += 36) {
      fctx.beginPath();
      fctx.moveTo(0, y);
      fctx.lineTo(720, y);
      fctx.stroke();
    }

    fctx.strokeStyle = 'rgba(0, 229, 195, 0.48)';
    fctx.lineWidth = 2;
    fctx.beginPath();
    fctx.roundRect(24, 24, 672, 976, 26);
    fctx.stroke();

    fctx.fillStyle = '#050807';
    fctx.beginPath();
    fctx.roundRect(265, 36, 190, 22, 11);
    fctx.fill();

    fctx.fillStyle = '#00e5c3';
    fctx.font = '600 18px "JetBrains Mono", monospace';
    fctx.fillText('PERSONAL PASS // 01', 54, 102);
    fctx.textAlign = 'right';
    fctx.fillText('UTH · IT', 666, 102);
    fctx.textAlign = 'left';

    fctx.font = '800 84px "Be Vietnam Pro", sans-serif';
    fctx.fillStyle = '#f1f7f5';
    fctx.fillText('THANH', 50, 196);
    fctx.fillStyle = '#00e5c3';
    fctx.fillText('DUY.', 50, 276);

    fctx.save();
    fctx.beginPath();
    fctx.roundRect(52, 316, 616, 488, 22);
    fctx.clip();
    if (avatarImage) {
      const ratio = Math.max(616 / avatarImage.width, 488 / avatarImage.height);
      const w = avatarImage.width * ratio;
      const h = avatarImage.height * ratio;
      fctx.filter = 'contrast(1.03) saturate(1.02)';
      fctx.drawImage(avatarImage, 52 + (616 - w) / 2, 316 + (488 - h) * 0.25, w, h);
      fctx.filter = 'none';
    } else {
      fctx.fillStyle = '#132820';
      fctx.fillRect(52, 316, 616, 488);
      fctx.fillStyle = '#00e5c3';
      fctx.font = '800 220px "Be Vietnam Pro", sans-serif';
      fctx.fillText('TD', 175, 640);
    }
    const fade = fctx.createLinearGradient(0, 650, 0, 810);
    fade.addColorStop(0, 'rgba(13,20,18,0)');
    fade.addColorStop(1, 'rgba(13,20,18,0.92)');
    fctx.fillStyle = fade;
    fctx.fillRect(52, 650, 616, 160);
    fctx.restore();

    fctx.strokeStyle = 'rgba(241,247,245,0.18)';
    fctx.lineWidth = 1.5;
    fctx.beginPath();
    fctx.roundRect(52, 316, 616, 488, 22);
    fctx.stroke();

    fctx.fillStyle = '#f1f7f5';
    fctx.font = '700 24px "Be Vietnam Pro", sans-serif';
    fctx.fillText('BUILD / LEARN / REPEAT', 54, 854);

    fctx.fillStyle = '#899792';
    fctx.font = '500 17px "JetBrains Mono", monospace';
    fctx.fillText('WEB · DESKTOP · SECURITY · CLOUD', 54, 890);

    fctx.strokeStyle = 'rgba(0, 229, 195, 0.28)';
    fctx.beginPath();
    fctx.moveTo(54, 918);
    fctx.lineTo(666, 918);
    fctx.stroke();

    fctx.fillStyle = '#63f6dc';
    fctx.font = '500 17px "JetBrains Mono", monospace';
    fctx.fillText('NGUYEN THANH DUY', 54, 960);
    fctx.textAlign = 'right';
    fctx.fillStyle = '#899792';
    fctx.fillText('CLICK TO FLIP ↻', 666, 960);
    fctx.textAlign = 'left';

    fctx.restore();
    frontTex.needsUpdate = true;
    wake();
  }

  function paintBack() {
    bctx.setTransform(artworkScale, 0, 0, artworkScale, 0, 0);
    bctx.clearRect(0, 0, 720, 1024);
    bctx.save();
    bctx.beginPath();
    bctx.roundRect(0, 0, 720, 1024, 38);
    bctx.clip();

    bctx.fillStyle = '#0a0e0d';
    bctx.fillRect(0, 0, 720, 1024);

    const glow = bctx.createRadialGradient(180, 760, 20, 280, 620, 620);
    glow.addColorStop(0, 'rgba(169, 152, 255, 0.2)');
    glow.addColorStop(0.5, 'rgba(0, 229, 195, 0.12)');
    glow.addColorStop(1, '#0a0d0c');
    bctx.fillStyle = glow;
    bctx.fillRect(0, 0, 720, 1024);

    bctx.strokeStyle = 'rgba(221, 255, 246, 0.16)';
    bctx.lineWidth = 2;
    bctx.beginPath();
    bctx.roundRect(24, 24, 672, 976, 26);
    bctx.stroke();

    bctx.fillStyle = '#040605';
    bctx.beginPath();
    bctx.roundRect(265, 36, 190, 22, 11);
    bctx.fill();

    bctx.fillStyle = '#a998ff';
    bctx.font = '600 18px "JetBrains Mono", monospace';
    bctx.fillText('IDENTITY // VERIFIED', 54, 104);
    bctx.textAlign = 'right';
    bctx.fillStyle = '#00e5c3';
    bctx.fillText('ID: UTH-2006-TD', 666, 104);
    bctx.textAlign = 'left';

    bctx.fillStyle = '#121b18';
    bctx.fillRect(24, 146, 672, 76);
    bctx.fillStyle = 'rgba(0, 229, 195, 0.55)';
    bctx.fillRect(24, 146, 672, 2);
    bctx.fillRect(24, 220, 672, 2);
    bctx.fillStyle = '#899792';
    bctx.font = '500 15px "JetBrains Mono", monospace';
    bctx.fillText('ACCESS :: WEB / DESKTOP / SECURITY / CLOUD', 54, 190);

    bctx.fillStyle = '#f1f7f5';
    bctx.font = '700 44px "Be Vietnam Pro", sans-serif';
    bctx.fillText('NGUYỄN THANH DUY', 54, 304);

    bctx.fillStyle = '#b7c4c0';
    bctx.font = '400 22px "Be Vietnam Pro", sans-serif';
    bctx.fillText('Sinh viên Công nghệ thông tin · UTH TP.HCM', 54, 348);

    const qx = 54;
    const qy = 408;
    const cell = 14;
    bctx.fillStyle = '#101916';
    bctx.beginPath();
    bctx.roundRect(qx, qy, 240, 240, 18);
    bctx.fill();
    bctx.strokeStyle = 'rgba(0, 229, 195, 0.35)';
    bctx.stroke();

    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 13; c++) {
        const corner = (r < 4 && c < 4) || (r < 4 && c > 8) || (r > 8 && c < 4);
        const hash = (r * 31 + c * 17 + r * c) % 5 < 2;
        if (corner || hash) {
          bctx.fillStyle = corner ? '#00e5c3' : '#f1f7f5';
          bctx.fillRect(qx + 29 + c * cell, qy + 29 + r * cell, cell - 3, cell - 3);
        }
      }
    }

    const specs = [
      ['GITHUB', 'ThanhDuy-2006'],
      ['LOCATION', 'Ho Chi Minh City'],
      ['FOCUS', 'Fullstack & Systems'],
      ['STATUS', 'Building Projects']
    ];
    specs.forEach(([label, val], idx) => {
      const y = qy + 34 + idx * 54;
      bctx.fillStyle = '#899792';
      bctx.font = '500 14px "JetBrains Mono", monospace';
      bctx.fillText(label, 330, y);
      bctx.fillStyle = idx === 3 ? '#00e5c3' : '#f1f7f5';
      bctx.font = '600 20px "JetBrains Mono", monospace';
      bctx.fillText(val, 330, y + 25);
    });

    bctx.fillStyle = '#f1f7f5';
    for (let x = 54, i = 0; x < 664; i++) {
      const bw = [3, 7, 2, 5, 9, 4, 2, 6][i % 8];
      const gap = [4, 3, 6, 3, 5, 4][i % 6];
      if (x + bw <= 664) {
        bctx.fillRect(x, 740, bw, 84);
      }
      x += bw + gap;
    }

    bctx.fillStyle = '#899792';
    bctx.font = '500 16px "JetBrains Mono", monospace';
    bctx.fillText('github.com/ThanhDuy-2006', 54, 868);

    bctx.strokeStyle = 'rgba(221, 255, 246, 0.14)';
    bctx.beginPath();
    bctx.moveTo(54, 918);
    bctx.lineTo(666, 918);
    bctx.stroke();

    bctx.fillStyle = '#a998ff';
    bctx.font = '500 17px "JetBrains Mono", monospace';
    bctx.fillText('BUILD SOMETHING. LEARN SOMETHING.', 54, 960);

    bctx.restore();
    backTex.needsUpdate = true;
  }

  const cardNormalMap = createCardNormalMap();
  const glossTex = createGlossStreakTexture();

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    normalMap: cardNormalMap,
    normalScale: new THREE.Vector2(0.05, 0.05),
    roughness: 0.4,
    metalness: 0.14,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    transparent: true
  });
  applyFoilShader(frontMat, 0.35);

  const backMat = new THREE.MeshPhysicalMaterial({
    map: backTex,
    normalMap: cardNormalMap,
    normalScale: new THREE.Vector2(0.05, 0.05),
    roughness: 0.4,
    metalness: 0.14,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    transparent: true
  });
  applyFoilShader(backMat, 0.3);

  const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), frontMat);
  frontMesh.position.z = 0.045;
  card.add(frontMesh);

  const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), backMat);
  backMesh.position.z = -0.045;
  backMesh.rotation.y = Math.PI;
  card.add(backMesh);

  const glossMat = new THREE.MeshPhysicalMaterial({
    map: glossTex,
    transparent: true,
    opacity: 0.1,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    depthWrite: false
  });
  const frontGloss = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glossMat);
  frontGloss.position.z = 0.048;
  card.add(frontGloss);

  const backGloss = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glossMat);
  backGloss.position.z = -0.048;
  backGloss.rotation.y = Math.PI;
  card.add(backGloss);

  const { colorTex: strapTex, normalTex: strapNormal } = createStrapTextures();
  const strapMat = new THREE.MeshPhysicalMaterial({
    map: strapTex,
    normalMap: strapNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.68,
    metalness: 0.02,
    sheen: 1.0,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(0x525257),
    side: THREE.DoubleSide
  });

  const segments = 32;
  const positions = new Float32Array((segments + 1) * 6);
  const uvs = new Float32Array((segments + 1) * 4);
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    uvs.set([0, 1 - i / segments, 1, 1 - i / segments], i * 4);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const strapGeometry = new THREE.BufferGeometry();
  strapGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  strapGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  strapGeometry.setIndex(indices);

  const strap = new THREE.Mesh(strapGeometry, strapMat);
  strap.frustumCulled = false;
  scene.add(strap);

  const anchor = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 12, 24), silverMat);
  scene.add(anchor);

  const ropeCount = 6;
  const ropePos = Array.from({ length: ropeCount }, () => new THREE.Vector3());
  const ropePrev = Array.from({ length: ropeCount }, () => new THREE.Vector3());
  let segRestLen = 0.25;

  let frame = 0;
  let inViewport = true;
  let isPageVisible = !document.hidden;
  let contextLost = false;
  let disposed = false;
  let visible = inViewport && isPageVisible && !contextLost && !disposed;
  let reduced = false;
  let dragging = false;
  let forceRender = true;
  let lastTime = 0;
  let lastRenderTime = 0;
  let scrollProgress = 0;

  let baseX = 0;
  let restCardY = -0.32;
  let anchorY = 2.1;
  let viewWidth = 0;
  let viewHeight = 0;

  let cardX = 0;
  let cardY = -0.32;
  let targetDragX = 0;
  let targetDragY = 0;
  let swingAngle = 0.08;
  let swingVel = 0;
  let flipAngle = 0;
  let flipTarget = 0;
  let flipVel = 0;
  let tiltX = 0;

  let downTime = 0;
  let downClientX = 0;
  let downClientY = 0;
  let downOnCard = false;

  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const grabOffset = new THREE.Vector3();
  const cardClipLocal = new THREE.Vector3(0, height / 2 + 0.45, 0);

  function resetRope() {
    const startY = anchorY;
    const endY = restCardY + height / 2 + 0.45;
    segRestLen = Math.max(0.14, (startY - endY) / (ropeCount - 1));
    for (let i = 0; i < ropeCount; i++) {
      const t = i / (ropeCount - 1);
      const px = baseX;
      const py = THREE.MathUtils.lerp(startY, endY, t);
      ropePos[i].set(px, py, -0.06 * (1 - t));
      ropePrev[i].copy(ropePos[i]);
    }
    cardX = baseX;
    cardY = restCardY;
  }

  function setPointer(event) {
    const r = container.getBoundingClientRect();
    pointer.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }

  function loadAvatar(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      avatarImage = img;
      paintFront();
    };
    img.onerror = () => {};
    img.src = url;
  }

  function stepVerlet(dt, timeSec) {
    const anchorPos = new THREE.Vector3(baseX, anchorY, -0.06);
    const gravity = 0.52 * 9.8;
    const damping = 1.35;
    const subSteps = 2;
    const subDt = dt / subSteps;
    const breeze = innerWidth < 821 ? 0 : Math.sin(timeSec * 0.75) * 0.14 + Math.cos(timeSec * 0.48) * 0.09;
    const velKeep = Math.max(0.85, 1 - damping * subDt * 6);

    for (let s = 0; s < subSteps; s++) {
      ropePos[0].copy(anchorPos);
      ropePrev[0].copy(anchorPos);

      for (let i = 1; i < ropeCount; i++) {
        const vx = (ropePos[i].x - ropePrev[i].x) * velKeep;
        const vy = (ropePos[i].y - ropePrev[i].y) * velKeep;
        const vz = (ropePos[i].z - ropePrev[i].z) * velKeep;

        ropePrev[i].copy(ropePos[i]);
        ropePos[i].x += vx + breeze * 0.0012 * (i / ropeCount);
        ropePos[i].y += vy - gravity * subDt * subDt;
        ropePos[i].z += vz + Math.cos(timeSec * 0.65) * 0.0003;
      }

      if (dragging) {
        const clipTargetX = baseX + targetDragX;
        const clipTargetY = restCardY + targetDragY + height / 2 + 0.45;
        ropePos[ropeCount - 1].set(clipTargetX, clipTargetY, 0.08);
      }

      for (let iter = 0; iter < 5; iter++) {
        ropePos[0].copy(anchorPos);
        if (dragging) {
          ropePos[ropeCount - 1].set(baseX + targetDragX, restCardY + targetDragY + height / 2 + 0.45, 0.08);
        }
        for (let i = 0; i < ropeCount - 1; i++) {
          const a = ropePos[i];
          const b = ropePos[i + 1];
          const delta = b.clone().sub(a);
          const dist = delta.length() || 0.0001;
          const diff = (dist - segRestLen) / dist;
          if (i === 0) {
            b.addScaledVector(delta, -diff);
          } else if (dragging && i + 1 === ropeCount - 1) {
            a.addScaledVector(delta, diff);
          } else {
            a.addScaledVector(delta, diff * 0.5);
            b.addScaledVector(delta, -diff * 0.5);
          }
        }
      }
    }
  }

  function updateStrapGeometry(cardWorldPos) {
    const curvePoints = ropePos.map((p) => p.clone());
    curvePoints[ropeCount - 1].copy(cardWorldPos);
    const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'centripetal');

    const topRight = new THREE.Vector3(1, 0, 0);
    const cardRight = new THREE.Vector3(1, 0, 0).applyQuaternion(card.quaternion).normalize();
    const strapHalfWidth = 0.135;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const blendedRight = topRight.clone().lerp(cardRight, Math.pow(t, 1.35)).normalize();

      const side = blendedRight
        .sub(tangent.clone().multiplyScalar(blendedRight.dot(tangent)))
        .normalize()
        .multiplyScalar(strapHalfWidth);

      positions.set(
        [p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z],
        i * 6
      );
    }
    strapGeometry.attributes.position.needsUpdate = true;
    strapGeometry.computeVertexNormals();
  }

  function stopLoop() {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function syncVisibility() {
    visible = inViewport && isPageVisible && !contextLost && !disposed;
    if (!visible) {
      stopLoop();
      return;
    }
    lastTime = 0;
    forceRender = true;
    wake();
  }

  function draw(time) {
    frame = 0;
    if (!visible) return;
    const activeMotion =
      dragging ||
      Math.abs(flipTarget - flipAngle) > 0.002 ||
      Math.abs(swingVel) > 0.02 ||
      Math.abs(cardX - baseX) > 0.015;

    const compact = innerWidth < 821;
    if (!forceRender && !reduced && !activeMotion && time - lastRenderTime < (compact ? 66 : 33)) {
      wake();
      return;
    }
    forceRender = false;
    lastRenderTime = time;

    const dt = Math.min((time - lastTime) / 1000, 0.035) || 0.016;
    lastTime = time;
    const timeSec = time * 0.001;

    if (reduced) {
      swingAngle = 0;
      swingVel = 0;
      flipAngle = flipTarget;
      flipVel = 0;
      tiltX = 0;
      cardX = baseX;
      cardY = restCardY;
      resetRope();
    } else {
      stepVerlet(dt, timeSec);
      const bottomNode = ropePos[ropeCount - 1];
      const desiredCardX = dragging ? baseX + targetDragX : bottomNode.x;
      const desiredCardY = dragging ? restCardY + targetDragY : bottomNode.y - (height / 2 + 0.45);

      cardX = THREE.MathUtils.damp(cardX, desiredCardX, dragging ? 12 : 5.5, dt);
      cardY = THREE.MathUtils.damp(cardY, desiredCardY, dragging ? 12 : 5.5, dt);

      const ropeVelX = bottomNode.x - ropePrev[ropeCount - 1].x;
      const swingDrive =
        -swingAngle * 7.5 - swingVel * 4.8 + ropeVelX * 5.5 + (compact ? 0 : Math.sin(timeSec * 0.75) * 0.06);
      swingVel += swingDrive * dt;
      swingAngle = THREE.MathUtils.clamp(swingAngle + swingVel * dt, -0.28, 0.28);

      const flipForce = (flipTarget - flipAngle) * 14 - flipVel * 6.8;
      flipVel += flipForce * dt;
      flipAngle += flipVel * dt;

      const targetTiltX = dragging
        ? THREE.MathUtils.clamp(targetDragY * 0.07, -0.14, 0.14)
        : compact
          ? 0
          : Math.sin(timeSec * 0.65) * 0.018;
      tiltX = THREE.MathUtils.damp(tiltX, targetTiltX, 4.5, dt);
    }

    card.position.set(cardX, cardY, dragging ? 0.08 : 0);
    card.rotation.set(
      reduced ? 0 : tiltX,
      (reduced ? 0 : -0.14 + scrollProgress * 0.35 + (cardX - baseX) * 0.03) + flipAngle,
      reduced ? 0 : THREE.MathUtils.clamp(swingAngle - (cardX - baseX) * 0.035, -0.28, 0.28)
    );
    card.updateMatrixWorld();

    const clipWorld = cardClipLocal.clone().applyMatrix4(card.matrixWorld);
    anchor.position.set(baseX, anchorY, -0.06);
    updateStrapGeometry(clipWorld);

    renderer.render(scene, camera);

    const ropeMoving = ropePos.some((position, i) => position.distanceToSquared(ropePrev[i]) > 1e-7);
    if (!reduced && (!compact || activeMotion || ropeMoving)) {
      wake();
    } else if (Math.abs(flipTarget - flipAngle) > 0.002) {
      wake();
    }
  }

  function wake() {
    if (!frame && visible) {
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    if (disposed) return;
    const { width: w, height: h } = container.getBoundingClientRect();
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 821 ? 1.25 : 2));
    camera.aspect = w / h;
    camera.fov = w < 641 ? 42 : 36;
    camera.updateProjectionMatrix();

    viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    viewWidth = viewHeight * camera.aspect;
    baseX = w < 821 ? 0 : viewWidth * 0.25;
    restCardY = w < 821 ? -0.36 : -0.32;
    anchorY = 0.35 + viewHeight / 2 - 0.52;
    camera.clearViewOffset();

    targetDragX = 0;
    targetDragY = 0;
    resetRope();
    renderer.setSize(w, h);
    forceRender = true;
    wake();
  }

  const onPointerDown = (event) => {
    if (disposed || event.button !== 0 || event.target.closest('a,button')) return;
    setPointer(event);
    const hit = raycaster.intersectObject(card, true).length > 0;
    if (!hit) return;

    downTime = performance.now();
    downClientX = event.clientX;
    downClientY = event.clientY;
    downOnCard = true;

    if (reduced) return;

    raycaster.ray.intersectPlane(dragPlane, hitPoint);
    grabOffset.copy(hitPoint).sub(card.position);
    dragging = true;
    hero.setPointerCapture(event.pointerId);
    container.classList.add('is-dragging');
    event.preventDefault();
    forceRender = true;
    wake();
  };

  const onPointerMove = (event) => {
    if (disposed) return;
    setPointer(event);
    if (!dragging) {
      hero.classList.toggle(
        'over-badge',
        !event.target.closest('a,button') && raycaster.intersectObject(card, true).length > 0
      );
      return;
    }
    if (!raycaster.ray.intersectPlane(dragPlane, hitPoint)) return;

    const desiredX = hitPoint.x - grabOffset.x;
    const margin = Math.min(1.5, viewWidth * 0.34);
    targetDragX = THREE.MathUtils.clamp(desiredX, -viewWidth / 2 + margin, viewWidth / 2 - margin) - baseX;
    targetDragY = THREE.MathUtils.clamp(hitPoint.y - grabOffset.y - restCardY, -0.75, 0.35);
    swingVel += (event.movementX || 0) * 0.00045;
    forceRender = true;
    wake();
  };

  function release(event) {
    const travel = event ? Math.hypot(event.clientX - downClientX, event.clientY - downClientY) : 999;
    const elapsed = performance.now() - downTime;

    if (downOnCard && elapsed < 450 && travel < 6) {
      flipTarget += Math.PI;
      forceRender = true;
      wake();
    }
    downOnCard = false;

    if (!dragging) return;
    dragging = false;
    swingVel -= targetDragX * 0.28;
    for (let i = 1; i < ropeCount; i++) {
      ropePrev[i].lerp(ropePos[i], 0.55);
    }
    targetDragX = 0;
    targetDragY = 0;
    container.classList.remove('is-dragging');
    forceRender = true;
    wake();
  }

  const onWindowBlur = () => release(null);

  const observer = new IntersectionObserver(
    ([entry]) => {
      inViewport = entry.isIntersecting;
      syncVisibility();
    },
    { rootMargin: '100px' }
  );
  observer.observe(container);

  const onVisibilityChange = () => {
    isPageVisible = !document.hidden;
    syncVisibility();
  };

  const onScroll = () => {
    scrollProgress = THREE.MathUtils.clamp(scrollY / innerHeight, 0, 1);
    forceRender = true;
    wake();
  };

  const onAvatarChange = (event) => loadAvatar(event.detail);

  const onContextLost = (event) => {
    event.preventDefault();
    contextLost = true;
    document.documentElement.classList.add('no-webgl');
    syncVisibility();
  };

  const onContextRestored = () => {
    contextLost = false;
    document.documentElement.classList.remove('no-webgl');
    syncVisibility();
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    stopLoop();
    observer.disconnect();
    hero.removeEventListener('pointerdown', onPointerDown, true);
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerup', release);
    hero.removeEventListener('pointercancel', release);
    removeEventListener('blur', onWindowBlur);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    removeEventListener('resize', resize);
    removeEventListener('scroll', onScroll);
    document.removeEventListener('avatar-change', onAvatarChange);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    removeEventListener('pagehide', dispose);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          for (const key of Object.keys(m)) {
            const val = m[key];
            if (val && typeof val.dispose === 'function') {
              val.dispose();
            }
          }
          m.dispose();
        }
      }
    });
    envTarget.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  hero.addEventListener('pointerdown', onPointerDown, true);
  hero.addEventListener('pointermove', onPointerMove);
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);
  addEventListener('blur', onWindowBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);
  addEventListener('resize', resize);
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('avatar-change', onAvatarChange);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  addEventListener('pagehide', dispose);

  paintFront();
  paintBack();
  resize();
  loadAvatar(`${import.meta.env.BASE_URL}avatar.jpg`);

  return {
    setReduced(value) {
      reduced = value;
      if (value) release(null);
      forceRender = true;
      wake();
    },
    dispose
  };
}
