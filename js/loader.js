// 3D-карусель техники: автопрокрутка моделей каждые 2.5 сек + плавная анимация прокрутки и ручной выбор
(() => {
  const MODELS = [
    { path: 'assets/kamaz-5410_base.glb', name: 'КАМАЗ-5410', rotY: Math.PI },
    { path: 'assets/jcb_435b_loader.glb', name: 'JCB 435B', rotY: Math.PI },
    { path: 'assets/519e5107737748d9941953ae407c7de4.glb', name: 'Погрузчик', rotY: Math.PI }
  ];
  const ACCENT = 0x5b3df5;
  const HOLD_MS = 2500;          // пауза между прокрутками — 2.5 секунды
  const TRANS_MS = 850;          // длительность анимации прокрутки

  const stage = document.getElementById('stage');
  const cv = document.getElementById('loader3d');
  const note = document.getElementById('model-note');
  const dots = [...document.querySelectorAll('.hud-dot')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fail = msg => {
    note.textContent = msg || '3D-модель недоступна на этом устройстве';
    note.hidden = false;
  };
  if (location.protocol === 'file:') return fail('Откройте сайт через локальный сервер (python3 -m http.server), чтобы увидеть 3D');
  if (!window.THREE || !THREE.GLTFLoader) return fail();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  } catch (e) {
    return fail();
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  const pivot = new THREE.Group();
  scene.add(pivot);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9aaa, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(5, 8, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(ACCENT, 1.15);
  rim.position.set(-6, 3, -5);
  scene.add(rim);

  try {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(
      new THREE.BoxGeometry(40, 20, 40),
      new THREE.MeshBasicMaterial({ color: 0xd4d6e0, side: THREE.BackSide })
    ));
    const panel = (w, h, x, y, z, k, hex) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: hex || 0xffffff, side: THREE.DoubleSide })
      );
      m.material.color.multiplyScalar(k);
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    panel(16, 6, 0, 9, 0, 5);
    panel(10, 8, -16, 4, 8, 3.5);
    panel(10, 8, 16, 4, -6, 2.5);
    panel(20, 3, 0, 2, -18, 2.2, ACCENT);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
  } catch (e) {}

  const dir = new THREE.Vector3(1, 0.38, 1.25).normalize();
  const half = new THREE.Vector3();
  let dist = 22;
  let t0 = null;
  let visible = true;
  let raf = 0;
  let ready = false;
  let mx = 0, my = 0, sx = 0, sy = 0;

  const slots = [];
  let active = 0;
  let nextIdx = 0;
  let phase = 'hold';
  let phaseT = 0;
  let lastSwitch = 0;

  function updateHud(idx) {
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  }

  function resetSlotPose(i) {
    if (!slots[i]) return;
    const g = slots[i].group;
    g.rotation.y = slots[i].baseRotY;
    g.scale.setScalar(1);
    g.position.set(0, 0, 0);
  }

  function switchTo(targetIdx) {
    if (!ready || !slots[targetIdx] || targetIdx === active) return;
    if (reduce) {
      setSlotVisible(active, false);
      resetSlotPose(active);
      active = targetIdx;
      setSlotVisible(active, true);
      resetSlotPose(active);
      phase = 'hold';
      lastSwitch = performance.now();
      updateHud(targetIdx);
      renderer.render(scene, camera);
      return;
    }
    if (phase !== 'hold') return;
    nextIdx = targetIdx;
    phase = 'out';
    phaseT = performance.now();
    updateHud(targetIdx);
  }

  dots.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.slide);
      switchTo(idx);
    });
  });

  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const v = camera.fov * Math.PI / 180;
    const hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
    dist = (half.length() || 6) * 1.04 / Math.sin(Math.min(v, hf) / 2);
    camera.updateProjectionMatrix();
  }

  new ResizeObserver(() => {
    fit();
    if (ready && !raf) renderer.render(scene, camera);
  }).observe(stage);

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function setSlotVisible(i, v) {
    if (!slots[i]) return;
    slots[i].group.visible = v;
    if (slots[i].shadow) slots[i].shadow.visible = v;
  }

  function frame(now) {
    if (!visible) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    if (t0 === null) {
      t0 = now;
      lastSwitch = now;
      cv.classList.add('on');
    }

    const k = reduce ? 1 : Math.max(0, Math.min((now - t0 - 120) / 1400, 1));
    const e = 1 - Math.pow(1 - k, 3);

    sx += (mx - sx) * 0.05;
    sy += (my - sy) * 0.05;

    const validCount = slots.filter(Boolean).length;

    if (!reduce && validCount > 1 && ready) {
      if (phase === 'hold') {
        if (now - lastSwitch >= HOLD_MS) {
          let candidate = (active + 1) % slots.length;
          while (!slots[candidate] && candidate !== active) {
            candidate = (candidate + 1) % slots.length;
          }
          if (candidate !== active) {
            phase = 'out';
            phaseT = now;
            nextIdx = candidate;
            updateHud(candidate);
          } else {
            lastSwitch = now;
          }
        }
      } else if (phase === 'out') {
        const outDur = TRANS_MS * 0.48;
        const t = Math.min(1, (now - phaseT) / outDur);
        const ee = easeInOutCubic(t);
        const g = slots[active].group;
        // Плавная прокрутка модели вправо с лёгким подъёмом, поворотом и уменьшением
        g.position.x = ee * 4.8;
        g.position.y = Math.sin(ee * Math.PI) * 0.45;
        g.rotation.y = slots[active].baseRotY + ee * 0.95;
        g.scale.setScalar(1 - ee * 0.28);

        if (t >= 1) {
          setSlotVisible(active, false);
          resetSlotPose(active);
          setSlotVisible(nextIdx, true);
          const ng = slots[nextIdx].group;
          ng.position.x = -4.8;
          ng.position.y = -0.35;
          ng.rotation.y = slots[nextIdx].baseRotY - 0.95;
          ng.scale.setScalar(0.72);
          phase = 'in';
          phaseT = now;
          active = nextIdx;
        }
      } else if (phase === 'in') {
        const inDur = TRANS_MS * 0.52;
        const t = Math.min(1, (now - phaseT) / inDur);
        const ee = easeInOutCubic(t);
        const g = slots[active].group;
        // Плавный въезд следующей модели слева в центр
        g.position.x = -4.8 + ee * 4.8;
        g.position.y = -0.35 + ee * 0.35;
        g.rotation.y = slots[active].baseRotY - 0.95 + ee * 0.95;
        g.scale.setScalar(0.72 + ee * 0.28);

        if (t >= 1) {
          resetSlotPose(active);
          phase = 'hold';
          lastSwitch = now;
        }
      }
    }

    const sway = reduce ? 0 : Math.sin(now / 2400) * 0.16;
    pivot.rotation.y = -(1 - e) * 0.9 + sway + sx * 0.32;
    pivot.scale.setScalar(0.88 + 0.12 * e);

    camera.position.copy(dir).multiplyScalar(dist);
    camera.position.y -= sy * 0.45;
    camera.lookAt(0, -0.1, 0);
    renderer.render(scene, camera);
  }

  const start = () => {
    if (ready && !raf) {
      visible = true;
      lastSwitch = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible) start();
  }).observe(stage);

  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { mx = my = 0; });

  function makeShadow(sizeX, sizeZ, y) {
    const cn = document.createElement('canvas');
    cn.width = cn.height = 128;
    const g = cn.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(18,18,22,0.34)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(cn),
        transparent: true,
        depthWrite: false
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(sizeX * 1.65, sizeZ * 1.2, 1);
    shadow.position.y = y;
    return shadow;
  }

  function prepareModel(gltf, rotY) {
    const model = gltf.scene;
    model.traverse(o => {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
        if (!m || m.userData.tuned) return;
        m.userData.tuned = true;
        m.roughness = Math.min(m.roughness ?? 1, 0.65);
        m.envMapIntensity = 1.05;
      });
    });

    model.rotation.y = rotY;
    model.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(model);
    const raw = box.getSize(new THREE.Vector3());
    const longest = Math.max(raw.x, raw.y, raw.z);
    if (!isFinite(longest) || longest <= 0) return null;

    model.scale.setScalar(10 / longest);
    model.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(model);
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    model.position.sub(c);

    const group = new THREE.Group();
    group.add(model);
    const shadow = makeShadow(s.x, s.z, -s.y / 2 + 0.03);
    group.add(shadow);

    return { group, shadow, size: s, baseRotY: 0 };
  }

  const loader = new THREE.GLTFLoader();
  let loaded = 0;
  const total = MODELS.length;

  function done() {
    loaded++;
    if (loaded < total) {
      note.textContent = `Загружаем 3D-технику… ${loaded}/${total}`;
      return;
    }
    const first = slots.findIndex(Boolean);
    if (first === -1) return fail('Не удалось загрузить 3D-модели');
    active = first;
    setSlotVisible(first, true);
    updateHud(first);
    phase = 'hold';
    note.hidden = true;
    ready = true;
    fit();
    start();
  }

  MODELS.forEach((cfg, i) => {
    loader.load(cfg.path, gltf => {
      const prepared = prepareModel(gltf, cfg.rotY);
      if (prepared) {
        prepared.group.visible = false;
        prepared.shadow.visible = false;
        pivot.add(prepared.group);
        slots[i] = prepared;
        const hs = prepared.size.clone().multiplyScalar(0.5);
        if (hs.length() > half.length()) half.copy(hs);
      }
      done();
    }, undefined, done);
  });
})();
