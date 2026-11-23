/* eslint-disable */
// Delivered by Originkit · stack: nextjs · styling: tailwind
"use client";

import { useEffect, useRef } from "react"
/** Tuning values. Stripped at publish; the tuned values are baked in here. */
const ADVANCED_DEFAULTS = {
    periodMs: 1800,
    rowFreq: 240,
    rowFreq2: 110,
    crossWave: 40,
    crossFreq: 15,
    perspective: 60,
    horizonY: 61,
    moonY: 32,
    moonX: 0,
    reflectionY: 83,
    reflectionStretch: 108,
    ringTop: 2,
    ringInnerColor: "#9CA1BC",
    deepColor: "#0A0F3E",
    lightColor: "#6A6F98",
    glitterDensity: 60,
    glitterTop: 20,
    glitterBand: 18,
    dashLength: 4,
    cloudAmount: 55,
    skyTexture: 50,
    waterTexture: 50,
    sheen: 50,
    starCount: 6,
    seed: 7,
    grain: 0,
    vignette: 0,
    hover: 100,
}

// ── moved controls (builder) ──
/**
 * Controls moved in the builder: into Advanced, out of it, or into groups of
 * their own. The code reads each one where it was first written, so the props
 * are put back in that shape before anything reads them.
 */
const MOVED_CONTROLS: { into: Record<string, string>; out: Record<string, string> } = {"into":{},"out":{"hover":"advanced"}}
const GROUP_FALLBACKS: Record<string, any> = { advanced: ADVANCED_DEFAULTS }
function withMovedControls(props: any): any {
    const out = { ...props }
    for (const [k, g] of Object.entries(MOVED_CONTROLS.into)) out[k] = props?.[g]?.[k] ?? GROUP_FALLBACKS[g]?.[k]
    for (const [k, g] of Object.entries(MOVED_CONTROLS.out)) {
        if (out[k] !== undefined) out[g] = { ...(out[g] ?? {}), [k]: out[k] }
    }
    return out
}
// ── /moved controls ──

type Adv = typeof ADVANCED_DEFAULTS

// ── helpers ─────────────────────────────────────────────

function hash(x: number, y: number, s: number): number {
    let h =
        (Math.imul(x | 0, 374761393) +
            Math.imul(y | 0, 668265263) +
            Math.imul(s | 0, 1442695041)) |
        0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
}

function vnoise(x: number, y: number, s: number): number {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const u = xf * xf * (3 - 2 * xf)
    const v = yf * yf * (3 - 2 * yf)
    const a = hash(xi, yi, s)
    const b = hash(xi + 1, yi, s)
    const c = hash(xi, yi + 1, s)
    const d = hash(xi + 1, yi + 1, s)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, y: number, s: number): number {
    return (
        0.5 * vnoise(x, y, s) +
        0.3 * vnoise(x * 2, y * 2, s + 1) +
        0.2 * vnoise(x * 4, y * 4, s + 2)
    )
}

function vnoiseP(x: number, y: number, s: number, px: number): number {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const u = xf * xf * (3 - 2 * xf)
    const v = yf * yf * (3 - 2 * yf)
    const x0 = ((xi % px) + px) % px
    const x1 = (x0 + 1) % px
    const a = hash(x0, yi, s)
    const b = hash(x1, yi, s)
    const c = hash(x0, yi + 1, s)
    const d = hash(x1, yi + 1, s)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbmP(x: number, y: number, s: number, px: number): number {
    return (
        0.5 * vnoiseP(x, y, s, px) +
        0.3 * vnoiseP(x * 2, y * 2, s + 1, px * 2) +
        0.2 * vnoiseP(x * 4, y * 4, s + 2, px * 4)
    )
}

function parseColor(input: any): [number, number, number] {
    const str = typeof input === "string" ? input : ""
    const hex = str.match(/#([0-9a-fA-F]{3,8})\b/)
    if (hex) {
        let h = hex[1]
        if (h.length === 3 || h.length === 4)
            h = h
                .slice(0, 3)
                .split("")
                .map((c) => c + c)
                .join("")
        if (h.length >= 6)
            return [
                parseInt(h.slice(0, 2), 16),
                parseInt(h.slice(2, 4), 16),
                parseInt(h.slice(4, 6), 16),
            ]
    }
    const rgb = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)
    if (rgb) return [+rgb[1], +rgb[2], +rgb[3]].map((n) => Math.max(0, Math.min(255, Math.round(n)))) as any
    return [0, 0, 0]
}

function pack(input: any): number {
    const [r, g, b] = parseColor(input)
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
}

const BAYER = [0.125, 0.625, 0.875, 0.375]

function quant(l: number, x: number, y: number): number {
    const q = Math.floor(l + BAYER[(x & 1) + ((y & 1) << 1)])
    return q < 0 ? 0 : q > 3 ? 3 : q
}

function profile(keys: number[][], v: number): number {
    if (v <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i++) {
        if (v <= keys[i][0]) {
            const [a, la] = keys[i - 1]
            const [b, lb] = keys[i]
            return la + ((lb - la) * (v - a)) / (b - a)
        }
    }
    return keys[keys.length - 1][1]
}

const SKY_KEYS = [
    [0, 0.35], [0.05, 0.75], [0.11, 1.05], [0.14, 1.75], [0.2, 2.05],
    [0.25, 1.7], [0.29, 1.95], [0.33, 1.55], [0.37, 1.1], [0.41, 1.1],
    [0.45, 1.75], [0.5, 2.0], [0.53, 1.55], [0.56, 1.05], [0.6, 0.6],
]

const WATER_KEYS = [
    [0, 1.4], [0.08, 1.85], [0.2, 1.55], [0.45, 1.15], [0.7, 1.25], [1, 1.35],
]

const bump = (v: number, c: number, w: number) => Math.exp(-((v - c) / w) * ((v - c) / w))

function cloudBias(vs: number): number {
    return (
        -0.12 +
        0.2 * bump(vs, 0.41, 0.05) +
        0.12 * bump(vs, 0.145, 0.015) +
        0.1 * bump(vs, 0.49, 0.012) +
        0.08 * bump(vs, 0.06, 0.02)
    )
}

type Scene = {
    sig: string
    artW: number
    artH: number
    hzTop: number
    waterTop: number
    rows: number
    tileW: number
    cCloud1: number
    cCloud2: number
    cCloud3: number
    cOrbFill: number
    cOrbWisp: number
    skyBase: Uint32Array
    skyMask: Uint8Array
    cloudTile: Uint8Array
    skyImg: ImageData | null
    skyOut: Uint32Array | null
    lastCloudShift: number
    src: Uint32Array
    img: ImageData | null
    out: Uint32Array | null
}

function bakeScene(
    art: HTMLCanvasElement,
    actx: CanvasRenderingContext2D,
    artW: number,
    artH: number,
    cell: number,
    live: any,
    adv: Adv,
    sig: string
): Scene {
    art.width = artW
    art.height = artH
    const img = actx.createImageData(artW, artH)
    const px = new Uint32Array(img.data.buffer)

    const isDay = live.mode === "day"

    const cVoid = pack(live.background)
    const cDeep = pack(adv.deepColor)
    const cMid = pack(live.baseColor)
    const cLight = pack(adv.lightColor)
    const cRing = pack(isDay ? "#FFFFFF" : live.ringColor)
    const cRingIn = pack(isDay ? "#FDE047" : adv.ringInnerColor)

    const skyPal = isDay
        ? [pack("#38BDF8"), pack("#5AC8FA"), pack("#7DD3FC"), pack("#BAE6FD")]
        : [cVoid, cDeep, cMid, cLight]
    const waterPal = isDay
        ? [pack("#0369A1"), pack("#0284C7"), pack("#0EA5E9"), pack("#38BDF8")]
        : skyPal

    const cCloud1 = isDay ? pack("#FFFFFF") : cMid
    const cCloud2 = isDay ? pack("#F8FAFC") : cDeep
    const cCloud3 = isDay ? pack("#CBD5E1") : cVoid
    const cOrbFill = isDay ? pack("#FEF08A") : cVoid
    const cOrbWisp = isDay ? pack("#FFFFFF") : cMid
    const cHill = isDay ? pack("#0C4A6E") : cVoid
    const cWaterRefl = isDay ? pack("#7DD3FC") : cVoid
    const cGlitter = isDay ? pack("#FFFFFF") : cRing
    const cGlitterIn = isDay ? pack("#FEF08A") : cRingIn

    const seed = Math.round(adv.seed)
    const k = 200 / artH // noise in reference-height cells, so features keep their size
    const hzFrac = Math.max(0.3, Math.min(0.9, adv.horizonY / 100))
    const horizon = hzFrac * artH
    const hzTop = Math.round(horizon - 0.025 * artH)
    const waterTop = Math.min(artH - 1, Math.round(horizon + 0.022 * artH))
    const skyScale = 0.61 / hzFrac
    const mx = artW / 2 + (adv.moonX / 100) * artW
    const my = (adv.moonY / 100) * artH
    const R = Math.max(3, live.size / cell)
    const ry0 = (adv.reflectionY / 100) * artH
    const rxE = R
    const ryE = (R * adv.reflectionStretch) / 100
    const cloudTh = 0.78 - (adv.cloudAmount / 100) * 0.36
    const skyVar = (adv.skyTexture / 50) * 1.4
    const waterVar = (adv.waterTexture / 50) * 1.6
    const sheen = (adv.sheen / 50) * 0.6
    const ringExtra = Math.max(0, adv.ringTop - 0.5)

    // Seamless horizontally tileable cloud field
    const periodX = 18
    const tileW = Math.max(artW, Math.round(periodX / (k * 0.03)))
    const uScale = periodX / tileW
    const cloudAt = (x: number, y: number) =>
        fbmP(x * uScale, y * k * 0.16, seed + 3, periodX) + cloudBias((y / artH) * skyScale) - cloudTh

    const cloudTile = new Uint8Array(Math.max(1, hzTop * tileW))
    for (let y = 0; y < hzTop; y++) {
        const ro = y * tileW
        for (let x = 0; x < tileW; x++) {
            const cn = cloudAt(x, y)
            const cloud = cn > 0
            const cloudAbove = y > 0 ? cloudAt(x, y - 1) > 0 : false
            if (cloud) {
                cloudTile[ro + x] = !cloudAbove ? 1 : cn > 0.07 ? 3 : 2
            } else {
                cloudTile[ro + x] = cloudAbove ? 4 : 0
            }
        }
    }

    const hillH = (x: number) => {
        const left = Math.max(0, 14 - x * k)
        const right = Math.max(0, 14 - (artW - 1 - x) * k)
        const m = Math.max(left, right)
        return m > 0 ? (m * 0.3 + hash(Math.floor(x * k / 2), 3, seed) * 1.2) / k : 0
    }

    // sky + horizon base & mask
    const skyBase = new Uint32Array(Math.max(1, waterTop * artW))
    const skyMask = new Uint8Array(Math.max(1, waterTop * artW))

    for (let y = 0; y < waterTop; y++) {
        const vs = (y / artH) * skyScale
        const base = profile(SKY_KEYS, vs)
        for (let x = 0; x < artW; x++) {
            const p = y * artW + x
            let col: number
            let mask = 0
            if (y >= hzTop || y >= hzTop - hillH(x)) {
                col = cHill
                mask = 0
            } else {
                const l = base + (fbm(x * k * 0.02, y * k * 0.2, seed) - 0.5) * skyVar
                col = skyPal[quant(l, x, y)]
                mask = 1
                const dx = x + 0.5 - mx
                const dy = y + 0.5 - my
                const d = Math.sqrt(dx * dx + dy * dy)
                if (d <= R) {
                    const phi = Math.atan2(dy, dx)
                    const deg = (phi * 180) / Math.PI
                    const thick = 1 + ringExtra * Math.max(0, Math.cos(phi + 1.745))
                    const inGap = (deg > 4 && deg < 50) || (deg > 140 && deg < 158)
                    if (d > R - thick && !inGap) {
                        const s = dy / Math.max(0.001, d)
                        if (thick > 1.6 && d < R - thick + 1) col = cRingIn
                        else if (s > 0.5 && hash(x, y, seed + 21) < 0.4) col = cRingIn
                        else col = cRing
                        mask = 0
                    } else {
                        col = cOrbFill
                        mask = 2
                    }
                }
            }
            skyBase[p] = col
            skyMask[p] = mask
            px[p] = col
        }
    }

    // stars (night only)
    if (!isDay) {
        const putStar = (sx: number, sy: number, c: number) => {
            const xi = Math.round(sx)
            const yi = Math.round(sy)
            if (xi < 0 || yi < 0 || xi >= artW || yi >= hzTop) return
            const dx = xi + 0.5 - mx
            const dy = yi + 0.5 - my
            if (dx * dx + dy * dy <= (R + 1) * (R + 1)) return
            const p = yi * artW + xi
            skyBase[p] = c
            skyMask[p] = 0
            px[p] = c
        }
        putStar(mx + 0.215 * artH, 0.032 * artH, cRing)
        const cx = mx - 0.186 * artH
        const cy = 0.077 * artH
        putStar(cx, cy, cLight)
        putStar(cx - 1, cy, cLight)
        putStar(cx + 1, cy, cLight)
        putStar(cx, cy - 1, cLight)
        putStar(cx, cy + 1, cLight)
        for (let i = 0; i < Math.round(adv.starCount); i++) {
            putStar(
                hash(i, 1, seed) * artW,
                hash(i, 2, seed) * 0.12 * artH,
                i % 3 === 0 ? cLight : cMid
            )
        }
    }

    // water source (unshifted), rippled per frame
    const rows = artH - waterTop
    const src = new Uint32Array(Math.max(1, rows * artW))
    const band = adv.glitterBand / 100
    const density = adv.glitterDensity / 100
    const pSide = 0.75 * density
    const pBottom = Math.min(0.95, 1.1 * density)
    const pTop = adv.glitterTop / 100
    const dl = Math.max(1, Math.round(adv.dashLength))
    const rockX = mx - 0.29 * artH
    const rockY = 0.81 * artH
    for (let r = 0; r < rows; r++) {
        const y = waterTop + r
        const dv = r / Math.max(1, rows - 1)
        const base = profile(WATER_KEYS, dv)
        const rowDark = r & 1 ? 0.45 : 0
        const rowOff = Math.floor(hash(y, 1, seed) * dl)
        for (let x = 0; x < artW; x++) {
            let l = base + (vnoise(x * k * 0.07, y + 0.5, seed + 5) - 0.5) * waterVar - rowDark
            const ex = (x + 0.5 - mx) / rxE
            const ey = (y + 0.5 - ry0) / ryE
            const e = Math.sqrt(ex * ex + ey * ey)
            if (e > 1 && e < 1.6) l += sheen * (1 - (e - 1) / 0.6) * (ey > -0.3 ? 1 : 0.4)
            let col = waterPal[quant(l, x, y)]
            const rx = (x - rockX) / (0.03 * artH)
            const ry = (y - rockY) / (0.035 * artH)
            if (rx * rx + ry * ry < 1) col = cHill
            if (e < 1.02) {
                col = cWaterRefl
                const s = ey / Math.max(0.001, e)
                const c = ex / Math.max(0.001, e)
                let p = s >= 0 ? pSide + (pBottom - pSide) * s : pSide + (pTop - pSide) * -s
                if (c > 0) p *= 0.75
                const bandHere = s < 0 ? band * (1 - 0.75 * -s) : band * (1 + 0.6 * s)
                const inside = 1.02 - e
                if (inside < bandHere) {
                    p *= 1 - (0.6 * inside) / bandHere
                    const dlHere = Math.max(1, Math.round(dl * (s >= 0 ? 1 : 1 + 0.75 * s)))
                    const seg = Math.floor((x + rowOff) / dlHere)
                    if (hash(seg, y, seed + 9) < p)
                        col = hash(seg, y, seed + 11) < 0.25 ? cGlitterIn : cGlitter
                }
            }
            src[r * artW + x] = col
            px[y * artW + x] = col
        }
    }

    actx.putImageData(img, 0, 0)
    const skyImg = hzTop > 0 ? actx.createImageData(artW, hzTop) : null
    const wimg = rows > 0 ? actx.createImageData(artW, rows) : null
    return {
        sig,
        artW,
        artH,
        hzTop,
        waterTop,
        rows,
        tileW,
        cCloud1,
        cCloud2,
        cCloud3,
        cOrbFill,
        cOrbWisp,
        skyBase,
        skyMask,
        cloudTile,
        skyImg,
        skyOut: skyImg ? new Uint32Array(skyImg.data.buffer) : null,
        lastCloudShift: -1,
        src,
        img: wimg,
        out: wimg ? new Uint32Array(wimg.data.buffer) : null,
    }
}

function drawSky(scene: Scene, actx: CanvasRenderingContext2D, t: number) {
    const {
        artW,
        hzTop,
        tileW,
        cCloud1,
        cCloud2,
        cCloud3,
        cOrbFill,
        cOrbWisp,
        skyBase,
        skyMask,
        cloudTile,
        skyImg,
        skyOut,
    } = scene
    if (!skyImg || !skyOut || hzTop <= 0 || tileW <= 0) return

    const shift = ((Math.floor(t * 4.5) % tileW) + tileW) % tileW
    if (shift === scene.lastCloudShift) return
    scene.lastCloudShift = shift

    for (let y = 0; y < hzTop; y++) {
        const rowSky = y * artW
        const rowTile = y * tileW
        for (let x = 0; x < artW; x++) {
            const p = rowSky + x
            const m = skyMask[p]
            if (m === 0) {
                skyOut[p] = skyBase[p]
            } else {
                const sx = x >= shift ? x - shift : x - shift + tileW
                const ct = cloudTile[rowTile + sx]
                if (m === 1) {
                    skyOut[p] = ct === 1 ? cCloud1 : ct === 2 ? cCloud2 : ct === 3 ? cCloud3 : skyBase[p]
                } else {
                    skyOut[p] = (ct === 1 || ct === 4) && (x & 1) === 0 ? cOrbWisp : cOrbFill
                }
            }
        }
    }
    actx.putImageData(skyImg, 0, 0)
}

function drawWater(
    scene: Scene,
    actx: CanvasRenderingContext2D,
    t: number,
    adv: Adv,
    ripple: number,
    ptr: { x: number; over: number; down: number }
) {
    const { artW, waterTop, rows, src, img, out } = scene
    if (!img || !out) return
    const omega = (2 * Math.PI) / Math.max(0.1, adv.periodMs / 1000)
    const a0 = (Math.max(0, ripple) / 50) * 2
    const k1 = adv.rowFreq / 100
    const k2 = adv.rowFreq2 / 100
    const kx = adv.crossFreq / 100
    const cross = adv.crossWave / 100
    const persp = Math.max(0, Math.min(1, adv.perspective / 100))
    const boost = 1.5 * (Math.max(0, adv.hover) / 50) * ptr.over * (1 + 0.8 * ptr.down)
    const pxp = ptr.x * artW
    const width = Math.max(1, 0.12 * artW)
    const wt = omega * t
    for (let r = 0; r < rows; r++) {
        const y = waterTop + r
        const depth = r / Math.max(1, rows - 1)
        const a = a0 * (1 - persp + persp * depth)
        const rowShift = a * (Math.sin(y * k1 + wt) + 0.5 * Math.sin(y * k2 - 2 * wt + 1.3))
        const b = a * cross
        const ph = y * 0.7 - 3 * wt
        const ro = r * artW
        for (let x = 0; x < artW; x++) {
            let s = rowShift + b * Math.sin(x * kx + ph)
            if (boost > 0.001) {
                const g = (x - pxp) / width
                s *= 1 + boost * Math.exp(-g * g)
            }
            let sx = x - Math.round(s)
            if (sx < 0) sx = 0
            else if (sx >= artW) sx = artW - 1
            out[ro + x] = src[ro + sx]
        }
    }
    actx.putImageData(img, 0, waterTop)
}

/**
 * Pixel-art eclipse over the sea; the water redraws the reflected corona
 * with a per-row, pixel-snapped ripple.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 800
 */
export default function PixelArtNight(props: any) {
    props = withMovedControls(props)
    const {
        mode = "night",
        speed = 100,
        size = 116,
        pixelSize = 4,
        ripple = 100,
        background: backgroundProp,
        baseColor = "#3F0CCC",
        ringColor = "#E1E5EE",
        style,
    } = props
    const background = backgroundProp ?? (mode === "day" ? "#38BDF8" : "#000000")

    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const liveRef = useRef<any>(null)
    liveRef.current = {
        mode,
        speed,
        size,
        pixelSize,
        ripple,
        background,
        baseColor,
        ringColor,
        advanced: props.advanced,
    }

    useEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        if (!root || !canvas) return
        const ctx = canvas.getContext("2d")
        const art = document.createElement("canvas")
        const actx = art.getContext("2d")
        if (!ctx || !actx) return

        let W = 0
        let H = 0
        let dpr = 1
        const resize = () => {
            W = root.offsetWidth
            H = root.offsetHeight
            dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.max(1, Math.round(W * dpr))
            canvas.height = Math.max(1, Math.round(H * dpr))
        }
        const ro = new ResizeObserver(resize)
        ro.observe(root)
        resize()

        const grainCanvas = document.createElement("canvas")
        grainCanvas.width = 160
        grainCanvas.height = 160
        const gctx = grainCanvas.getContext("2d")
        if (gctx) {
            const gimg = gctx.createImageData(160, 160)
            for (let i = 0; i < gimg.data.length; i += 4) {
                const v = Math.random() * 255
                gimg.data[i] = v
                gimg.data[i + 1] = v
                gimg.data[i + 2] = v
                gimg.data[i + 3] = 255
            }
            gctx.putImageData(gimg, 0, 0)
        }
        const grainPattern = ctx.createPattern(grainCanvas, "repeat")

        const ptr = { x: 0.5, over: 0, overT: 0, down: 0, downT: 0 }
        const onMove = (e: PointerEvent) => {
            const w = root.offsetWidth || 1
            const target = e.target as HTMLElement
            const ox = target === root || target === canvas ? e.offsetX : ptr.x * w
            ptr.x = ox / w
            ptr.overT = 1
        }
        const onEnter = () => (ptr.overT = 1)
        const onLeave = () => {
            ptr.overT = 0
            ptr.downT = 0
        }
        const onDown = (e: PointerEvent) => {
            onMove(e)
            ptr.downT = 1
        }
        const onUp = () => (ptr.downT = 0)
        root.addEventListener("pointermove", onMove)
        root.addEventListener("pointerenter", onEnter)
        root.addEventListener("pointerleave", onLeave)
        root.addEventListener("pointerdown", onDown)
        window.addEventListener("pointerup", onUp)
        window.addEventListener("pointercancel", onUp)

        let scene: Scene | null = null
        let t = 0
        let last = -1
        let raf = 0
        let isInViewport = true
        let isPageVisible = typeof document !== "undefined" ? !document.hidden : true

        const stopLoop = () => {
            if (raf) {
                cancelAnimationFrame(raf)
                raf = 0
            }
            last = -1
        }

        const startLoop = () => {
            if (!raf && isInViewport && isPageVisible) {
                raf = requestAnimationFrame(frame)
            }
        }

        const frame = (now: number) => {
            if (!isInViewport || !isPageVisible) {
                raf = 0
                last = -1
                return
            }
            raf = requestAnimationFrame(frame)
            const dt = last < 0 ? 0 : Math.min(0.05, (now - last) / 1000)
            last = now
            if (!W || !H) return
            const live = liveRef.current
            const adv: Adv = { ...ADVANCED_DEFAULTS, ...(live.advanced ?? {}) }

            t += (dt * Math.max(0, live.speed)) / 50
            const ease = Math.min(1, dt * 5)
            ptr.over += (ptr.overT - ptr.over) * ease
            ptr.down += (ptr.downT - ptr.down) * ease

            const cell = Math.max(2, Math.round(live.pixelSize))
            const artW = Math.ceil(W / cell)
            const artH = Math.ceil(H / cell)
            const sig = JSON.stringify([
                live.mode, artW, artH, cell, live.size, live.background, live.baseColor, live.ringColor,
                adv.horizonY, adv.moonY, adv.moonX, adv.reflectionY, adv.reflectionStretch,
                adv.ringTop, adv.ringInnerColor, adv.deepColor, adv.lightColor,
                adv.glitterDensity, adv.glitterTop, adv.glitterBand, adv.dashLength,
                adv.cloudAmount, adv.skyTexture, adv.waterTexture, adv.sheen,
                adv.starCount, adv.seed,
            ])
            if (!scene || scene.sig !== sig) {
                scene = bakeScene(art, actx, artW, artH, cell, live, adv, sig)
            }
            drawSky(scene, actx, t)
            drawWater(scene, actx, t, adv, live.ripple, ptr)

            const cw = canvas.width
            const ch = canvas.height
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.globalAlpha = 1
            ctx.globalCompositeOperation = "source-over"
            ctx.imageSmoothingEnabled = false
            ctx.fillStyle = live.background
            ctx.fillRect(0, 0, cw, ch)
            ctx.drawImage(art, 0, 0, artW, artH, 0, 0, artW * cell * dpr, artH * cell * dpr)

            if (adv.grain > 0 && grainPattern) {
                ctx.save()
                ctx.globalAlpha = Math.min(1, (adv.grain / 100) * 0.3)
                ctx.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160))
                ctx.fillStyle = grainPattern
                ctx.fillRect(-160, -160, cw + 160, ch + 160)
                ctx.restore()
            }
            if (adv.vignette > 0) {
                const r = Math.sqrt(cw * cw + ch * ch) / 2
                const g = ctx.createRadialGradient(cw / 2, ch / 2, r * 0.35, cw / 2, ch / 2, r)
                g.addColorStop(0, "rgba(0,0,0,0)")
                g.addColorStop(1, `rgba(0,0,0,${Math.min(1, (adv.vignette / 100) * 0.85)})`)
                ctx.fillStyle = g
                ctx.fillRect(0, 0, cw, ch)
            }
        }

        const io = new IntersectionObserver(
            (entries) => {
                isInViewport = entries[0]?.isIntersecting ?? true
                if (isInViewport) startLoop()
                else stopLoop()
            },
            { threshold: 0 }
        )
        io.observe(root)

        const onVisibility = () => {
            isPageVisible = !document.hidden
            if (isPageVisible) startLoop()
            else stopLoop()
        }
        document.addEventListener("visibilitychange", onVisibility)

        startLoop()

        return () => {
            stopLoop()
            io.disconnect()
            document.removeEventListener("visibilitychange", onVisibility)
            ro.disconnect()
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerenter", onEnter)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointerdown", onDown)
            window.removeEventListener("pointerup", onUp)
            window.removeEventListener("pointercancel", onUp)
        }
    }, [])

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minWidth: 1200,
                minHeight: 800,
                ...style,
                background,
                overflow: "hidden",
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                    imageRendering: "pixelated",
                }}
            />
        </div>
    )
}

