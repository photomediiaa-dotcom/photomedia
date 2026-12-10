"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RotateCw, Upload } from "lucide-react";
import { useLang } from "./LanguageProvider";

export type ModelPresetId =
  | "cinema-camera"
  | "graduation-cap"
  | "wedding-rings"
  | "commercial-clapper"
  | "aerial-drone"
  | "cloud-vault";

interface InteractiveModel3DProps {
  preset: ModelPresetId;
  title: string;
  subtitle?: string;
  glbPath?: string;
  scrollAngle?: number;
  className?: string;
}

function buildProceduralModel(preset: ModelPresetId): THREE.Group {
  const group = new THREE.Group();

  const matteBlack = new THREE.MeshStandardMaterial({
    color: 0x16161a,
    metalness: 0.65,
    roughness: 0.35,
  });
  const carbonDark = new THREE.MeshStandardMaterial({
    color: 0x222228,
    metalness: 0.5,
    roughness: 0.45,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: 0xe87a24,
    metalness: 0.92,
    roughness: 0.22,
  });
  const platinum = new THREE.MeshStandardMaterial({
    color: 0xd8dce3,
    metalness: 0.95,
    roughness: 0.14,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x1b2438,
    metalness: 0.15,
    roughness: 0.06,
    transmission: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
  });
  const tallyRed = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  if (preset === "cinema-camera") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.05), matteBlack);
    group.add(body);

    const topHandle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.22), carbonDark);
    topHandle.position.set(-0.05, 0.72, 0);
    group.add(topHandle);
    const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 16), copper);
    postF.position.set(0.32, 0.58, 0);
    const postB = postF.clone();
    postB.position.set(-0.42, 0.58, 0);
    group.add(postF, postB);

    // Cinema Prime Lens
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.95, 48), matteBlack);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(1.08, -0.02, 0);
    group.add(barrel);

    const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.045, 20, 48), copper);
    focusRing.rotation.y = Math.PI / 2;
    focusRing.position.set(1.16, -0.02, 0);
    group.add(focusRing);

    const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.03, 18, 48), copper);
    frontRing.rotation.y = Math.PI / 2;
    frontRing.position.set(1.53, -0.02, 0);
    group.add(frontRing);

    const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), glass);
    lensGlass.scale.set(0.3, 1, 1);
    lensGlass.position.set(1.5, -0.02, 0);
    group.add(lensGlass);

    // Tally light
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), tallyRed);
    tally.position.set(0.66, 0.36, 0.42);
    group.add(tally);

    // Side screen
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.05), glass);
    screen.position.set(-0.15, 0.02, 0.54);
    group.add(screen);
  } else if (preset === "graduation-cap") {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 1.75), matteBlack);
    board.position.set(0, 0.36, 0);
    board.rotation.y = Math.PI / 4;
    group.add(board);

    const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.72, 0.52, 48), carbonDark);
    skull.position.set(0, 0.08, 0);
    group.add(skull);

    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 24), copper);
    button.position.set(0, 0.41, 0);
    group.add(button);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 16), copper);
    cord.rotation.z = -Math.PI / 2.2;
    cord.position.set(0.45, 0.38, 0.25);
    group.add(cord);

    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 24), copper);
    tassel.position.set(0.88, 0.08, 0.48);
    group.add(tassel);

    // Rolled diploma beneath
    const diploma = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45, 32), platinum);
    diploma.rotation.z = Math.PI / 2;
    diploma.position.set(0, -0.52, 0.25);
    group.add(diploma);

    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.035, 16, 32), copper);
    ribbon.rotation.y = Math.PI / 2;
    ribbon.position.set(0, -0.52, 0.25);
    group.add(ribbon);
  } else if (preset === "wedding-rings") {
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.13, 32, 80), copper);
    ring1.position.set(-0.36, 0.05, 0);
    ring1.rotation.set(0.45, 0.35, 0);
    group.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.12, 32, 80), platinum);
    ring2.position.set(0.36, -0.05, 0.05);
    ring2.rotation.set(-0.45, -0.45, Math.PI / 4);
    group.add(ring2);

    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), glass);
    diamond.position.set(0.36, 0.72, 0.12);
    group.add(diamond);
  } else if (preset === "commercial-clapper") {
    const slate = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 0.1), matteBlack);
    slate.position.set(0, -0.15, 0);
    group.add(slate);

    const topStick = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.11), carbonDark);
    topStick.position.set(0.08, 0.65, 0);
    topStick.rotation.z = 0.22;
    group.add(topStick);

    for (let i = -2; i <= 2; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.225, 0.12), copper);
      stripe.position.set(i * 0.32 + 0.08, 0.65 + i * 0.07, 0);
      stripe.rotation.z = 0.22;
      group.add(stripe);
    }

    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 20), copper);
    hinge.rotation.x = Math.PI / 2;
    hinge.position.set(-0.78, 0.45, 0);
    group.add(hinge);
  } else if (preset === "aerial-drone") {
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.95), matteBlack);
    group.add(hub);

    const armCoords: [number, number][] = [
      [0.75, 0.75],
      [-0.75, 0.75],
      [0.75, -0.75],
      [-0.75, -0.75],
    ];
    armCoords.forEach(([ax, az]) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.07, 0.1), carbonDark);
      arm.position.set(ax * 0.5, 0.04, az * 0.5);
      arm.rotation.y = Math.atan2(ax, az);
      group.add(arm);

      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 24), copper);
      motor.position.set(ax, 0.1, az);
      group.add(motor);

      const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 12, 36), platinum);
      rotor.rotation.x = Math.PI / 2;
      rotor.position.set(ax, 0.18, az);
      group.add(rotor);
    });

    const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 28), matteBlack);
    gimbal.position.set(0, -0.26, 0.22);
    group.add(gimbal);

    const gimbalLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 24), copper);
    gimbalLens.rotation.x = Math.PI / 2;
    gimbalLens.position.set(0, -0.26, 0.39);
    group.add(gimbalLens);
  } else {
    // cloud-vault
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 0.14), matteBlack);
    backPlate.position.set(0, 0, -0.18);
    group.add(backPlate);

    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.14), copper);
    tab.position.set(-0.5, 0.7, -0.18);
    group.add(tab);

    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.12, 0.12), glass);
    glassFront.position.set(0, -0.05, 0.12);
    group.add(glassFront);

    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.22), copper);
    lockBody.position.set(0, -0.1, 0.32);
    group.add(lockBody);

    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 16, 36, Math.PI), platinum);
    shackle.position.set(0, 0.14, 0.32);
    group.add(shackle);
  }

  return group;
}

export function InteractiveModel3D({
  preset,
  title,
  subtitle,
  glbPath,
  scrollAngle = 0,
  className = "",
}: InteractiveModel3DProps) {
  const { isEn } = useLang();
  const mountRef = useRef<HTMLDivElement>(null);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [customName, setCustomName] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<"glb" | "procedural">("procedural");
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  autoRotateRef.current = autoRotate;
  const scrollAngleRef = useRef(0);
  scrollAngleRef.current = scrollAngle;

  useEffect(() => {
    setCustomUrl(null);
    setCustomName(null);
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 4.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio PBR environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Warm copper key + cool rim studio lights
    const keyLight = new THREE.DirectionalLight(0xffd2a6, 2.6);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe87a24, 3.0);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.0;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let mixer: THREE.AnimationMixer | null = null;
    let disposed = false;

    const mountObject = (obj: THREE.Object3D) => {
      rootGroup.clear();
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.15 / maxDim;
      obj.scale.setScalar(scale);
      obj.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      rootGroup.add(obj);
    };

    const loadFallback = () => {
      if (disposed) return;
      setSourceLabel("procedural");
      mountObject(buildProceduralModel(preset));
    };

    const targetUrl = customUrl || glbPath || `/models/${preset}.glb`;
    const loader = new GLTFLoader();

    // Try loading real .glb file first; gracefully fall back to built-in 3D model
    fetch(targetUrl, { method: "HEAD" })
      .then((res) => {
        if (disposed) return;
        if (!res.ok) {
          loadFallback();
          return;
        }
        loader.load(
          targetUrl,
          (gltf) => {
            if (disposed) return;
            setSourceLabel("glb");
            mountObject(gltf.scene);
            if (gltf.animations && gltf.animations.length > 0) {
              mixer = new THREE.AnimationMixer(gltf.scene);
              gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
            }
          },
          undefined,
          () => loadFallback()
        );
      })
      .catch(() => loadFallback());

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      if (mixer) mixer.update(delta);
      // Smoothly follow scroll-driven rotation + gentle floating bob
      const targetY = scrollAngleRef.current;
      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.1;
      rootGroup.position.y = Math.sin(performance.now() * 0.0018) * 0.06;
      controls.autoRotate = autoRotateRef.current;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [preset, glbPath, customUrl]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0b0b0d] text-white shadow-xl ${className}`}
    >
      {/* Ambient copper stage spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgba(232,122,36,0.22),transparent_72%)]"
      />

      {/* Top HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/45 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
          <span className="text-xs font-extrabold">{title}</span>
          <span
            dir="ltr"
            className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]"
          >
            {sourceLabel === "glb" ? customName || `${preset}.glb` : "360° 3D"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold transition-colors ${
              autoRotate
                ? "border-[var(--primary)] bg-[var(--primary)]/20 text-white"
                : "border-white/15 bg-black/50 text-white/70"
            }`}
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            <span>{isEn ? "Auto Spin" : "دوران تلقائي"}</span>
          </button>

          <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white transition-colors hover:border-[var(--primary)]">
            <Upload className="h-3 w-3 text-[var(--primary)]" aria-hidden="true" />
            <span>{isEn ? "Load GLB" : "معاينة GLB"}</span>
            <input
              type="file"
              accept=".glb,.gltf"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                setCustomUrl(url);
                setCustomName(file.name);
              }}
            />
          </label>
        </div>
      </div>

      {/* Three.js Interactive WebGL Canvas */}
      <div
        ref={mountRef}
        className="relative z-10 h-[310px] w-full cursor-grab active:cursor-grabbing sm:h-[360px]"
        aria-label={`مجسم ثلاثي الأبعاد تفاعلي: ${title}`}
      />

      {/* Bottom Interactive Hint */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/45 px-4 py-2 text-[11px] text-[#a59c94]">
        <span>
          {subtitle ||
            (isEn
              ? "Drag with mouse or finger to rotate 360° · Scroll or pinch to zoom."
              : "اسحب بالماوس أو بإصبعك لتدوير المجسّم 360°، واستخدم عجلة الماوس للتقريب.")}
        </span>
        <span className="font-mono text-[10px] text-white/60" dir="ltr">
          WebGL · glTF 2.0 (.glb) Ready
        </span>
      </div>
    </div>
  );
}
