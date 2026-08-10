import React, { useEffect, useMemo, useRef, type CSSProperties } from "react";
import * as THREE from "three";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";

const DEFAULTS = {
  background: "#000000",
  lineColor: "#B0B0B0",
  lineOpacity: 50,
  colors: ["#06b6d4", "#10b981", "#facc15", "#a855f7", "#ec4899", "#94a3b8"],
  grid: 4,
  speed: 100,
  boost: 300,
  fade: 100,
  label: true,
  labelText: "Press to Start",
  labelFill: "#FFFFFF",
  labelColor: "#000000",
  labelFont: { fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", fontSize: 13, fontWeight: 500 } as CSSProperties,
};

const TUNNEL_WIDTH = 2;
const TUNNEL_HEIGHT = 1.8;
const SEGMENT_DEPTH = 1;
const NUM_SEGMENTS = 12; // Optimized segment count for high FPS
const LINE_RADIUS = 0.003;

const FOG_FAR = NUM_SEGMENTS * SEGMENT_DEPTH * 0.95;

interface ImageBoxProps {
  colors?: string[];
  background?: string;
  lineColor?: string;
  lineOpacity?: number;
  grid?: number;
  speed?: number;
  boost?: number;
  fade?: number;
  label?: boolean;
  labelText?: string;
  labelFill?: string;
  labelColor?: string;
  labelFont?: CSSProperties;
  style?: CSSProperties;
  isBoosted?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

function __OriginkitBase_ImageBox(props: Partial<ImageBoxProps>) {
  const {
    colors,
    background = DEFAULTS.background,
    lineColor = DEFAULTS.lineColor,
    lineOpacity = DEFAULTS.lineOpacity,
    grid = DEFAULTS.grid,
    speed = DEFAULTS.speed,
    boost = DEFAULTS.boost,
    fade = DEFAULTS.fade,
    label = DEFAULTS.label,
    labelText = DEFAULTS.labelText,
    labelFill = DEFAULTS.labelFill,
    labelColor = DEFAULTS.labelColor,
    labelFont = DEFAULTS.labelFont,
    style,
    isBoosted = false,
    onPressedChange,
  } = props;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const palette = useMemo(() => {
    const list = (colors ?? []).filter(Boolean);
    return list.length ? list : DEFAULTS.colors;
  }, [colors]);

  const cfgRef = useRef<{ speed: number; boost: number }>({ speed: 1, boost: 3 });
  cfgRef.current = {
    speed: Math.max(0, speed) / 100,
    boost: Math.max(0, boost) / 100,
  };

  const isBoostedRef = useRef(isBoosted);
  useEffect(() => {
    isBoostedRef.current = isBoosted;
  }, [isBoosted]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(background);

    const fogNear = Math.min(
      FOG_FAR * (1 - Math.min(100, Math.max(0, fade)) / 100),
      FOG_FAR - 0.01
    );
    scene.fog = new THREE.Fog(new THREE.Color(background), fogNear, FOG_FAR);

    const camera = new THREE.PerspectiveCamera(45, 1, 1, 1000);
    camera.position.set(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false, // Turned off MSAA for ultra-fast rendering on mobile and low-tier GPU
      alpha: false,
      powerPreference: "high-performance",
      precision: "mediump",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    const lineMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(lineColor),
      transparent: true,
      opacity: Math.min(100, Math.max(0, lineOpacity)) / 100,
    });

    let colorIndex = 0;
    let populateIndex = 0;
    let raf = 0;
    let pressed = false;
    let alive = true;

    const hw = TUNNEL_WIDTH / 2;
    const hh = TUNNEL_HEIGHT / 2;

    const cols = Math.max(1, Math.round(grid));
    const rows = Math.max(1, Math.round(grid));
    const colW = TUNNEL_WIDTH / cols;
    const rowH = TUNNEL_HEIGHT / rows;

    const geoFloor = new THREE.PlaneGeometry(colW, SEGMENT_DEPTH);
    const geoWall = new THREE.PlaneGeometry(SEGMENT_DEPTH, rowH);

    // Highly optimized box geometries for frame lines (significantly fewer vertices than TubeGeometry)
    const geoTubeZ = new THREE.BoxGeometry(LINE_RADIUS * 2, LINE_RADIUS * 2, SEGMENT_DEPTH);
    geoTubeZ.translate(0, 0, -SEGMENT_DEPTH / 2);

    const geoTubeX = new THREE.BoxGeometry(TUNNEL_WIDTH, LINE_RADIUS * 2, LINE_RADIUS * 2);
    geoTubeX.translate(TUNNEL_WIDTH / 2, 0, 0);

    const geoTubeY = new THREE.BoxGeometry(LINE_RADIUS * 2, TUNNEL_HEIGHT, LINE_RADIUS * 2);
    geoTubeY.translate(0, TUNNEL_HEIGHT / 2, 0);

    const colorMats = palette.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          side: THREE.DoubleSide,
        })
    );

    // Pre-build single merged wireframe geometry per segment
    const tubeGeometriesToMerge: THREE.BufferGeometry[] = [];

    const addTubeGeo = (baseGeo: THREE.BufferGeometry, x: number, y: number, z = 0) => {
      const g = baseGeo.clone();
      g.translate(x, y, z);
      tubeGeometriesToMerge.push(g);
    };

    for (let i = 0; i <= cols; i++) {
      const x = -hw + i * colW;
      addTubeGeo(geoTubeZ, x, -hh);
      addTubeGeo(geoTubeZ, x, hh);
    }
    for (let i = 1; i < rows; i++) {
      const y = -hh + i * rowH;
      addTubeGeo(geoTubeZ, -hw, y);
      addTubeGeo(geoTubeZ, hw, y);
    }
    addTubeGeo(geoTubeX, -hw, -hh);
    addTubeGeo(geoTubeX, -hw, hh);
    addTubeGeo(geoTubeY, -hw, -hh);
    addTubeGeo(geoTubeY, hw, -hh);

    const mergedSegmentTubeGeo = BufferGeometryUtils.mergeGeometries(
      tubeGeometriesToMerge,
      false
    ) || geoTubeZ;

    // Clean up temporary clone geometries
    for (const g of tubeGeometriesToMerge) {
      g.dispose();
    }

    const SLOTS: Array<{
      geo: THREE.BufferGeometry;
      pos: THREE.Vector3;
      rot: THREE.Euler;
    }> = [];
    {
      const z = -SEGMENT_DEPTH / 2;
      for (let i = 0; i < cols; i++) {
        const x = -hw + i * colW + colW / 2;
        SLOTS.push({
          geo: geoFloor,
          pos: new THREE.Vector3(x, -hh, z),
          rot: new THREE.Euler(-Math.PI / 2, 0, 0),
        });
        SLOTS.push({
          geo: geoFloor,
          pos: new THREE.Vector3(x, hh, z),
          rot: new THREE.Euler(Math.PI / 2, 0, 0),
        });
      }
      for (let i = 0; i < rows; i++) {
        const y = -hh + i * rowH + rowH / 2;
        SLOTS.push({
          geo: geoWall,
          pos: new THREE.Vector3(-hw, y, z),
          rot: new THREE.Euler(0, Math.PI / 2, 0),
        });
        SLOTS.push({
          geo: geoWall,
          pos: new THREE.Vector3(hw, y, z),
          rot: new THREE.Euler(0, -Math.PI / 2, 0),
        });
      }
    }

    function populate(group: THREE.Group) {
      const takesSlabs = populateIndex % 2 === 0;
      populateIndex++;
      const slabs = group.userData.slabs as THREE.Mesh[];

      for (let i = 0; i < slabs.length; i++) {
        const slab = slabs[i];
        if (!takesSlabs || Math.random() > 0.5) {
          slab.visible = false;
          continue;
        }
        slab.visible = true;
        slab.material = colorMats[(5 * colorIndex) % colorMats.length];
        colorIndex++;
      }
    }

    function createSegment(z: number) {
      const group = new THREE.Group();
      group.position.z = z;

      // Single merged tube mesh per segment
      const tubeMesh = new THREE.Mesh(mergedSegmentTubeGeo, lineMaterial);
      group.add(tubeMesh);

      const slabs: THREE.Mesh[] = SLOTS.map((slot) => {
        const m = new THREE.Mesh(slot.geo, colorMats[0]);
        m.position.copy(slot.pos);
        m.rotation.copy(slot.rot);
        m.visible = false;
        group.add(m);
        return m;
      });
      group.userData.slabs = slabs;

      populate(group);
      return group;
    }

    const segments: THREE.Group[] = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const g = createSegment(-i * SEGMENT_DEPTH);
      scene.add(g);
      segments.push(g);
    }

    // Maintain min/max bounds for O(1) recycling
    let minZ = -(NUM_SEGMENTS - 1) * SEGMENT_DEPTH;

    const resize = () => {
      const w = Math.max(1, frame.clientWidth);
      const h = Math.max(1, frame.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    resize();

    // High-precision framerate-independent timing loop with lerp clamping
    let lastTime = performance.now();
    let currentSpeedVal = cfgRef.current.speed;

    const animate = (currentTime: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(animate);

      // Clamp delta time to avoid frame skips/spikes
      const dt = Math.min((currentTime - lastTime) / 1000, 0.033);
      lastTime = currentTime;

      const cfg = cfgRef.current;
      const isBoosting = pressed || isBoostedRef.current;
      const targetSpeed = isBoosting ? cfg.boost : cfg.speed;

      // Smooth interpolation for boost acceleration
      currentSpeedVal += (targetSpeed - currentSpeedVal) * Math.min(1, dt * 10);

      // Camera motion
      const moveDistance = currentSpeedVal * dt * 3.0;
      camera.position.z -= moveDistance;

      const span = NUM_SEGMENTS * SEGMENT_DEPTH;
      const z = camera.position.z;

      for (let i = 0; i < NUM_SEGMENTS; i++) {
        const seg = segments[i];
        if (seg.position.z > z + SEGMENT_DEPTH) {
          minZ -= SEGMENT_DEPTH;
          seg.position.z = minZ;
          populate(seg);
        } else if (seg.position.z < z - span - SEGMENT_DEPTH) {
          let max = -999999;
          for (let j = 0; j < NUM_SEGMENTS; j++) {
            if (segments[j].position.z > max) max = segments[j].position.z;
          }
          seg.position.z = max + SEGMENT_DEPTH;
          populate(seg);
        }
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    // Hardware-accelerated cursor placement
    let isScalePressed = false;
    const updateCursorTransform = (x: number, y: number) => {
      const el = cursorRef.current;
      if (!el) return;
      const scale = isScalePressed ? 0.85 : 1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(0%, -100%) scale(${scale})`;
    };

    const onMove = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      const sx = rect.width > 0 ? frame.clientWidth / rect.width : 1;
      const sy = rect.height > 0 ? frame.clientHeight / rect.height : 1;
      const x = (e.clientX - rect.left) * sx;
      const y = (e.clientY - rect.top) * sy;
      updateCursorTransform(x, y);
    };
    const onEnter = () => {
      const el = cursorRef.current;
      if (el) el.style.opacity = "1";
    };
    const onLeave = () => {
      pressed = false;
      isScalePressed = false;
      onPressedChange?.(false);
      const el = cursorRef.current;
      if (el) {
        el.style.opacity = "0";
      }
    };
    const onDown = (e: PointerEvent) => {
      pressed = true;
      isScalePressed = true;
      onPressedChange?.(true);
      const rect = frame.getBoundingClientRect();
      const sx = rect.width > 0 ? frame.clientWidth / rect.width : 1;
      const sy = rect.height > 0 ? frame.clientHeight / rect.height : 1;
      updateCursorTransform((e.clientX - rect.left) * sx, (e.clientY - rect.top) * sy);
    };
    const onUp = () => {
      pressed = false;
      isScalePressed = false;
      onPressedChange?.(false);
    };

    frame.addEventListener("pointermove", onMove, { passive: true });
    frame.addEventListener("pointerenter", onEnter, { passive: true });
    frame.addEventListener("pointerleave", onLeave, { passive: true });
    frame.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerenter", onEnter);
      frame.removeEventListener("pointerleave", onLeave);
      frame.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);

      geoFloor.dispose();
      geoWall.dispose();
      geoTubeZ.dispose();
      geoTubeX.dispose();
      geoTubeY.dispose();
      mergedSegmentTubeGeo.dispose();
      for (const m of colorMats) m.dispose();
      lineMaterial.dispose();
      renderer.dispose();
    };
  }, [palette, background, lineColor, lineOpacity, grid, fade, onPressedChange]);

  return (
    <div
      ref={frameRef}
      style={{
        ...style,
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        cursor: label ? "none" : "default",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
      {label && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transform: "translate3d(0, 0, 0) translate(0%, -100%) scale(1)",
            pointerEvents: "none",
            opacity: 0,
            background: labelFill,
            borderRadius: 9999,
            padding: "10px 20px",
            willChange: "transform, opacity",
            transition: "opacity 0.2s ease",
            whiteSpace: "nowrap",
            userSelect: "none",
            ...labelFont,
            color: labelColor,
          }}
        >
          {labelText}
        </div>
      )}
    </div>
  );
}

export default function GalleryTunnel(props: Partial<ImageBoxProps>) {
  return <__OriginkitBase_ImageBox {...props} />;
}
