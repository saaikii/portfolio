// Lattice Flight — Originkit

"use client"

import * as React from "react"
import { useEffect, useRef } from "react"

const DPR_MIN = 1

const DPR_CAP = 1.5

const MAX_STEPS = 80

const ESCAPE_STEPS = 16
const ESCAPE_EPS = 0.002

const HIT_EPS = 0.001
const FAR_CLIP = 100.0

const FLOW_AT_50 = 0.3

const FOG_AT_100 = 0.09

const CELL_HALF = 0.5

const VERT = `
precision highp float;
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;

#define MAX_STEPS ${MAX_STEPS}
#define ESCAPE_STEPS ${ESCAPE_STEPS}

uniform vec2  uBuf;
uniform vec2  uRes;
uniform vec2  uAngles;
uniform float uFlow;
uniform float uScale;
uniform float uThick;
uniform float uDist;
uniform float uFog;
uniform vec3  uBase;
uniform vec3  uBg;
uniform float uIsDark;

mat2 rot2D(float a) {
    return mat2(cos(a), -sin(a), sin(a), cos(a));
}

float sdBoxFrame(vec3 p, vec3 b, float e) {
       p = abs(p)-b;
  vec3 q = abs(p+e)-e;
  return min(min(
      length(max(vec3(p.x,q.y,q.z),0.0))+min(max(p.x,max(q.y,q.z)),0.0),
      length(max(vec3(q.x,p.y,q.z),0.0))+min(max(q.x,max(p.y,q.z)),0.0)),
      length(max(vec3(q.x,q.y,p.z),0.0))+min(max(q.x,max(p.y,q.z)),0.0));
}

float map(vec3 p) {
    vec3 c = p * uScale;
    c.z += uFlow;
    vec3 q = fract(c) - 0.5;
    return sdBoxFrame(q, vec3(${CELL_HALF.toFixed(3)}), uThick) / uScale;
}

void main() {
    vec2 coord = vec2(gl_FragCoord.x / uBuf.x, 1.0 - gl_FragCoord.y / uBuf.y);
    vec2 uv = (coord * 2.0 - 1.0) * vec2(uRes.x / uRes.y, 1.0);

    vec3 ro = vec3(0.0, 0.0, -uDist);
    vec3 rd = normalize(vec3(uv, 1.0));

    ro.yz *= rot2D(-uAngles.y);
    rd.yz *= rot2D(-uAngles.y);
    ro.xz *= rot2D(-uAngles.x);
    rd.xz *= rot2D(-uAngles.x);

    float t = 0.0;
    for (int i = 0; i < ESCAPE_STEPS; i++) {
        float d = map(ro + rd * t);
        if (d > 0.0) break;
        t += -d + ${ESCAPE_EPS.toFixed(4)};
    }

    for (int i = 0; i < MAX_STEPS; i++) {
        vec3 p = ro + rd * t;
        float d = map(p);
        t += d;
        if (d < ${HIT_EPS.toFixed(4)} || t > ${FAR_CLIP.toFixed(1)}) break;
    }

    if (uIsDark > 0.5) {
        float a = clamp(t * uFog, 0.0, 1.0);
        gl_FragColor = vec4(uBase * a, a);
    } else {
        float a = clamp(t * uFog, 0.0, 1.0);
        // In light mode: clean contrast on #fafafa with theme tint
        vec3 lineTone = mix(uBase, vec3(0.12, 0.12, 0.15), 0.25);
        vec3 col = mix(lineTone, uBg, clamp(a * 0.75, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
    }
}
`

function parseColor(input: string): [number, number, number] {
    if (!input) return [0, 0, 0]
    const s = input.trim()
    const fn = s.match(/rgba?\(([^)]+)\)/i)
    if (fn) {
        const p = fn[1].split(",").map((v) => parseFloat(v.trim()))
        return [(p[0] || 0) / 255, (p[1] || 0) / 255, (p[2] || 0) / 255]
    }
    let h = s.replace("#", "")
    if (h.length === 3 || h.length === 4)
        h = h.split("").map((ch) => ch + ch).join("")
    h = h.padEnd(6, "0")
    return [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
    ]
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        console.warn("LatticeFlight shader:", gl.getShaderInfoLog(sh))
    return sh
}

function linkProg(gl: WebGLRenderingContext, vs: string, fs: string) {
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vs))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
        console.warn("LatticeFlight link:", gl.getProgramInfoLog(prog))
    return prog
}

interface CameraGroup {
    yaw?: number
    pitch?: number
}

const CAMERA_DEFAULTS: Required<CameraGroup> = { yaw: -43, pitch: 65 }

interface Props {
    background?: string
    isDark?: boolean
    baseColor?: string
    density?: number
    speed?: number
    thickness?: number
    fog?: number
    distance?: number
    camera?: CameraGroup
    width?: number
    height?: number
    style?: React.CSSProperties
    className?: string
}

export default function LatticeFlight(props: Props) {
    const {
        background = "#000000",
        isDark = true,
        baseColor = "rgb(0, 255, 255)",
        density = 307,
        speed = 27,
        thickness = 4,
        fog = 100,
        distance = 3,
        camera,
        style,
        className,
    } = props

    const cam: Required<CameraGroup> = { ...CAMERA_DEFAULTS, ...(camera || {}) }

    const hostRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const dragAngles = useRef<{ x: number; y: number } | null>(null)

    const live = useRef({
        background,
        isDark,
        baseColor,
        density,
        speed,
        thickness,
        fog,
        distance,
        yaw: cam.yaw,
        pitch: cam.pitch,
    })
    live.current = {
        background,
        isDark,
        baseColor,
        density,
        speed,
        thickness,
        fog,
        distance,
        yaw: cam.yaw,
        pitch: cam.pitch,
    }

    useEffect(() => {
        const host = hostRef.current
        const canvas = canvasRef.current
        if (!host || !canvas) return

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
        })
        if (!gl) return

        const prog = linkProg(gl, VERT, FRAG)
        if (!prog) return

        gl.useProgram(prog)

        const uBufLoc = gl.getUniformLocation(prog, "uBuf")
        const uResLoc = gl.getUniformLocation(prog, "uRes")
        const uAnglesLoc = gl.getUniformLocation(prog, "uAngles")
        const uFlowLoc = gl.getUniformLocation(prog, "uFlow")
        const uScaleLoc = gl.getUniformLocation(prog, "uScale")
        const uThickLoc = gl.getUniformLocation(prog, "uThick")
        const uDistLoc = gl.getUniformLocation(prog, "uDist")
        const uFogLoc = gl.getUniformLocation(prog, "uFog")
        const uBaseLoc = gl.getUniformLocation(prog, "uBase")
        const uBgLoc = gl.getUniformLocation(prog, "uBg")
        const uIsDarkLoc = gl.getUniformLocation(prog, "uIsDark")

        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        )

        const aPosLoc = gl.getAttribLocation(prog, "aPos")
        gl.enableVertexAttribArray(aPosLoc)
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0)

        const updateSize = () => {
            const rect = host.getBoundingClientRect()
            const dpr = Math.min(DPR_CAP, Math.max(DPR_MIN, window.devicePixelRatio || 1))
            const w = Math.max(1, Math.round((props.width || rect.width || 300) * dpr))
            const h = Math.max(1, Math.round((props.height || rect.height || 300) * dpr))
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
            }
        }

        updateSize()
        const ro = new ResizeObserver(updateSize)
        ro.observe(host)

        let isDragging = false
        let startX = 0
        let startY = 0
        let initialDrag = { x: 0, y: 0 }

        const onPointerDown = (e: PointerEvent) => {
            isDragging = true
            startX = e.clientX
            startY = e.clientY
            initialDrag = dragAngles.current ? { ...dragAngles.current } : { x: 0, y: 0 }
            try {
                host.setPointerCapture?.(e.pointerId)
            } catch {}
        }

        const onPointerMove = (e: PointerEvent) => {
            if (!isDragging) return
            const dx = e.clientX - startX
            const dy = e.clientY - startY
            dragAngles.current = {
                x: initialDrag.x + dx * 0.005,
                y: initialDrag.y + dy * 0.005,
            }
        }

        const onPointerUp = (e: PointerEvent) => {
            isDragging = false
            try {
                host.releasePointerCapture?.(e.pointerId)
            } catch {}
        }

        host.addEventListener("pointerdown", onPointerDown)
        window.addEventListener("pointermove", onPointerMove)
        window.addEventListener("pointerup", onPointerUp)
        window.addEventListener("pointercancel", onPointerUp)

        let animId = 0
        let lastT = performance.now()
        let flow = 0
        let isVisible = true

        const render = (now: number) => {
            if (!isVisible) return

            const dt = Math.min(0.1, (now - lastT) / 1000)
            lastT = now

            flow += dt * (live.current.speed / 50.0) * FLOW_AT_50

            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)

            gl.uniform2f(uBufLoc, gl.drawingBufferWidth, gl.drawingBufferHeight)
            gl.uniform2f(uResLoc, gl.drawingBufferWidth, gl.drawingBufferHeight)

            const curYaw = (live.current.yaw * Math.PI) / 180 + (dragAngles.current?.x || 0)
            const curPitch = (live.current.pitch * Math.PI) / 180 + (dragAngles.current?.y || 0)
            gl.uniform2f(uAnglesLoc, curYaw, curPitch)

            gl.uniform1f(uFlowLoc, flow)
            gl.uniform1f(uScaleLoc, live.current.density / 100.0)
            gl.uniform1f(uThickLoc, live.current.thickness / 100.0)
            gl.uniform1f(uDistLoc, live.current.distance)
            gl.uniform1f(uFogLoc, (live.current.fog / 100.0) * FOG_AT_100)

            const base = parseColor(live.current.baseColor)
            gl.uniform3f(uBaseLoc, base[0], base[1], base[2])

            const bg = parseColor(live.current.background)
            gl.uniform3f(uBgLoc, bg[0], bg[1], bg[2])
            gl.uniform1f(uIsDarkLoc, live.current.isDark ? 1.0 : 0.0)

            gl.drawArrays(gl.TRIANGLES, 0, 6)

            animId = requestAnimationFrame(render)
        }

        const io = new IntersectionObserver((entries) => {
            const entry = entries[0]
            if (entry) {
                const wasVisible = isVisible
                isVisible = entry.isIntersecting
                if (isVisible && !wasVisible) {
                    lastT = performance.now()
                    cancelAnimationFrame(animId)
                    animId = requestAnimationFrame(render)
                } else if (!isVisible && wasVisible) {
                    cancelAnimationFrame(animId)
                }
            }
        }, { threshold: 0.01 })

        io.observe(host)
        animId = requestAnimationFrame(render)

        return () => {
            cancelAnimationFrame(animId)
            io.disconnect()
            ro.disconnect()
            host.removeEventListener("pointerdown", onPointerDown)
            window.removeEventListener("pointermove", onPointerMove)
            window.removeEventListener("pointerup", onPointerUp)
            window.removeEventListener("pointercancel", onPointerUp)

            gl.deleteBuffer(buf)
            gl.deleteProgram(prog)
        }
    }, [props.width, props.height])

    return (
        <div
            ref={hostRef}
            className={className}
            style={{
                position: "relative",
                width: props.width ? `${props.width}px` : "100%",
                height: props.height ? `${props.height}px` : "100%",
                background,
                overflow: "hidden",
                touchAction: "none",
                userSelect: "none",
                borderRadius: "inherit",
                WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                clipPath: "inset(0 round inherit)",
                transition: "background-color 500ms ease",
                ...style,
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    display: "block",
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    borderRadius: "inherit",
                    overflow: "hidden",
                }}
            />
        </div>
    )
}
