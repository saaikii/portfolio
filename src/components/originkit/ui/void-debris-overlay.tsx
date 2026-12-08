"use client"

import React, { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

export interface VoidRiftSyncState {
    active: boolean
    progress: number
    collapseU: number
    ndcX: number
    ndcY: number
    detonateU: number
    impactNdcX: number
    impactNdcY: number
}

export function createInitialVoidRiftSyncState(): VoidRiftSyncState {
    return {
        active: false,
        progress: 0,
        collapseU: 0,
        ndcX: 0,
        ndcY: 0,
        detonateU: 0,
        impactNdcX: 0,
        impactNdcY: 0,
    }
}

const DEBRIS_COUNT = 340

let cachedSoftwareGl: boolean | null = null
function detectSoftwareWebGL(): boolean {
    if (cachedSoftwareGl !== null) return cachedSoftwareGl
    if (typeof document === "undefined") return false
    try {
        const probe = document.createElement("canvas")
        const gl = probe.getContext("webgl2") || probe.getContext("webgl")
        if (!gl) {
            cachedSoftwareGl = true
            return true
        }
        const ext = gl.getExtension("WEBGL_debug_renderer_info")
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
        const gpu = String(gl.getParameter(param) ?? "")
        gl.getExtension("WEBGL_lose_context")?.loseContext()
        cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
        return cachedSoftwareGl
    } catch {
        cachedSoftwareGl = false
        return false
    }
}

const VOID_DEBRIS_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uCollapse;
uniform float uDetonate;

attribute float aAngle;
attribute float aSize;
attribute float aLife;
attribute float aShape;
attribute float aColorMix;

varying float vAngle;
varying float vLife;
varying float vShape;
varying float vColorMix;
varying float vCollapse;
varying float vDetonate;

void main() {
    vAngle = aAngle;
    vLife = aLife;
    vShape = aShape;
    vColorMix = aColorMix;
    vCollapse = uCollapse;
    vDetonate = uDetonate;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float lifeEnv = uDetonate > 0.005
        ? (1.0 - smoothstep(0.55, 1.0, aLife)) * smoothstep(0.0, 0.06, aLife + 0.06)
        : smoothstep(0.0, 0.14, aLife) * (1.0 - smoothstep(0.86, 1.0, aLife));
    float perspectiveScale = 10.0 / max(1.0, -mvPosition.z);
    float burstScale = 1.0 + uCollapse * 0.35 + (1.0 - smoothstep(0.0, 0.75, uDetonate)) * step(0.005, uDetonate) * 0.85;
    gl_PointSize = max(2.0, aSize * uPixelRatio * perspectiveScale * (0.55 + 0.65 * lifeEnv) * burstScale);
}
`

const VOID_DEBRIS_FRAGMENT_SHADER = /* glsl */ `
uniform float uOpacity;
uniform float uTime;

varying float vAngle;
varying float vLife;
varying float vShape;
varying float vColorMix;
varying float vCollapse;
varying float vDetonate;

// Signed distance to a regular triangle
float sdTriangle(vec2 p, float r) {
    const float k = 1.7320508; // sqrt(3)
    p.x = abs(p.x) - r;
    p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) {
        p = vec2(p.x - k * p.y, -k * p.x - p.y) * 0.5;
    }
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
}

// Signed distance to an elongated crystal diamond shard
float sdShardDiamond(vec2 p, vec2 b) {
    p = abs(p);
    float h = clamp((-2.0 * dot(p, b) + dot(b, b)) / dot(b, b), -1.0, 1.0);
    float d = length(p - 0.5 * b * vec2(1.0 - h, 1.0 + h));
    return d * sign(p.x * b.y + p.y * b.x - b.x * b.y);
}

// Signed distance to a jagged hexagonal obsidian rock
float sdHexagon(vec2 p, float r) {
    const vec3 k = vec3(-0.8660254, 0.5, 0.57735027);
    p = abs(p);
    p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
    p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
    return length(p) * sign(p.y);
}

void main() {
    if (uOpacity <= 0.005) discard;

    vec2 uv = gl_PointCoord - vec2(0.5);
    float c = cos(vAngle);
    float s = sin(vAngle);
    vec2 rotUv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);

    // Radial stretch ("spaghettification") inward near singularity OR supersonic shock-stretch outward on detonation
    float blastStretch = vDetonate > 0.005 ? (1.0 - smoothstep(0.0, 0.65, vDetonate)) * 1.35 : 0.0;
    float stretch = 1.0 + max(0.0, vLife - 0.45) * 1.15 + blastStretch;
    vec2 shapeUv = vec2(rotUv.x / stretch, rotUv.y);

    float dist;
    if (vShape < 0.5) {
        dist = sdTriangle(shapeUv, 0.25);
    } else if (vShape < 1.5) {
        dist = sdShardDiamond(shapeUv, vec2(0.36, 0.20));
    } else {
        dist = sdHexagon(shapeUv, 0.23);
    }

    if (dist > 0.04) discard;

    // Obsidian void core with vibrant violet / magenta / crimson geometric edge glow
    vec3 colObsidian = vec3(0.03, 0.004, 0.04);
    vec3 colViolet = vec3(0.576, 0.200, 0.918);   // #9333EA
    vec3 colMagenta = vec3(0.910, 0.475, 0.976);  // #E879F9
    vec3 colCrimson = vec3(0.937, 0.137, 0.235);  // #EF233C
    vec3 colWhiteHot = vec3(1.0, 0.945, 0.949);   // #FFF1F2

    vec3 rimPalette = vColorMix < 0.34
        ? colViolet
        : (vColorMix < 0.72 ? colMagenta : colCrimson);

    float coreMask = smoothstep(-0.08, -0.02, dist);
    float detHeat = vDetonate > 0.005 ? (1.0 - smoothstep(0.0, 0.42, vDetonate)) * 1.15 : 0.0;
    float hotSingularity = smoothstep(0.62, 0.96, vLife) + vCollapse * 0.45 + detHeat;
    vec3 shardCol = mix(colObsidian, rimPalette, clamp(coreMask + hotSingularity * 0.68, 0.0, 1.0));
    shardCol = mix(shardCol, colWhiteHot, clamp(hotSingularity * 0.78 * coreMask + detHeat * 0.55 + max(0.0, vLife - 0.80) * 2.2, 0.0, 1.0));

    float lifeFade = vDetonate > 0.005
        ? (1.0 - smoothstep(0.58, 1.0, vLife))
        : smoothstep(0.0, 0.12, vLife) * (1.0 - smoothstep(0.86, 1.0, vLife));
    float edgeSoft = 1.0 - smoothstep(0.0, 0.04, dist);
    float alpha = uOpacity * lifeFade * edgeSoft;
    if (alpha <= 0.01) discard;

    gl_FragColor = vec4(shardCol, alpha);
}
`

const SHOCKWAVE_RING_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const SHOCKWAVE_RING_FRAGMENT_SHADER = /* glsl */ `
uniform float uProgress;
uniform float uOpacity;
uniform vec2 uCenter;
uniform float uAspect;
uniform float uTime;

varying vec2 vUv;

void main() {
    if (uOpacity <= 0.005 || uProgress <= 0.001 || uProgress >= 1.0) discard;

    vec2 p = vUv - uCenter;
    p.x *= uAspect;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Primary supersonic Void Shockwave + trailing obsidian void wake + secondary ripple
    float wave1R = 0.03 + pow(uProgress, 0.62) * 1.65;
    float wave2R = 0.01 + pow(max(0.0, uProgress - 0.07), 0.70) * 1.42;

    float d1 = abs(r - wave1R);
    float d2 = abs(r - wave2R);

    float jagged = sin(ang * 18.0 + uTime * 22.0) * 0.008 + cos(ang * 29.0 - uTime * 31.0) * 0.005;
    float thickness1 = mix(0.045, 0.014, uProgress);
    float ring1 = 1.0 - smoothstep(0.0, thickness1, abs(r - (wave1R + jagged)));
    float ring2 = 1.0 - smoothstep(0.0, 0.024, abs(r - (wave2R - jagged * 0.7)));

    // Radial fracture speed-lines flaring right behind the shockwave front
    float rayNoise = pow(max(0.0, sin(ang * 24.0 + sin(ang * 7.0) * 1.8)), 6.0);
    float rayBand = (1.0 - smoothstep(0.0, 0.14, d1)) * step(r, wave1R + 0.02) * rayNoise;

    vec3 colWhite = vec3(1.0, 0.945, 0.949);
    vec3 colMagenta = vec3(0.910, 0.475, 0.976);
    vec3 colViolet = vec3(0.576, 0.200, 0.918);
    vec3 colVoid = vec3(0.02, 0.002, 0.03);

    vec3 col = mix(colViolet, colMagenta, ring2 * 0.75 + rayBand * 0.5);
    col = mix(col, colWhite, clamp(ring1 * 1.15 + rayBand * 0.85, 0.0, 1.0));
    if (d1 < thickness1 * 0.35 && d1 > thickness1 * 0.14) {
        col = mix(col, colVoid, 0.65);
    }

    float env = (1.0 - smoothstep(0.35, 1.0, uProgress));
    float alpha = clamp((ring1 * 0.95 + ring2 * 0.68 + rayBand * 0.75) * env * uOpacity, 0.0, 1.0);
    if (alpha <= 0.01) discard;

    gl_FragColor = vec4(col, alpha);
}
`

interface ParticleSimBuffers {
    positions: Float32Array
    angles: Float32Array
    sizes: Float32Array
    lifes: Float32Array
    shapes: Float32Array
    colorMixes: Float32Array
    // Per-particle CPU simulation pools (zero allocations in useFrame)
    progress: Float32Array
    speed: Float32Array
    startRadiusScale: Float32Array
    startAngle: Float32Array
    spinDir: Float32Array
    zOrigin: Float32Array
    rotVel: Float32Array
}

function VoidDebrisPoints({ stateRef }: { stateRef: React.RefObject<VoidRiftSyncState> }) {
    const pointsRef = useRef<THREE.Points>(null)
    const shockMeshRef = useRef<THREE.Mesh>(null)
    const fadeRef = useRef(0)
    const wasActiveRef = useRef(false)
    const wasDetonatedRef = useRef(false)

    const { geometry, material, sim, ringGeometry, ringMaterial } = useMemo(() => {
        const positions = new Float32Array(DEBRIS_COUNT * 3)
        const angles = new Float32Array(DEBRIS_COUNT)
        const sizes = new Float32Array(DEBRIS_COUNT)
        const lifes = new Float32Array(DEBRIS_COUNT)
        const shapes = new Float32Array(DEBRIS_COUNT)
        const colorMixes = new Float32Array(DEBRIS_COUNT)

        const progress = new Float32Array(DEBRIS_COUNT)
        const speed = new Float32Array(DEBRIS_COUNT)
        const startRadiusScale = new Float32Array(DEBRIS_COUNT)
        const startAngle = new Float32Array(DEBRIS_COUNT)
        const spinDir = new Float32Array(DEBRIS_COUNT)
        const zOrigin = new Float32Array(DEBRIS_COUNT)
        const rotVel = new Float32Array(DEBRIS_COUNT)

        for (let i = 0; i < DEBRIS_COUNT; i++) {
            const frac = i / DEBRIS_COUNT
            const hash1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453
            const r1 = hash1 - Math.floor(hash1)
            const hash2 = Math.sin(i * 45.164 + 19.713) * 29431.719
            const r2 = hash2 - Math.floor(hash2)
            const hash3 = Math.sin(i * 91.371 + 7.519) * 18374.129
            const r3 = hash3 - Math.floor(hash3)

            progress[i] = r1 * 0.92
            speed[i] = 0.42 + r2 * 0.56
            startRadiusScale[i] = 0.52 + r3 * 0.62
            startAngle[i] = frac * Math.PI * 2 + r2 * 0.65
            spinDir[i] = i % 2 === 0 ? 1 : -1
            zOrigin[i] = (r3 - 0.45) * 3.4
            rotVel[i] = (r2 - 0.5) * 11.0

            angles[i] = r1 * Math.PI * 2
            sizes[i] = 6.5 + r3 * 11.5
            lifes[i] = progress[i]
            shapes[i] = i % 3
            colorMixes[i] = r2
        }

        const geo = new THREE.BufferGeometry()
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
        geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1))
        geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1))
        geo.setAttribute("aLife", new THREE.BufferAttribute(lifes, 1))
        geo.setAttribute("aShape", new THREE.BufferAttribute(shapes, 1))
        geo.setAttribute("aColorMix", new THREE.BufferAttribute(colorMixes, 1))

        const mat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: 1 },
                uOpacity: { value: 0 },
                uCollapse: { value: 0 },
                uDetonate: { value: 0 },
            },
            vertexShader: VOID_DEBRIS_VERTEX_SHADER,
            fragmentShader: VOID_DEBRIS_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            depthTest: false,
            blending: THREE.NormalBlending,
        })

        const rGeo = new THREE.PlaneGeometry(1, 1)
        const rMat = new THREE.ShaderMaterial({
            uniforms: {
                uProgress: { value: 0 },
                uOpacity: { value: 0 },
                uCenter: { value: new THREE.Vector2(0.5, 0.5) },
                uAspect: { value: 1.5 },
                uTime: { value: 0 },
            },
            vertexShader: SHOCKWAVE_RING_VERTEX_SHADER,
            fragmentShader: SHOCKWAVE_RING_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending,
        })

        return {
            geometry: geo,
            material: mat,
            ringGeometry: rGeo,
            ringMaterial: rMat,
            sim: {
                positions,
                angles,
                sizes,
                lifes,
                shapes,
                colorMixes,
                progress,
                speed,
                startRadiusScale,
                startAngle,
                spinDir,
                zOrigin,
                rotVel,
            } satisfies ParticleSimBuffers,
        }
    }, [])

    useEffect(() => {
        return () => {
            geometry.dispose()
            material.dispose()
            ringGeometry.dispose()
            ringMaterial.dispose()
        }
    }, [geometry, material, ringGeometry, ringMaterial])

    // Dedicated useFrame animation loop for inward spiral suction AND explosive outward Void detonation
    useFrame((state, rawDelta) => {
        const points = pointsRef.current
        const shockMesh = shockMeshRef.current
        const sync = stateRef.current
        if (!points || !sync) return

        const dt = Math.min(0.05, Math.max(0.001, rawDelta))
        const elapsed = state.clock.elapsedTime
        const isDetonating = sync.detonateU > 0.001
        const isRunning = sync.active || isDetonating

        if (isRunning && !wasActiveRef.current) {
            wasActiveRef.current = true
            wasDetonatedRef.current = false
            for (let i = 0; i < DEBRIS_COUNT; i++) {
                sim.progress[i] = (i / DEBRIS_COUNT) * 0.72
            }
        } else if (!isRunning && wasActiveRef.current) {
            wasActiveRef.current = false
            wasDetonatedRef.current = false
        }

        // On initial detonation frame, re-pack shards tightly around center so they blast violently outward
        if (isDetonating && !wasDetonatedRef.current) {
            wasDetonatedRef.current = true
            for (let i = 0; i < DEBRIS_COUNT; i++) {
                const hash = Math.sin(i * 37.13 + 11.4) * 19432.23
                const r = hash - Math.floor(hash)
                sim.progress[i] = r * 0.16
            }
        }

        const targetFade = isDetonating
            ? Math.max(0, 1 - Math.max(0, (sync.detonateU - 0.58) / 0.42))
            : sync.active
              ? Math.min(1, Math.max(0.15, sync.progress * 3.8))
              : 0
        fadeRef.current += (targetFade - fadeRef.current) * Math.min(1, dt * (isDetonating ? 24 : sync.active ? 8 : 14))

        if (fadeRef.current <= 0.005 && !isRunning) {
            points.visible = false
            material.uniforms.uOpacity.value = 0
            if (shockMesh) shockMesh.visible = false
            ringMaterial.uniforms.uOpacity.value = 0
            return
        }
        points.visible = true

        const { viewport, gl } = state
        const halfW = viewport.width * 0.5
        const halfH = viewport.height * 0.5
        const maxOrbitR = Math.hypot(halfW, halfH) * 0.94

        if (isDetonating) {
            const targetX = sync.impactNdcX * halfW
            const targetY = sync.impactNdcY * halfH
            const burstSpeed = 1.65 + (1 - Math.min(1, sync.detonateU)) * 2.15
            for (let i = 0; i < DEBRIS_COUNT; i++) {
                const p = Math.min(1, sim.progress[i] + dt * sim.speed[i] * burstSpeed)
                sim.progress[i] = p

                const outFrac = Math.pow(p, 0.62)
                const curRadius = maxOrbitR * (0.04 + outFrac * (0.95 + sim.startRadiusScale[i] * 0.62))
                const theta = sim.startAngle[i] + sim.spinDir[i] * outFrac * 0.65

                const idx3 = i * 3
                sim.positions[idx3] = targetX + Math.cos(theta) * curRadius
                sim.positions[idx3 + 1] = targetY + Math.sin(theta) * curRadius * 0.82
                sim.positions[idx3 + 2] = sim.zOrigin[i] * (1 - p * 0.5)

                sim.angles[i] = theta
                sim.lifes[i] = p
            }

            if (shockMesh) {
                shockMesh.visible = sync.detonateU < 0.72
                shockMesh.scale.set(viewport.width, viewport.height, 1)
                ringMaterial.uniforms.uProgress.value = Math.min(0.99, sync.detonateU / 0.72)
                ringMaterial.uniforms.uOpacity.value = fadeRef.current * 0.92
                ringMaterial.uniforms.uCenter.value.set(sync.impactNdcX * 0.5 + 0.5, sync.impactNdcY * 0.5 + 0.5)
                ringMaterial.uniforms.uAspect.value = viewport.width / Math.max(0.01, viewport.height)
                ringMaterial.uniforms.uTime.value = elapsed
            }
        } else {
            if (shockMesh) shockMesh.visible = false
            ringMaterial.uniforms.uOpacity.value = 0

            const targetX = sync.ndcX * halfW
            const targetY = sync.ndcY * halfH
            const collapseBoost = 1 + sync.progress * 0.85 + sync.collapseU * 2.9
            const spiralTwist = 2.6 + sync.progress * 1.4 + sync.collapseU * 2.1

            for (let i = 0; i < DEBRIS_COUNT; i++) {
                let p = sim.progress[i] + dt * sim.speed[i] * collapseBoost
                if (p >= 1) {
                    if (sync.active && sync.collapseU < 0.72) {
                        p = p % 1
                        sim.startAngle[i] = (sim.startAngle[i] + 1.17 + (i % 7) * 0.21) % (Math.PI * 2)
                    } else {
                        p = 1
                    }
                }
                sim.progress[i] = p

                const radFrac = Math.pow(Math.max(0, 1 - p), 1.85)
                const curRadius = maxOrbitR * sim.startRadiusScale[i] * radFrac
                const theta = sim.startAngle[i] + sim.spinDir[i] * Math.pow(p, 1.38) * spiralTwist

                const idx3 = i * 3
                sim.positions[idx3] = targetX + Math.cos(theta) * curRadius
                sim.positions[idx3 + 1] = targetY + Math.sin(theta) * curRadius * 0.74
                sim.positions[idx3 + 2] = sim.zOrigin[i] * radFrac

                sim.angles[i] += dt * sim.rotVel[i] * (1 + p * 1.6)
                sim.lifes[i] = p
            }
        }

        const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute
        const angAttr = geometry.getAttribute("aAngle") as THREE.BufferAttribute
        const lifeAttr = geometry.getAttribute("aLife") as THREE.BufferAttribute
        posAttr.needsUpdate = true
        angAttr.needsUpdate = true
        lifeAttr.needsUpdate = true

        material.uniforms.uTime.value = elapsed
        material.uniforms.uPixelRatio.value = gl.getPixelRatio()
        material.uniforms.uOpacity.value = fadeRef.current
        material.uniforms.uCollapse.value = sync.collapseU
        material.uniforms.uDetonate.value = sync.detonateU
    })

    return (
        <>
            <mesh ref={shockMeshRef} geometry={ringGeometry} material={ringMaterial} frustumCulled={false} visible={false} />
            <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
        </>
    )
}

export function VoidDebrisOverlay({ stateRef }: { stateRef: React.RefObject<VoidRiftSyncState> }) {
    const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), [])

    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 2,
            }}
        >
            <Canvas
                dpr={isSoftwareGl ? 1 : [1, 2]}
                camera={{ position: [0, 0, 10], fov: 45, near: 0.1, far: 100 }}
                gl={{
                    alpha: true,
                    antialias: !isSoftwareGl,
                    powerPreference: "high-performance",
                }}
                onCreated={({ gl }) => {
                    gl.setClearColor(0x000000, 0)
                }}
                style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
            >
                <VoidDebrisPoints stateRef={stateRef} />
            </Canvas>
        </div>
    )
}
