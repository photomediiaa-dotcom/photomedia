"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  LayoutGrid,
  Lock,
  LogOut,
  ShieldCheck,
  Star,
} from "lucide-react";

export interface VaultDriveFile {
  fileId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  thumbnailUrl: string;
  previewUrl: string;
  downloadUrl: string;
  isVideo: boolean;
}

export interface VaultEventGroup {
  groupKey?: string;
  archiveId: number;
  archiveTitle: string;
  isJoint?: boolean;
  eventDate: string;
  folderId: string;
  driveUrl: string;
  files: VaultDriveFile[];
}

interface PortalVault3DProps {
  studentName: string;
  archiveTitle: string;
  accessCode: string;
  personalDriveUrl: string;
  isSpecialAccount?: boolean;
  eventGroups?: VaultEventGroup[];
  selectedEventId?: string | null;
  onSelectEvent?: (groupKey: string) => void;
  folderTab: "all" | "personal" | "details" | "honors";
  setFolderTab: (tab: "all" | "personal" | "details" | "honors") => void;
  mediaFilter: "all" | "photo" | "video";
  setMediaFilter: (f: "all" | "photo" | "video") => void;
  canAccessDetails: boolean;
  canAccessHonors: boolean;
  currentFiles: VaultDriveFile[];
  favoritesCount: number;
  zipBusy?: boolean;
  zipStatus?: string;
  onDownloadAllZip?: () => void;
  onSubmitFavorites: () => void;
  onRequestSharedFolder: (which: "details" | "honors") => void;
  onOpenLightbox: (file: VaultDriveFile) => void;
  onOpenRating: () => void;
  onSwitchToClassic: () => void;
  onLogout: () => void;
}

const R = 18;
const RIN = 12.2;
const H = 6.2;
const PY = 1.95;
const PW = 1.9;
const PH = 1.425;
const STEP = (Math.PI * 2) / 36;

function makeGradTex(stops: Array<[number, string]>): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 256, 0, 0);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGlowTex(tint: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const x = c.getContext("2d");
  if (x) {
    x.save();
    x.translate(128, 186);
    x.scale(1, 1.3);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
    g.addColorStop(0, `rgba(${tint},.95)`);
    g.addColorStop(0.32, `rgba(${tint},.59)`);
    g.addColorStop(0.66, `rgba(${tint},.19)`);
    g.addColorStop(1, `rgba(${tint},0)`);
    x.fillStyle = g;
    x.fillRect(-128, -186 / 1.3, 256, 512);
    x.restore();
    x.globalCompositeOperation = "destination-in";
    const m = x.createLinearGradient(0, 0, 0, 512);
    m.addColorStop(0, "#fff");
    m.addColorStop(0.4, "#fff");
    m.addColorStop(0.7, "rgba(255,255,255,.16)");
    m.addColorStop(0.9, "rgba(255,255,255,0)");
    m.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = m;
    x.fillRect(0, 0, 256, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeShadowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const x = c.getContext("2d");
  if (x) {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,.55)");
    g.addColorStop(0.3, "rgba(0,0,0,.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function makePlaceholderTex(file: VaultDriveFile, idx: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const x = c.getContext("2d");
  if (x) {
    const g = x.createLinearGradient(0, 0, 512, 384);
    if (idx % 2 === 0) {
      g.addColorStop(0, "#2b160e");
      g.addColorStop(1, "#181024");
    } else {
      g.addColorStop(0, "#1f1230");
      g.addColorStop(1, "#2a1812");
    }
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 384);
    x.fillStyle = "rgba(255,255,255,.16)";
    x.beginPath();
    x.arc(256, 175, 42, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
    x.font = 'bold 20px "Noto Kufi Arabic", sans-serif';
    x.textAlign = "center";
    x.fillText(file.isVideo ? "▶ VIDEO 4K" : "PHOTO MEDIA", 256, 255);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLabelTex(file: VaultDriveFile, accessCode: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 240;
  const x = c.getContext("2d");
  if (x) {
    x.direction = "rtl";
    x.textAlign = "right";
    x.fillStyle = "#F4F0FA";
    x.font = '700 44px "Noto Kufi Arabic", "Segoe UI", sans-serif';
    const title = file.name.length > 26 ? `${file.name.slice(0, 25)}…` : file.name;
    x.fillText(title, 610, 92, 580);
    x.direction = "ltr";
    x.globalAlpha = 0.72;
    x.font = '400 28px "DM Mono", monospace';
    x.fillText(
      file.isVideo ? `VIDEO · 4K · ${accessCode}` : `PHOTO · ${accessCode}`,
      610,
      160
    );
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function resolveProxyUrl(url: string): string {
  if (!url || url.startsWith("/")) return url;
  return `/api/portal/image-proxy?url=${encodeURIComponent(url)}`;
}

export function PortalVault3D({
  studentName,
  archiveTitle,
  accessCode,
  isSpecialAccount = false,
  eventGroups = [],
  selectedEventId = null,
  onSelectEvent,
  folderTab,
  setFolderTab,
  mediaFilter,
  setMediaFilter,
  canAccessDetails,
  canAccessHonors,
  currentFiles,
  favoritesCount,
  zipBusy = false,
  zipStatus = "",
  onDownloadAllZip,
  onSubmitFavorites,
  onRequestSharedFolder,
  onOpenLightbox,
  onOpenRating,
  onSwitchToClassic,
  onLogout,
}: PortalVault3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [focusedMode, setFocusedMode] = useState(false);

  const filesRef = useRef<VaultDriveFile[]>(currentFiles);
  filesRef.current = currentFiles;
  const openLightboxRef = useRef(onOpenLightbox);
  openLightboxRef.current = onOpenLightbox;

  const snapRef = useRef<(d: number) => void>(() => {});

  const isLocked =
    (folderTab === "details" && !canAccessDetails) ||
    (folderTab === "honors" && !canAccessHonors);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smallQ = window.matchMedia(
      "(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)"
    );
    const isPortrait = () => window.innerWidth < window.innerHeight && smallQ.matches;
    const getD = () => (isPortrait() ? 0.14 + 0.9 * STEP : 0.14);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14111a);
    scene.fog = new THREE.Fog(0x14111a, 10, 46);

    const cam = new THREE.PerspectiveCamera(56, 1, 0.05, 100);
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.fov = w >= h ? 56 : 70;
      cam.updateProjectionMatrix();
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const aniso = renderer.capabilities.getMaxAnisotropy();

    // Room geometry
    const outerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeGradTex([
          [0, "#120f17"],
          [0.14, "#1c1724"],
          [0.6, "#241d2f"],
          [0.86, "#1e1827"],
          [1, "#100d15"],
        ]),
        side: THREE.BackSide,
      })
    );
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeGradTex([
          [0, "#130f1a"],
          [0.3, "#261f33"],
          [0.8, "#221b2d"],
          [1, "#0f0c15"],
        ]),
      })
    );
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const floorCanvas = document.createElement("canvas");
    floorCanvas.width = 1024;
    floorCanvas.height = 1024;
    const fctx = floorCanvas.getContext("2d");
    if (fctx) {
      const fg = fctx.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
      fg.addColorStop(0, "#0e0c12");
      fg.addColorStop(0.55, "#19141f");
      fg.addColorStop(1, "#100d15");
      fctx.fillStyle = fg;
      fctx.fillRect(0, 0, 1024, 1024);
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    const floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ map: floorTex })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    scene.add(floorMesh);

    const ceilingMesh = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: 0x15111b, side: THREE.BackSide })
    );
    ceilingMesh.rotation.x = -Math.PI / 2;
    ceilingMesh.position.y = H;
    scene.add(ceilingMesh);

    // Floor & ceiling neon guide rings
    [
      [15.1, 0.045, 0xff6b00, 0.55],
      [13.0, 0.025, 0x8b35f6, 0.55],
      [17.2, 0.025, 0x8b35f6, 0.55],
    ].forEach(([rad, w, col, op]) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(rad - w, rad + w, 200),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.012;
      scene.add(m);
    });

    [
      [14.6, 0xff6b00],
      [15.6, 0x8b35f6],
    ].forEach(([rad, col]) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(rad - 0.03, rad + 0.03, 200),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
        })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = H - 0.02;
      scene.add(m);
    });

    // Ambient dust particles
    const N_DUST = 650;
    const pa = new Float32Array(N_DUST * 3);
    for (let i = 0; i < N_DUST; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = RIN + Math.random() * (R - RIN);
      pa[i * 3] = rr * Math.cos(a);
      pa[i * 3 + 1] = Math.random() * H;
      pa[i * 3 + 2] = rr * Math.sin(a);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pa, 3));
    const dust = new THREE.Points(
      pg,
      new THREE.PointsMaterial({
        color: 0xffa060,
        size: 0.06,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(dust);

    const glowT = [makeGlowTex("255,128,40"), makeGlowTex("160,90,255")];
    const shT = makeShadowTex();

    const vaultGroup = new THREE.Group();
    scene.add(vaultGroup);
    const frameMeshes: THREE.Mesh[] = [];
    const disposableTextures: THREE.Texture[] = [];

    if (!isLocked && currentFiles.length > 0) {
      const items = currentFiles.slice(0, 60);
      const itemTextures = items.map((f, idx) => {
        const t = makePlaceholderTex(f, idx);
        disposableTextures.push(t);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const loaded = new THREE.Texture(img);
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = aniso;
          loaded.needsUpdate = true;
          disposableTextures.push(loaded);
          frameMeshes.forEach((m) => {
            if (m.userData.idx === idx) {
              const mat = m.material as THREE.MeshBasicMaterial;
              mat.map = loaded;
              mat.needsUpdate = true;
            }
          });
        };
        img.src = resolveProxyUrl(f.thumbnailUrl);
        return t;
      });

      const labelTextures = items.map((f) => {
        const lt = makeLabelTex(f, accessCode);
        disposableTextures.push(lt);
        return lt;
      });

      const LW = (0.92 * PW) / 1.36;
      const placeFrame = (idx: number, angle: number, rr: number, wall: number, n: number) => {
        const g = new THREE.Group();
        const acc = n % 2;
        const rrW = wall > 0 ? 17.98 : 12.22;
        const sign = wall > 0 ? 1 : -1;

        const gg = new THREE.PlaneGeometry(1.75 * PW, 1.6 * PH, 32, 1);
        const pos = gg.attributes.position;
        for (let v = 0; v < pos.count; v++) {
          const px = pos.getX(v);
          pos.setZ(v, sign * (rrW - Math.sqrt(Math.max(0.01, rrW * rrW - px * px))));
        }
        const gl = new THREE.Mesh(
          gg,
          new THREE.MeshBasicMaterial({ map: glowT[acc], transparent: true, depthWrite: false })
        );
        gl.position.set(0, PY + 0.276 * PH, 0.005);
        g.add(gl);

        const sh = new THREE.Mesh(
          new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH),
          new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })
        );
        sh.position.set(0.05, PY - 0.06, 0.01);
        g.add(sh);

        const fr = new THREE.Mesh(
          new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06),
          new THREE.MeshBasicMaterial({ color: acc ? 0x8b35f6 : 0xff6b00 })
        );
        fr.position.set(0, PY, 0.045);
        g.add(fr);

        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(PW, PH),
          new THREE.MeshBasicMaterial({ map: itemTextures[idx] })
        );
        pm.position.set(0, PY, 0.077);
        g.add(pm);

        const lb = new THREE.Mesh(
          new THREE.PlaneGeometry(LW, (LW * 240) / 640),
          new THREE.MeshBasicMaterial({ map: labelTextures[idx], transparent: true, depthWrite: false })
        );
        lb.position.set(PW / 2 - LW / 2, PY - PH / 2 - (0.38 * LW) / 0.92, 0.02);
        g.add(lb);

        g.position.set(rr * Math.cos(angle), 0, rr * Math.sin(angle));
        if (wall > 0) g.lookAt(0, 0, 0);
        else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);
        vaultGroup.add(g);
        pm.userData = { idx, wall, angle };
        frameMeshes.push(pm);
      };

      const N = items.length;
      for (let s = 0; s < 36; s++) placeFrame(s % N, s * STEP, 17.98, 1, s);
      for (let k = 0; k < 24; k++) placeFrame((k + 4) % N, (k + 0.5) * ((Math.PI * 2) / 24), 12.22, -1, k);
    }

    // Pose & Glide State
    interface Pose {
      th: number;
      r: number;
      yaw: number;
      y: number;
      pitch: number;
    }
    const walkPose = (t: number): Pose =>
      isPortrait()
        ? { th: t, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
        : { th: t, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };

    const focusPose = (wall: number, angle: number): Pose => {
      const o = wall > 0;
      const pt = isPortrait();
      const d = 3.4 + (pt ? 0.94 : 0);
      return {
        th: angle,
        r: o ? R - d : RIN + d,
        yaw: o ? Math.PI / 2 : -Math.PI / 2,
        y: PY - (pt ? 1.05 : 0.52),
        pitch: 0,
      };
    };

    let th = getD();
    let target = th;
    let mode: "walk" | "glide" | "focus" = "walk";
    let glide: { t0: number; dur: number; from: Pose; to: Pose; done?: () => void } | null = null;
    let focusMesh: THREE.Mesh | null = null;
    let curPose: Pose = walkPose(th);
    let introT: number | null = performance.now();

    const ease3 = (t: number) => 1 - Math.pow(1 - t, 3);
    const ease4 = (t: number) => 1 - Math.pow(1 - t, 4);
    const ease2 = (t: number) => 1 - (1 - t) * (1 - t);

    const applyPose = (p: Pose) => {
      const px = p.r * Math.cos(p.th);
      const pz = p.r * Math.sin(p.th);
      const tx = Math.sin(p.th);
      const tz = -Math.cos(p.th);
      const nx = Math.cos(p.th);
      const nz = Math.sin(p.th);
      const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx;
      const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz;
      cam.position.set(px, p.y, pz);
      cam.lookAt(px + dx, p.y + p.pitch, pz + dz);
    };

    const startGlide = (to: Pose, done?: () => void) => {
      if (rm) {
        curPose = to;
        glide = null;
        done?.();
        return;
      }
      glide = { t0: performance.now(), dur: 950, from: { ...curPose }, to, done };
    };

    const glideFocus = (m: THREE.Mesh) => {
      let a = Number(m.userData.angle);
      const k = Math.round((th - a) / (Math.PI * 2));
      a += k * Math.PI * 2;
      const pose = focusPose(Number(m.userData.wall), a);
      focusMesh = m;
      mode = "glide";
      setFocusedMode(true);
      startGlide(pose, () => {
        mode = "focus";
        th = a;
        target = a;
      });
    };

    const stepBack = () => {
      if (mode !== "focus" && mode !== "glide") return;
      const t2 = th + getD();
      mode = "glide";
      focusMesh = null;
      setFocusedMode(false);
      if (pillRef.current) pillRef.current.style.opacity = "0";
      startGlide(walkPose(t2), () => {
        mode = "walk";
        th = t2;
        target = t2;
      });
    };

    snapRef.current = (d: number) => {
      if (mode !== "walk") {
        stepBack();
        return;
      }
      const D = getD();
      target = (Math.round((target - D) / STEP) - d) * STEP + D;
    };

    // Raycaster & Input
    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let pState: { x: number; y: number; t: number; drag: boolean } | null = null;

    const pick = (cx: number, cy: number): THREE.Mesh | null => {
      mouse.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
      ray.setFromCamera(mouse, cam);
      const hits = ray.intersectObjects(frameMeshes, false);
      return hits.length ? (hits[0].object as THREE.Mesh) : null;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (mode !== "walk") {
        stepBack();
        return;
      }
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      target += -d * 0.0016;
    };

    const onPointerDown = (e: PointerEvent) => {
      pState = { x: e.clientX, y: e.clientY, t: target, drag: false };
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pState) {
        const dx = e.clientX - pState.x;
        const dy = e.clientY - pState.y;
        if (!pState.drag && Math.hypot(dx, dy) > 6) {
          pState.drag = true;
          if (mode !== "walk") {
            stepBack();
            pState = null;
            return;
          }
          container.style.cursor = "grabbing";
        }
        if (pState && pState.drag && mode === "walk") {
          target =
            pState.t +
            (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (smallQ.matches ? 0.0042 : 0.0022);
        }
        return;
      }
      const hit = pick(e.clientX, e.clientY);
      container.style.cursor = hit ? "pointer" : "grab";
      if (pillRef.current) {
        if (mode === "focus" && hit === focusMesh) {
          pillRef.current.style.left = `${e.clientX}px`;
          pillRef.current.style.top = `${e.clientY}px`;
          pillRef.current.style.opacity = "1";
        } else {
          pillRef.current.style.opacity = "0";
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      container.style.cursor = "grab";
      const s = pState;
      pState = null;
      if (!s || s.drag) return;
      const hit = pick(e.clientX, e.clientY);
      if (mode === "walk") {
        if (hit) glideFocus(hit);
      } else if (mode === "focus") {
        if (hit === focusMesh && focusMesh) {
          const idx = Number(focusMesh.userData.idx);
          const file = filesRef.current[idx];
          if (file) openLightboxRef.current(file);
        } else if (hit) {
          glideFocus(hit);
        } else {
          stepBack();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "Escape") stepBack();
      if (e.key === "ArrowRight" || e.key === "ArrowDown") snapRef.current(1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") snapRef.current(-1);
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (mode === "walk") {
        th += (target - th) * (rm ? 1 : 1 - Math.exp(-dt / 0.36));
        curPose = walkPose(th);
      }
      if (glide) {
        const t = Math.min(1, (now - glide.t0) / glide.dur);
        const f = glide.from;
        const o = glide.to;
        curPose = {
          th: f.th + (o.th - f.th) * ease4(t),
          yaw: f.yaw + (o.yaw - f.yaw) * ease2(t),
          r: f.r + (o.r - f.r) * ease3(t),
          y: f.y + (o.y - f.y) * ease3(t),
          pitch: f.pitch + (o.pitch - f.pitch) * ease3(t),
        };
        if (t >= 1) {
          const done = glide.done;
          glide = null;
          curPose = o;
          done?.();
        }
      }
      let p = curPose;
      if (introT !== null) {
        const t = Math.min(1, (now - introT) / 1200);
        const e = rm ? 1 : 1 - Math.pow(2, -10 * t);
        const wp = walkPose(th);
        p = { ...wp, th: th + 0.14 * (1 - e), r: wp.r - 0.3 * (1 - e) };
        if (t >= 1) introT = null;
      }
      applyPose(p);
      dust.rotation.y += dt * 0.004;
      renderer.render(scene, cam);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", onKeyDown);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      disposableTextures.forEach((t) => t.dispose());
      glowT.forEach((t) => t.dispose());
      shT.dispose();
      floorTex.dispose();
      renderer.dispose();
    };
  }, [currentFiles, isLocked, accessCode]);

  return (
    <div className="fixed inset-0 z-40 bg-[#14111a] text-[#F4F0FA]">
      {/* 3D WebGL Corridor Canvas */}
      <div
        ref={containerRef}
        className="absolute inset-0 touch-none select-none"
        style={{ cursor: "grab" }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`ممر الأرشيف ثلاثي الأبعاد — ${currentFiles.length} ملف متاح`}
          className="block h-full w-full"
        />
      </div>

      {/* Hover Pill */}
      <div
        ref={pillRef}
        className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] px-4 py-1.5 text-xs font-bold text-white opacity-0 shadow-lg transition-opacity duration-150"
      >
        تكبير الصورة
      </div>

      {/* Navigation Arrows (Desktop: mid-left, Mobile: bottom-left above dock) */}
      <div className="fixed bottom-[112px] left-3 z-40 flex flex-row gap-2 sm:top-1/2 sm:bottom-auto sm:left-5 sm:-translate-y-1/2 sm:flex-col">
        <button
          type="button"
          onClick={() => snapRef.current(-1)}
          aria-label="السابق"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#100e15]/75 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#14111a] sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => snapRef.current(1)}
          aria-label="التالي"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#100e15]/75 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#14111a] sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Hint Badge (Desktop only, cleanly tucked above bottom dock) */}
      <div
        dir="ltr"
        className="pointer-events-none fixed bottom-24 left-5 z-40 hidden rounded-xl border border-white/10 bg-[#100e15]/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/70 backdrop-blur-md lg:block"
      >
        {focusedMode
          ? "Click photo to enlarge · Esc to step back"
          : "Scroll or drag to walk · Click a photo"}
      </div>

      {/* Top Compact Header Bar */}
      <header
        className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#100e15]/86 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3"
        style={{ paddingTop: "max(0.625rem, env(safe-area-inset-top))" }}
      >
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{studentName}</span>
            </div>
            <p className="mt-0.5 truncate font-mono text-[10px] text-white/60 sm:text-[11px]">
              {archiveTitle} · {accessCode}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {onDownloadAllZip && (
              <button
                type="button"
                disabled={zipBusy}
                onClick={onDownloadAllZip}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#ff6b00]/70 bg-[#ff6b00]/20 px-3 text-[11px] font-bold text-[#ff8533] hover:bg-[#ff6b00] hover:text-white disabled:opacity-60 sm:h-9 sm:px-3.5 sm:text-xs"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{zipBusy ? zipStatus || "جارٍ الضغط…" : "تنزيل الكل"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSwitchToClassic}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 text-[11px] font-bold text-white hover:bg-white/20 sm:h-9 sm:px-3.5 sm:text-xs"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>العرض الشبكي</span>
            </button>
            <button
              type="button"
              onClick={onSubmitFavorites}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] px-3 text-[11px] font-bold text-white shadow-md sm:h-9 sm:px-4 sm:text-xs"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>المختارات ({favoritesCount})</span>
            </button>
            <button
              type="button"
              onClick={onOpenRating}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 text-[11px] font-bold text-white hover:bg-white/15 sm:h-9 sm:px-3.5 sm:text-xs"
            >
              <Star className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>تقييم</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-red-400/50 bg-red-500/15 px-3 text-[11px] font-bold text-red-200 hover:bg-red-600 hover:text-white sm:h-9 sm:px-3.5 sm:text-xs"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Compact Dock: Single-Line Horizontal Scrollable Events/Folders + Media Filter */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#100e15]/85 px-3 py-2.5 backdrop-blur-xl sm:inset-x-6 sm:bottom-4 sm:mx-auto sm:max-w-[1360px] sm:rounded-2xl sm:border"
        style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {isSpecialAccount && eventGroups.length > 0 ? (
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => onSelectEvent?.("ALL")}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                  selectedEventId === "ALL"
                    ? "bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] text-white"
                    : "border border-[#ff6b00]/40 bg-[#ff6b00]/10 text-[#ff8533] hover:bg-[#ff6b00]/25"
                }`}
              >
                <span>عرض كل الصور</span>
                <span className="rounded-full bg-black/30 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                  {eventGroups.reduce((sum, g) => sum + g.files.length, 0)}
                </span>
              </button>
              {eventGroups.map((eg) => {
                const gKey = eg.groupKey || `${eg.archiveId}-${eg.folderId}`;
                return (
                  <button
                    key={gKey}
                    type="button"
                    onClick={() => onSelectEvent?.(gKey)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                      selectedEventId === gKey
                        ? "bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] text-white"
                        : "bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    <span>{eg.archiveTitle}</span>
                    <span className="rounded-full bg-black/30 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                      {eg.files.length}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-full bg-white/5 p-1">
              {(
                [
                  { id: "all", label: "عرض كل الصور", unlocked: true },
                  { id: "personal", label: "ملفاتي الخاصة", unlocked: true },
                  { id: "details", label: "مجلد التفاصيل", unlocked: canAccessDetails },
                  { id: "honors", label: "تكريم عام", unlocked: canAccessHonors },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFolderTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-xs ${
                    folderTab === t.id
                      ? "bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] text-white"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <span>{t.label}</span>
                  {t.unlocked ? (
                    <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex shrink-0 self-start rounded-full bg-white/5 p-1 sm:self-auto">
            {(
              [
                { id: "all", label: "الكل" },
                { id: "photo", label: "صور" },
                { id: "video", label: "فيديو 4K" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMediaFilter(f.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-xs ${
                  mediaFilter === f.id
                    ? "bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Locked Folder Center Overlay */}
      {isLocked && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#100e15]/90 p-8 text-center shadow-2xl backdrop-blur-xl">
            <Lock className="mx-auto h-10 w-10 text-[#ff6b00]" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-extrabold">
              {folderTab === "details"
                ? "مجلد التفاصيل يتطلب صلاحية من الإدارة"
                : "مجلد تكريم عام ومشترك يتطلب صلاحية من الإدارة"}
            </h3>
            <p className="mt-1.5 text-xs text-white/65">
              يمكنك إرسال طلب فوري لفريق فوتوميديا لمنحك صلاحية الوصول.
            </p>
            <button
              type="button"
              onClick={() =>
                onRequestSharedFolder(folderTab === "details" ? "details" : "honors")
              }
              className="mt-5 inline-flex h-11 items-center rounded-full bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] px-7 text-xs font-bold text-white shadow-lg"
            >
              طلب الصلاحية الآن ←
            </button>
          </div>
        </div>
      )}

      {/* Empty Filter Overlay */}
      {!isLocked && currentFiles.length === 0 && (
        <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center p-4">
          <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-white/15 bg-[#100e15]/90 p-7 text-center backdrop-blur-xl">
            <p className="text-sm text-white/80">
              لا توجد ملفات مطابقة لهذا الفلتر داخل الممر حالياً.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
