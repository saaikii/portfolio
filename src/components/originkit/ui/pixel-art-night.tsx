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

type TwinkleStar = {
    x: number
    y: number
    kind: "dot" | "sparkle"
    phase: number
    speed: number
}

type ShootingStar = {
    x: number
    y: number
    vx: number
    vy: number
    age: number
    duration: number
    tailLen: number
    burst: boolean
}

type PixelBird = {
    x: number
    y: number
    dir: 1 | -1
    speed: number
    flapSpeed: number
    phase: number
    depth: 0 | 1
    bobPhase: number
    boost: number
    ephemeral?: boolean
}

type SkyLifeState = {
    isDay: boolean
    artW: number
    hzTop: number
    meteors: ShootingStar[]
    nextMeteorIn: number
    birds: PixelBird[]
    nextCatchIn: number
    catchAge: number
}

type Scene = {
    sig: string
    isDay: boolean
    artW: number
    artH: number
    hzTop: number
    waterTop: number
    rows: number
    tileW: number
    cLight: number
    cMid: number
    cRing: number
    cRingIn: number
    cCloud1: number
    cCloud2: number
    cCloud3: number
    cOrbFill: number
    cOrbWisp: number
    cBirdDark: number
    cBirdMid: number
    cBirdLight: number
    skyBase: Uint32Array
    skyMask: Uint8Array
    cloudTile: Uint8Array
    stars: TwinkleStar[]
    skyImg: ImageData | null
    skyOut: Uint32Array | null
    lastCloudShift: number
    lastStarTick: number
    lastMotionTick: number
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
    const isBlood = !isDay && live.variant === "blood"

    const cVoid = pack(live.background)
    const cDeep = isBlood ? pack("#260409") : pack(adv.deepColor)
    const cMid = isBlood ? pack("#640C17") : pack(live.baseColor)
    const cLight = isBlood ? pack("#A31D2B") : pack(adv.lightColor)
    const cRing = pack(isDay ? "#FFFFFF" : isBlood ? "#FF5252" : live.ringColor)
    const cRingIn = pack(isDay ? "#FDE047" : isBlood ? "#DC2626" : adv.ringInnerColor)

    const skyPal = isDay
        ? [pack("#38BDF8"), pack("#5AC8FA"), pack("#7DD3FC"), pack("#BAE6FD")]
        : [cVoid, cDeep, cMid, cLight]
    const waterPal = isDay
        ? [pack("#0369A1"), pack("#0284C7"), pack("#0EA5E9"), pack("#38BDF8")]
        : skyPal
    const bloodLunarPal = [pack("#2D0307"), pack("#540810"), pack("#8A121E"), pack("#C8232E")]

    const cCloud1 = isDay ? pack("#FFFFFF") : cMid
    const cCloud2 = isDay ? pack("#F8FAFC") : cDeep
    const cCloud3 = isDay ? pack("#CBD5E1") : cVoid
    const cOrbFill = isDay ? pack("#FEF08A") : isBlood ? pack("#540810") : cVoid
    const cOrbWisp = isDay ? pack("#FFFFFF") : isBlood ? pack("#3E050B") : cMid
    const cHill = isDay ? pack("#0C4A6E") : cVoid
    const cBirdDark = isDay ? pack("#0F172A") : cRing
    const cBirdMid = isDay ? pack("#334155") : cLight
    const cBirdLight = isDay ? pack("#FFFFFF") : cRingIn
    const cWaterRefl = isDay ? pack("#7DD3FC") : isBlood ? pack("#240308") : cVoid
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
                    if (isBlood) {
                        const rimGlow = Math.max(0, Math.cos(phi + 1.85))
                        if (d > R - (1.05 + 0.55 * rimGlow)) {
                            col = rimGlow > 0.35 || hash(x, y, seed + 21) < 0.55 ? cRing : cRingIn
                            mask = 0
                        } else {
                            const radial = d / Math.max(1, R)
                            const mariaNoise = fbm((x - mx) * 0.16, (y - my) * 0.16, seed + 44)
                            const craterNoise = vnoise((x - mx) * 0.32, (y - my) * 0.32, seed + 77)
                            const shade =
                                1.65 +
                                (mariaNoise - 0.48) * 3.1 +
                                (craterNoise - 0.5) * 1.15 -
                                radial * 0.65
                            col = bloodLunarPal[quant(shade, x, y)]
                            mask = 2
                        }
                    } else {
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
            }
            skyBase[p] = col
            skyMask[p] = mask
            px[p] = col
        }
    }

    // animated blinking pixel stars (dark/night mode only)
    const stars: TwinkleStar[] = []
    if (!isDay) {
        const canPlaceStar = (sx: number, sy: number) => {
            const xi = Math.round(sx)
            const yi = Math.round(sy)
            if (xi < 2 || yi < 2 || xi >= artW - 2 || yi >= hzTop - 2) return false
            if (yi >= hzTop - hillH(xi) - 2) return false
            const dx = xi + 0.5 - mx
            const dy = yi + 0.5 - my
            return dx * dx + dy * dy > (R + 3) * (R + 3)
        }
        const addStar = (sx: number, sy: number, kind: "dot" | "sparkle", idx: number) => {
            if (!canPlaceStar(sx, sy)) return
            stars.push({
                x: Math.round(sx),
                y: Math.round(sy),
                kind,
                phase: hash(idx, 31, seed) * Math.PI * 2,
                speed: 0.7 + hash(idx, 47, seed) * 1.15,
            })
        }

        // Hero signature cross stars
        addStar(mx + 0.215 * artH, 0.032 * artH, "sparkle", 101)
        addStar(mx - 0.186 * artH, 0.077 * artH, "sparkle", 102)

        // Secondary 4-point blinking pixel sparkle stars across upper night sky
        const sparkleCount = 8
        for (let i = 0; i < sparkleCount; i++) {
            addStar(
                (0.05 + hash(i, 13, seed + 5) * 0.9) * artW,
                (0.04 + hash(i, 17, seed + 5) * 0.34) * artH,
                "sparkle",
                200 + i
            )
        }

        // Scatter twinkling 1-pixel stars across the night sky
        const dotCount = Math.max(24, Math.round(adv.starCount) * 4)
        for (let i = 0; i < dotCount; i++) {
            addStar(
                (0.02 + hash(i, 1, seed + 19) * 0.96) * artW,
                (0.02 + hash(i, 2, seed + 19) * 0.44) * artH,
                "dot",
                300 + i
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
        isDay,
        artW,
        artH,
        hzTop,
        waterTop,
        rows,
        tileW,
        cLight,
        cMid,
        cRing,
        cRingIn,
        cCloud1,
        cCloud2,
        cCloud3,
        cOrbFill,
        cOrbWisp,
        cBirdDark,
        cBirdMid,
        cBirdLight,
        skyBase,
        skyMask,
        cloudTile,
        stars,
        skyImg,
        skyOut: skyImg ? new Uint32Array(skyImg.data.buffer) : null,
        lastCloudShift: -1,
        lastStarTick: -1,
        lastMotionTick: -1,
        src,
        img: wimg,
        out: wimg ? new Uint32Array(wimg.data.buffer) : null,
    }
}

function seedDayBirds(artW: number, hzTop: number): PixelBird[] {
    const safeH = Math.max(24, hzTop)
    const birds: PixelBird[] = [
        // Upper distant flock gliding left
        { x: artW * 0.22, y: safeH * 0.22, dir: -1, speed: 7.5, flapSpeed: 3.1, phase: 0.2, depth: 0, bobPhase: 0.5, boost: 0 },
        { x: artW * 0.26, y: safeH * 0.25, dir: -1, speed: 7.8, flapSpeed: 3.3, phase: 1.4, depth: 0, bobPhase: 1.9, boost: 0 },
        { x: artW * 0.30, y: safeH * 0.20, dir: -1, speed: 7.2, flapSpeed: 2.9, phase: 2.5, depth: 0, bobPhase: 3.1, boost: 0 },
        // Mid-sky coastal flock gliding right
        { x: artW * 0.62, y: safeH * 0.34, dir: 1, speed: 12.5, flapSpeed: 3.6, phase: 0.8, depth: 1, bobPhase: 1.1, boost: 0 },
        { x: artW * 0.57, y: safeH * 0.31, dir: 1, speed: 12.1, flapSpeed: 3.8, phase: 2.1, depth: 0, bobPhase: 2.4, boost: 0 },
        { x: artW * 0.54, y: safeH * 0.38, dir: 1, speed: 11.8, flapSpeed: 3.4, phase: 3.3, depth: 0, bobPhase: 0.7, boost: 0 },
        // Lower foreground coastal gulls over the horizon
        { x: artW * 0.14, y: safeH * 0.56, dir: 1, speed: 14.5, flapSpeed: 3.2, phase: 1.1, depth: 1, bobPhase: 2.0, boost: 0 },
        { x: artW * 0.80, y: safeH * 0.48, dir: -1, speed: 13.5, flapSpeed: 3.5, phase: 2.7, depth: 1, bobPhase: 4.2, boost: 0 },
    ]
    return birds
}

function drawSky(scene: Scene, actx: CanvasRenderingContext2D, t: number, life: SkyLifeState) {
    const {
        isDay,
        artW,
        hzTop,
        tileW,
        cLight,
        cMid,
        cRing,
        cRingIn,
        cCloud1,
        cCloud2,
        cCloud3,
        cOrbFill,
        cOrbWisp,
        cBirdDark,
        cBirdMid,
        cBirdLight,
        skyBase,
        skyMask,
        cloudTile,
        stars,
        skyImg,
        skyOut,
    } = scene
    if (!skyImg || !skyOut || hzTop <= 0 || tileW <= 0) return

    const shift = ((Math.floor(t * 4.5) % tileW) + tileW) % tileW
    const starTick = isDay ? 0 : Math.floor(t * 4)
    const motionTick = isDay || life.meteors.length > 0 ? Math.floor(t * 18) : starTick
    if (
        shift === scene.lastCloudShift &&
        starTick === scene.lastStarTick &&
        motionTick === scene.lastMotionTick
    ) {
        return
    }
    scene.lastCloudShift = shift
    scene.lastStarTick = starTick
    scene.lastMotionTick = motionTick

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
                    skyOut[p] = (ct === 1 || ct === 4) && (x & 1) === 0 ? cOrbWisp : skyBase[p]
                }
            }
        }
    }

    const plotClear = (pxX: number, pxY: number, col: number) => {
        if (pxX < 0 || pxY < 0 || pxX >= artW || pxY >= hzTop) return
        const p = pxY * artW + pxX
        if (skyMask[p] !== 1) return
        const sx = pxX >= shift ? pxX - shift : pxX - shift + tileW
        if (cloudTile[pxY * tileW + sx] !== 0) return
        skyOut[p] = col
    }

    // Blinking pixel stars + periodic shooting stars in Dark Mode only
    if (!isDay) {
        if (stars.length > 0) {
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i]
                const raw = 0.5 + 0.5 * Math.sin(starTick * 0.24 * s.speed + s.phase)
                const w = raw * raw

                if (s.kind === "dot") {
                    if (w < 0.16) continue
                    const col = w < 0.38 ? cMid : w < 0.65 ? cLight : w < 0.86 ? cRingIn : cRing
                    plotClear(s.x, s.y, col)
                } else {
                    if (w < 0.18) {
                        plotClear(s.x, s.y, cMid)
                    } else if (w < 0.45) {
                        plotClear(s.x, s.y, cLight)
                    } else if (w < 0.72) {
                        plotClear(s.x, s.y, cRingIn)
                        plotClear(s.x - 1, s.y, cLight)
                        plotClear(s.x + 1, s.y, cLight)
                        plotClear(s.x, s.y - 1, cLight)
                        plotClear(s.x, s.y + 1, cLight)
                    } else {
                        plotClear(s.x, s.y, cRing)
                        plotClear(s.x - 1, s.y, cRingIn)
                        plotClear(s.x + 1, s.y, cRingIn)
                        plotClear(s.x, s.y - 1, cRingIn)
                        plotClear(s.x, s.y + 1, cRingIn)
                        if (w >= 0.88) {
                            plotClear(s.x - 2, s.y, cLight)
                            plotClear(s.x + 2, s.y, cLight)
                            plotClear(s.x, s.y - 2, cLight)
                            plotClear(s.x, s.y + 2, cLight)
                        }
                    }
                }
            }
        }

        // Animated pixel shooting stars with stepped pixel tail & cloud occlusion
        for (let i = 0; i < life.meteors.length; i++) {
            const m = life.meteors[i]
            const u = Math.max(0, Math.min(1, m.age / m.duration))
            const env = u < 0.14 ? u / 0.14 : u > 0.72 ? (1 - u) / 0.28 : 1
            if (env <= 0.05) continue

            const speedMag = Math.hypot(m.vx, m.vy) || 1
            const dx = m.vx / speedMag
            const dy = m.vy / speedMag
            const hx = Math.round(m.x)
            const hy = Math.round(m.y)
            const currTail = Math.max(3, Math.round(m.tailLen * env))

            for (let step = currTail; step >= 0; step--) {
                const tx = Math.round(hx - dx * step)
                const ty = Math.round(hy - dy * step)
                const col =
                    step <= 1
                        ? cRing
                        : step <= 4
                          ? cRingIn
                          : step <= 8
                            ? cLight
                            : cMid
                plotClear(tx, ty, col)
            }

            // Head twinkle cross-glint
            if (env > 0.45 && (m.burst || (motionTick & 1) === 0)) {
                plotClear(hx - 1, hy, cRingIn)
                plotClear(hx + 1, hy, cRingIn)
                plotClear(hx, hy - 1, cRingIn)
                plotClear(hx, hy + 1, cRingIn)
            }
        }
    } else if (life.birds.length > 0) {
        // Light Mode: Flapping pixel bird flocks across varied sky depths
        const plotBird = (pxX: number, pxY: number, col: number, frontOfClouds: boolean) => {
            if (pxX < 0 || pxY < 0 || pxX >= artW || pxY >= hzTop) return
            const p = pxY * artW + pxX
            if (skyMask[p] === 0) return // Occluded behind hills & sun rim
            if (!frontOfClouds) {
                const sx = pxX >= shift ? pxX - shift : pxX - shift + tileW
                if (cloudTile[pxY * tileW + sx] !== 0) return
            }
            skyOut[p] = col
        }

        for (let i = 0; i < life.birds.length; i++) {
            const b = life.birds[i]
            const stepIdx = Math.floor(t * b.flapSpeed * (1 + b.boost * 1.4) + b.phase) & 3
            const pose = stepIdx === 3 ? 1 : stepIdx // 0: up, 1: mid, 2: down, 3: mid
            const flapBob = pose === 0 ? 1 : pose === 2 ? -1 : 0
            const bx = Math.round(b.x)
            const by = Math.round(b.y + Math.sin(t * 1.3 + b.bobPhase) * 1.2) + flapBob
            const d = b.dir

            if (b.depth === 0) {
                // Distant 5x3 silhouette bird (occluded behind clouds)
                plotBird(bx, by, cBirdMid, false)
                plotBird(bx - 1, by, cBirdMid, false)
                plotBird(bx + 1, by, cBirdMid, false)
                if (pose === 0) {
                    plotBird(bx - 2, by - 1, cBirdMid, false)
                    plotBird(bx + 2, by - 1, cBirdMid, false)
                } else if (pose === 1) {
                    plotBird(bx - 2, by, cBirdMid, false)
                    plotBird(bx + 2, by, cBirdMid, false)
                } else {
                    plotBird(bx - 2, by + 1, cBirdMid, false)
                    plotBird(bx + 2, by + 1, cBirdMid, false)
                }
            } else {
                // Closer coastal gull with crisp silhouette & white plumage highlight
                plotBird(bx - 2 * d, by, cBirdDark, true)
                plotBird(bx - d, by, cBirdDark, true)
                plotBird(bx, by, cBirdDark, true)
                plotBird(bx + d, by, cBirdDark, true)
                plotBird(bx + 2 * d, by, cBirdDark, true)

                if (pose === 0) {
                    // Wings raised in V
                    plotBird(bx - d, by - 1, cBirdDark, true)
                    plotBird(bx - 2 * d, by - 2, cBirdDark, true)
                    plotBird(bx, by - 1, cBirdLight, true)
                    plotBird(bx + d, by - 2, cBirdDark, true)
                    plotBird(bx - d, by + 1, cBirdLight, true)
                } else if (pose === 1) {
                    // Mid-glide sweep
                    plotBird(bx - d, by - 1, cBirdDark, true)
                    plotBird(bx - 3 * d, by - 1, cBirdDark, true)
                    plotBird(bx, by - 1, cBirdLight, true)
                    plotBird(bx + d, by - 1, cBirdLight, true)
                } else {
                    // Downstroke beat
                    plotBird(bx - d, by + 1, cBirdDark, true)
                    plotBird(bx - 2 * d, by + 2, cBirdDark, true)
                    plotBird(bx, by + 1, cBirdDark, true)
                    plotBird(bx + d, by + 2, cBirdDark, true)
                    plotBird(bx, by - 1, cBirdLight, true)
                }
            }
        }
    }

    actx.putImageData(skyImg, 0, 0)
}

const DAY_FISHER_PALETTE = {
    hullDark: pack("#451A03"),
    hullMid: pack("#78350F"),
    hullLight: pack("#B45309"),
    hullTrim: pack("#D97706"),
    hatRim: pack("#FDE047"),
    hatBand: pack("#CA8A04"),
    skin: pack("#FDBA74"),
    hair: pack("#292524"),
    vest: pack("#0F766E"),
    vestLight: pack("#14B8A6"),
    rodBase: pack("#92400E"),
    rodMid: pack("#D97706"),
    rodTip: pack("#FEF08A"),
    line: pack("#E2E8F0"),
    bobRed: pack("#EF4444"),
    bobWhite: pack("#FFFFFF"),
    foam: pack("#BAE6FD"),
    foamLight: pack("#F0F9FF"),
    reflDark: pack("#075985"),
    reflMid: pack("#0284C7"),
    bucket: pack("#CBD5E1"),
    bucketRim: pack("#64748B"),
    fishBody: pack("#F97316"),
    fishLight: pack("#FDBA74"),
    fishEye: pack("#0F172A"),
}

function drawDayFisherman(
    scene: Scene,
    t: number,
    adv: Adv,
    life: SkyLifeState
) {
    const { artW, artH, waterTop, out } = scene
    if (!out || artW < 40 || artH - waterTop < 20) return

    const plot = (pxX: number, pxY: number, col: number) => {
        if (pxX < 0 || pxX >= artW || pxY < waterTop || pxY >= artH) return
        out[(pxY - waterTop) * artW + pxX] = col
    }

    const P = DAY_FISHER_PALETTE
    const periodSec = Math.max(0.1, adv.periodMs / 1000)
    const omega = (2 * Math.PI) / periodSec

    // Position boat on the right-side open water facing left toward the sunlit reflection
    const baseX = Math.round(
        Math.min(artW - 14, Math.max(24, artW * 0.5 + Math.min(artW * 0.25, 0.27 * artH)))
    )
    const baseWaterY = Math.min(artH - 7, waterTop + Math.max(14, Math.round(0.11 * artH)))

    const driftX = Math.round(Math.sin(t * 0.42) * 2.4)
    const bobY = Math.round(Math.sin(omega * t * 0.52) * 0.8)
    const bx = baseX + driftX
    const by = baseWaterY + bobY

    const ca = life.catchAge
    const isCatching = ca >= 0
    const isBiting = isCatching && ca < 0.42
    const isTugging = isCatching && ca >= 0.42 && ca < 1.15

    // 1. Rippled water reflection beneath the boat & angler
    for (let dy = 1; dy <= 5; dy++) {
        const waveShift = Math.round(Math.sin(t * 2.6 + dy * 1.25) * 1.15)
        const halfW = Math.max(2, 6 - dy)
        for (let dx = -halfW; dx <= halfW; dx++) {
            if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 3) continue
            const col = dy <= 2 ? P.reflDark : P.reflMid
            plot(bx + dx + waveShift, by + dy, col)
        }
        // Subtle hat reflection shimmer at dy = 3..4
        if (dy >= 3 && dy <= 4) {
            plot(bx + waveShift, by + dy, P.reflMid)
        }
    }

    // 2. Boat back rim, prow & stern bucket
    plot(bx - 8, by - 4, P.hullDark)
    plot(bx - 7, by - 4, P.hullTrim)
    plot(bx + 6, by - 4, P.hullMid)
    plot(bx + 7, by - 4, P.hullDark)
    // Tackle bucket in the stern
    plot(bx + 4, by - 4, P.bucketRim)
    plot(bx + 5, by - 4, P.bucket)
    plot(bx + 4, by - 3, P.bucket)
    plot(bx + 5, by - 3, P.bucket)

    // 3. Seated Fisherman (angled left toward rod & bobber)
    const lean = isTugging ? 1 : 0
    // Torso / angler vest
    plot(bx + lean, by - 4, P.vest)
    plot(bx + 1 + lean, by - 4, P.vest)
    plot(bx + 2 + lean, by - 4, P.vest)
    plot(bx + lean, by - 5, P.vestLight)
    plot(bx + 1 + lean, by - 5, P.vest)
    plot(bx + 2 + lean, by - 5, P.vest)
    plot(bx + lean, by - 6, P.vestLight)
    plot(bx + 1 + lean, by - 6, P.vest)

    // Extended forearm & grip hand holding rod handle
    const handX = bx - 2 + lean
    const handY = by - 5 - (isTugging ? 1 : 0)
    plot(bx - 1 + lean, by - 5, P.vestLight)
    plot(handX, handY, P.skin)

    // Face & hair under hat brim
    plot(bx + lean, by - 7, P.skin)
    plot(bx + 1 + lean, by - 7, P.hair)
    plot(bx + 2 + lean, by - 7, P.hair)

    // Straw Sun Hat (wide brim, band, sun-lit crown)
    for (let dx = -2; dx <= 3; dx++) {
        plot(bx + dx + lean, by - 8, dx === -2 ? P.hatBand : P.hatRim)
    }
    plot(bx + lean, by - 9, P.hatBand)
    plot(bx + 1 + lean, by - 9, P.hatBand)
    plot(bx + 2 + lean, by - 9, P.hatBand)
    plot(bx + lean, by - 10, P.hatRim)
    plot(bx + 1 + lean, by - 10, P.hatRim)

    // 4. Wooden Rowboat Front Hull (overlaps fisherman's lower lap for depth)
    // Gunwale rim (dy = -3)
    plot(bx - 8, by - 3, P.hullDark)
    plot(bx - 7, by - 3, P.hullTrim)
    for (let dx = -6; dx <= 6; dx++) {
        plot(bx + dx, by - 3, dx <= -4 || dx >= 4 ? P.hullTrim : P.hullLight)
    }
    plot(bx + 7, by - 3, P.hullDark)

    // Upper plank (dy = -2)
    plot(bx - 7, by - 2, P.hullDark)
    for (let dx = -6; dx <= 5; dx++) {
        plot(bx + dx, by - 2, dx <= -3 ? P.hullLight : P.hullMid)
    }
    plot(bx + 6, by - 2, P.hullDark)

    // Lower plank (dy = -1)
    plot(bx - 6, by - 1, P.hullDark)
    for (let dx = -5; dx <= 5; dx++) {
        plot(bx + dx, by - 1, P.hullMid)
    }
    plot(bx + 6, by - 1, P.hullDark)

    // Keel / waterline base (dy = 0)
    for (let dx = -5; dx <= 5; dx++) {
        plot(bx + dx, by, P.hullDark)
    }

    // Waterline foam sparkles at bow & stern
    const foamTick = Math.floor(t * 2.2) & 1
    plot(bx - 6 - foamTick, by, P.foam)
    plot(bx + 6 + (foamTick ^ 1), by, P.foam)
    if (bobY !== 0) {
        plot(bx - 7, by + 1, P.foamLight)
        plot(bx + 7, by + 1, P.foam)
    }

    // 5. Bamboo Fishing Rod & Line
    let tipX = bx - 12
    let tipY = by - 10
    if (isBiting) {
        // Rod bends downward under bite tension
        const rodPts = [
            [-1, -1], [-2, -2], [-3, -3], [-4, -3], [-5, -3],
            [-6, -3], [-7, -2], [-8, -2], [-9, -1], [-10, 0],
        ]
        for (let i = 0; i < rodPts.length; i++) {
            const col = i < 3 ? P.rodBase : i < 7 ? P.rodMid : P.rodTip
            plot(handX + rodPts[i][0], handY + rodPts[i][1], col)
        }
        tipX = handX - 10
        tipY = handY
    } else if (isTugging) {
        // Angler yanks rod high to pull the fish out of the water
        const rodPts = [
            [-1, -1], [-2, -2], [-3, -3], [-4, -4], [-5, -5],
            [-6, -5], [-7, -6], [-8, -6],
        ]
        for (let i = 0; i < rodPts.length; i++) {
            const col = i < 3 ? P.rodBase : i < 6 ? P.rodMid : P.rodTip
            plot(handX + rodPts[i][0], handY + rodPts[i][1], col)
        }
        tipX = handX - 8
        tipY = handY - 6
    } else {
        // Relaxed curved rod arch
        const rodPts = [
            [-1, -1], [-2, -2], [-3, -3], [-4, -3], [-5, -4],
            [-6, -4], [-7, -5], [-8, -5], [-9, -5], [-10, -5],
        ]
        for (let i = 0; i < rodPts.length; i++) {
            const col = i < 3 ? P.rodBase : i < 7 ? P.rodMid : P.rodTip
            plot(handX + rodPts[i][0], handY + rodPts[i][1], col)
        }
        tipX = handX - 10
        tipY = handY - 5
    }

    const bobberX = bx - 13
    const bobWave = Math.round(Math.sin(omega * t * 0.65 - 1.1) * 0.6)
    const bobberY = baseWaterY + bobWave + (isBiting ? 1 : 0)

    // Fishing line connecting rod tip to bobber (or leaping fish during tug)
    if (!isCatching || ca < 0.42 || ca >= 1.18) {
        const steps = Math.max(1, bobberY - tipY)
        for (let s = 1; s < steps; s++) {
            const lx = Math.round(tipX + ((bobberX - tipX) * s) / steps)
            const ly = tipY + s
            plot(lx, ly, P.line)
        }
        // Bobber (red float + white tip) & ripple ring
        plot(bobberX, bobberY - 1, P.bobRed)
        plot(bobberX, bobberY, P.bobWhite)

        const ripplePhase = Math.floor(t * 2.8) % 3
        const rOff = 1 + ripplePhase
        plot(bobberX - rOff, baseWaterY + bobWave, P.foam)
        plot(bobberX + rOff, baseWaterY + bobWave, P.foam)
    }

    // 6. Bite Splash & Leaping Pixel Fish Catch Sequence
    if (isCatching) {
        // Splash droplets on water when fish strikes & jumps
        if (ca < 0.55) {
            const burst = Math.sin((ca / 0.55) * Math.PI)
            const h = Math.max(1, Math.round(burst * 3))
            plot(bobberX - 2, baseWaterY - 1, P.foamLight)
            plot(bobberX + 2, baseWaterY - 1, P.foamLight)
            plot(bobberX - 1, baseWaterY - h, P.foam)
            plot(bobberX + 1, baseWaterY - h, P.foam)
            if (h >= 2) plot(bobberX, baseWaterY - h - 1, P.foamLight)
        }

        // Parabolic fish arc from bobber right into the boat
        if (ca >= 0.34 && ca <= 1.12) {
            const u = (ca - 0.34) / (1.12 - 0.34)
            const fx = Math.round(bobberX + (bx - 2 - bobberX) * u)
            const fy = Math.round(baseWaterY - Math.sin(u * Math.PI) * 9 - u * 2)
            // Tight line tracking the hooked fish
            const lineSteps = Math.max(1, Math.max(Math.abs(fx - tipX), Math.abs(fy - tipY)))
            for (let s = 1; s < lineSteps; s++) {
                const lx = Math.round(tipX + ((fx - tipX) * s) / lineSteps)
                const ly = Math.round(tipY + ((fy - tipY) * s) / lineSteps)
                plot(lx, ly, P.line)
            }
            // Pixel fish sprite (coral orange body, pale belly, eye, tail fin)
            plot(fx, fy, P.fishBody)
            plot(fx + 1, fy, P.fishEye)
            plot(fx - 1, fy, P.fishBody)
            plot(fx, fy + 1, P.fishLight)
            plot(fx - 2, fy - 1, P.fishBody)
            plot(fx - 2, fy + 1, P.fishBody)
        }

        // Catch sparkle above the boat once landed
        if (ca > 1.12 && ca < 1.52) {
            const gx = bx - 2
            const gy = by - 7
            plot(gx, gy, P.foamLight)
            plot(gx - 1, gy, P.hatRim)
            plot(gx + 1, gy, P.hatRim)
            plot(gx, gy - 1, P.hatRim)
            plot(gx, gy + 1, P.hatRim)
        }
    }
}

function drawWater(
    scene: Scene,
    actx: CanvasRenderingContext2D,
    t: number,
    adv: Adv,
    ripple: number,
    ptr: { x: number; over: number; down: number },
    life: SkyLifeState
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
    if (scene.isDay) {
        drawDayFisherman(scene, t, adv, life)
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
        variant = "normal",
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
        variant,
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

        const skyLife: SkyLifeState = {
            isDay: liveRef.current.mode === "day",
            artW: 0,
            hzTop: 0,
            meteors: [],
            nextMeteorIn: 1.4,
            birds: [],
            nextCatchIn: 5.0,
            catchAge: -1,
        }

        const spawnMeteor = (originX?: number, originY?: number, burst = false) => {
            if (!scene || scene.isDay || skyLife.meteors.length >= 6) return
            const dir = Math.random() < 0.5 ? 1 : -1
            const sx =
                originX !== undefined
                    ? originX
                    : (0.08 + Math.random() * 0.84) * scene.artW
            const sy =
                originY !== undefined
                    ? Math.max(3, Math.min(scene.hzTop * 0.55, originY))
                    : Math.max(3, (0.04 + Math.random() * 0.34) * scene.hzTop)
            skyLife.meteors.push({
                x: sx,
                y: sy,
                vx: dir * (58 + Math.random() * 44),
                vy: 20 + Math.random() * 18,
                age: 0,
                duration: burst ? 0.82 : 0.55 + Math.random() * 0.35,
                tailLen: burst ? 14 : 9 + Math.floor(Math.random() * 6),
                burst,
            })
        }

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
            if (!scene) return
            const rect = root.getBoundingClientRect()
            const rx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / Math.max(1, rect.width)))
            const ry = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / Math.max(1, rect.height)))
            const cx = rx * scene.artW
            const cy = ry * scene.artH
            if (!scene.isDay) {
                spawnMeteor(cx, Math.min(scene.hzTop * 0.45, cy), true)
            } else {
                if (cy >= scene.waterTop && skyLife.catchAge < 0) {
                    skyLife.catchAge = 0
                }
                // Startle existing birds with a brief speed/flap burst & add a bonus coastal gull if room
                for (let i = 0; i < skyLife.birds.length; i++) {
                    skyLife.birds[i].boost = 1.0
                }
                if (skyLife.birds.length < 12) {
                    const dir: 1 | -1 = rx < 0.5 ? 1 : -1
                    skyLife.birds.push({
                        x: cx,
                        y: Math.max(6, Math.min(scene.hzTop - 8, cy)),
                        dir,
                        speed: 18,
                        flapSpeed: 4.5,
                        phase: Math.random() * Math.PI * 2,
                        depth: 1,
                        bobPhase: Math.random() * Math.PI * 2,
                        boost: 1.0,
                        ephemeral: true,
                    })
                }
            }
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

            const speedScale = Math.max(0, live.speed)
            const realDt = dt * (speedScale / 100)
            t += (dt * speedScale) / 50
            const ease = Math.min(1, dt * 5)
            ptr.over += (ptr.overT - ptr.over) * ease
            ptr.down += (ptr.downT - ptr.down) * ease

            const cell = Math.max(2, Math.round(live.pixelSize))
            const artW = Math.ceil(W / cell)
            const artH = Math.ceil(H / cell)
            const sig = JSON.stringify([
                live.mode, live.variant, artW, artH, cell, live.size, live.background, live.baseColor, live.ringColor,
                adv.horizonY, adv.moonY, adv.moonX, adv.reflectionY, adv.reflectionStretch,
                adv.ringTop, adv.ringInnerColor, adv.deepColor, adv.lightColor,
                adv.glitterDensity, adv.glitterTop, adv.glitterBand, adv.dashLength,
                adv.cloudAmount, adv.skyTexture, adv.waterTexture, adv.sheen,
                adv.starCount, adv.seed,
            ])
            if (!scene || scene.sig !== sig) {
                scene = bakeScene(art, actx, artW, artH, cell, live, adv, sig)
            }

            // Update sky life state (shooting stars in night mode, birds + fisherman in day mode)
            if (skyLife.isDay !== scene.isDay) {
                skyLife.isDay = scene.isDay
                skyLife.meteors = []
                skyLife.birds = scene.isDay ? seedDayBirds(scene.artW, scene.hzTop) : []
                skyLife.nextMeteorIn = 1.2
                skyLife.nextCatchIn = 5.0
                skyLife.catchAge = -1
            }
            if (scene.isDay && (skyLife.birds.length === 0 || skyLife.artW !== scene.artW || skyLife.hzTop !== scene.hzTop)) {
                if (skyLife.birds.length === 0) {
                    skyLife.birds = seedDayBirds(scene.artW, scene.hzTop)
                } else {
                    const sx = scene.artW / Math.max(1, skyLife.artW)
                    const sy = scene.hzTop / Math.max(1, skyLife.hzTop)
                    for (let i = 0; i < skyLife.birds.length; i++) {
                        skyLife.birds[i].x *= sx
                        skyLife.birds[i].y = Math.max(5, Math.min(scene.hzTop - 6, skyLife.birds[i].y * sy))
                    }
                }
            }
            skyLife.artW = scene.artW
            skyLife.hzTop = scene.hzTop

            if (!scene.isDay) {
                skyLife.nextMeteorIn -= realDt
                if (skyLife.nextMeteorIn <= 0) {
                    spawnMeteor()
                    skyLife.nextMeteorIn = 2.8 + Math.random() * 4.2
                }
                for (let i = skyLife.meteors.length - 1; i >= 0; i--) {
                    const m = skyLife.meteors[i]
                    m.age += realDt
                    m.x += m.vx * realDt
                    m.y += m.vy * realDt
                    if (m.age >= m.duration || m.y > scene.hzTop + 12) {
                        skyLife.meteors.splice(i, 1)
                    }
                }
            } else {
                for (let i = skyLife.birds.length - 1; i >= 0; i--) {
                    const b = skyLife.birds[i]
                    b.boost = Math.max(0, b.boost - realDt * 0.85)
                    const effSpeed = b.speed * (1 + b.boost * 1.15)
                    b.x += b.dir * effSpeed * realDt
                    if (b.ephemeral && (b.x < -14 || b.x > scene.artW + 14)) {
                        skyLife.birds.splice(i, 1)
                        continue
                    }
                    if (b.dir === 1 && b.x > scene.artW + 10) b.x = -10
                    else if (b.dir === -1 && b.x < -10) b.x = scene.artW + 10
                }
                if (skyLife.catchAge >= 0) {
                    skyLife.catchAge += realDt
                    if (skyLife.catchAge >= 1.56) {
                        skyLife.catchAge = -1
                        skyLife.nextCatchIn = 8 + Math.random() * 6
                    }
                } else {
                    skyLife.nextCatchIn -= realDt
                    if (skyLife.nextCatchIn <= 0) {
                        skyLife.catchAge = 0
                    }
                }
            }

            drawSky(scene, actx, t, skyLife)
            drawWater(scene, actx, t, adv, live.ripple, ptr, skyLife)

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

