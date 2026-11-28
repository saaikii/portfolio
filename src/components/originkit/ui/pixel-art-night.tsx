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

type KrakenMode = "idle" | "peek" | "tentacles" | "lurk" | "rise" | "slam"

type FlyerPhase = "enter" | "idle" | "dive" | "hover" | "circle" | "exit" | "absent"

type KrakenBubble = {
    x: number
    y: number
    vy: number
    wobblePhase: number
    wobbleFreq: number
    wobbleAmp: number
    age: number
    life: number
    size: 1 | 2 | 3
}

type SkyLifeState = {
    isDay: boolean
    isBlood: boolean
    artW: number
    hzTop: number
    meteors: ShootingStar[]
    nextMeteorIn: number
    birds: PixelBird[]
    nextCatchIn: number
    catchAge: number
    krakenMode: KrakenMode
    krakenAge: number
    krakenDur: number
    krakenCycleIdx: number
    krakenNormX: number
    krakenTargetX: number
    krakenNormY: number
    krakenTargetY: number
    krakenBubbles: KrakenBubble[]
    krakenBubblePulseIn: number
    flyerPhase: FlyerPhase
    flyerAge: number
    flyerDur: number
    flyerX: number
    flyerY: number
    flyerPrevX: number
    flyerPrevY: number
    flyerStartX: number
    flyerStartY: number
    flyerTargetX: number
    flyerTargetY: number
    flyerDir: 1 | -1
    flyerStep: number
    cloakTrail: number
    cloakTrailVel: number
    cloakLift: number
    cloakLiftVel: number
}

type Scene = {
    sig: string
    isDay: boolean
    isBlood: boolean
    artW: number
    artH: number
    hzTop: number
    waterTop: number
    rows: number
    hzRows: number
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
    skyClean: Uint32Array | null
    hzImg: ImageData | null
    hzOut: Uint32Array | null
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
    const skyOut = skyImg ? new Uint32Array(skyImg.data.buffer) : null
    const skyClean = skyOut ? new Uint32Array(skyOut.length) : null
    const hzRows = Math.max(0, waterTop - hzTop)
    const hzImg = hzRows > 0 ? actx.createImageData(artW, hzRows) : null
    const hzOut = hzImg ? new Uint32Array(hzImg.data.buffer) : null
    const wimg = rows > 0 ? actx.createImageData(artW, rows) : null
    return {
        sig,
        isDay,
        isBlood,
        artW,
        artH,
        hzTop,
        waterTop,
        rows,
        hzRows,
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
        skyClean,
        hzImg,
        hzOut,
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

    if (scene.skyClean) {
        scene.skyClean.set(skyOut)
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

const BLOOD_KRAKEN_PALETTE = {
    outline: pack("#120104"),
    bodyDark: pack("#3B0712"),
    bodyMid: pack("#6B0F1F"),
    bodyLight: pack("#9F1239"),
    bodySpot: pack("#E11D48"),
    sucker: pack("#FDA4AF"),
    suckerDim: pack("#FB7185"),
    eyeGlow: pack("#EF4444"),
    eyeBright: pack("#FEF08A"),
    foamDark: pack("#881337"),
    foamMid: pack("#E11D48"),
    foamLight: pack("#FDA4AF"),
    bubbleShine: pack("#FFF1F2"),
    reflDark: pack("#1A0206"),
    reflMid: pack("#450A14"),
}

const KRAKEN_SEQUENCE: ReadonlyArray<{ mode: KrakenMode; dur: number }> = [
    { mode: "peek", dur: 5.2 },
    { mode: "idle", dur: 8.5 },
    { mode: "tentacles", dur: 5.8 },
    { mode: "idle", dur: 9.5 },
    { mode: "lurk", dur: 4.4 },
    { mode: "rise", dur: 6.2 },
    { mode: "idle", dur: 9.0 },
    { mode: "slam", dur: 3.2 },
]

function easeOutCubic(x: number): number {
    const t = Math.max(0, Math.min(1, x))
    return 1 - Math.pow(1 - t, 3)
}

function getKrakenMetrics(artW: number, artH: number, waterTop: number, normX: number, normY: number) {
    const baseScale =
        artW < 150
            ? Math.max(0.92, Math.min(1.12, artW / 96))
            : Math.min(1.65, Math.max(1.15, Math.min(artW / 215, artH / 145)))
    const cy = Math.max(0, Math.min(1, normY))
    const cx = Math.max(0, Math.min(1, normX))
    // Subtle perspective scale boost when roaming closer to the viewer
    const scale = baseScale * (0.90 + cy * 0.18)
    const marginX = Math.round(28 * scale)
    const minX = Math.min(artW * 0.5, marginX)
    const maxX = Math.max(minX, artW - marginX)
    const kx = Math.round(minX + (maxX - minX) * cx)
    const minWaterY = waterTop + Math.max(22, Math.round(0.18 * artH))
    const maxWaterY = Math.max(minWaterY, artH - 12)
    const baseWaterY = Math.round(minWaterY + (maxWaterY - minWaterY) * cy)
    return { kx, minX, maxX, minWaterY, maxWaterY, baseWaterY, scale }
}

function getKrakenTentacleAnchors(mode: KrakenMode, scale: number): Array<{ dx: number; maxH: number }> {
    if (mode === "idle") {
        return [
            { dx: Math.round(-12 * scale), maxH: Math.round(8 * scale) },
            { dx: Math.round(0), maxH: Math.round(6 * scale) },
            { dx: Math.round(13 * scale), maxH: Math.round(8 * scale) },
        ]
    }
    if (mode === "peek") {
        return [
            { dx: Math.round(-18 * scale), maxH: Math.round(14 * scale) },
            { dx: Math.round(18 * scale), maxH: Math.round(13 * scale) },
        ]
    }
    if (mode === "tentacles") {
        return [
            { dx: Math.round(-25 * scale), maxH: Math.round(27 * scale) },
            { dx: Math.round(-13 * scale), maxH: Math.round(37 * scale) },
            { dx: Math.round(0 * scale), maxH: Math.round(33 * scale) },
            { dx: Math.round(14 * scale), maxH: Math.round(41 * scale) },
            { dx: Math.round(26 * scale), maxH: Math.round(26 * scale) },
        ]
    }
    if (mode === "rise") {
        return [
            { dx: Math.round(-26 * scale), maxH: Math.round(43 * scale) },
            { dx: Math.round(-15 * scale), maxH: Math.round(31 * scale) },
            { dx: Math.round(15 * scale), maxH: Math.round(32 * scale) },
            { dx: Math.round(26 * scale), maxH: Math.round(42 * scale) },
        ]
    }
    if (mode === "slam") {
        return [
            { dx: Math.round(-16 * scale), maxH: Math.round(41 * scale) },
            { dx: Math.round(18 * scale), maxH: Math.round(16 * scale) },
        ]
    }
    return [{ dx: 0, maxH: Math.round(15 * scale) }]
}

function spawnKrakenBubbleBurst(
    life: SkyLifeState,
    artW: number,
    artH: number,
    waterTop: number,
    count: number,
    forceSlamSpray = false
) {
    if (life.krakenBubbles.length >= 64) return
    const { kx, baseWaterY, scale } = getKrakenMetrics(artW, artH, waterTop, life.krakenNormX, life.krakenNormY)
    const anchors = getKrakenTentacleAnchors(life.krakenMode, scale)
    const room = 64 - life.krakenBubbles.length
    const n = Math.min(count, room)
    for (let i = 0; i < n; i++) {
        const a = anchors[i % anchors.length]
        const riseRatio = Math.random()
        const fromShaft = riseRatio > 0.48 && !forceSlamSpray && life.krakenMode !== "idle"
        const spawnX =
            kx +
            a.dx +
            (Math.random() - 0.5) * (forceSlamSpray ? 14 * scale : 6 * scale)
        const spawnY = fromShaft
            ? baseWaterY - Math.random() * Math.max(6, a.maxH * 0.55)
            : baseWaterY + 1 + Math.random() * 5
        const sizeRoll = Math.random()
        const size: 1 | 2 | 3 = sizeRoll < 0.42 ? 1 : sizeRoll < 0.82 ? 2 : 3
        life.krakenBubbles.push({
            x: spawnX,
            y: spawnY,
            vy: (10 + Math.random() * 14) * (0.8 + scale * 0.25),
            wobblePhase: Math.random() * Math.PI * 2,
            wobbleFreq: 3.2 + Math.random() * 3.0,
            wobbleAmp: 2.2 + Math.random() * 3.8,
            age: 0,
            life: 1.2 + Math.random() * 1.4,
            size,
        })
    }
}

const SKY_CREATURE_PALETTE = {
    core: pack("#050001"),
    fold: pack("#180207"),
    trim: pack("#3A0612"),
    rim: pack("#640C1E"),
    eye: pack("#EF4444"),
}

function resetFlyerCloak(life: SkyLifeState) {
    const d = life.flyerDir
    life.flyerPrevX = life.flyerX
    life.flyerPrevY = life.flyerY
    life.cloakTrail = -d * 3.8
    life.cloakTrailVel = 0
    life.cloakLift = 0
    life.cloakLiftVel = 0
}

function stepCloakPhysics(life: SkyLifeState, dt: number, t: number) {
    if (dt <= 0) return
    const safeDt = Math.min(0.05, dt)
    const d = life.flyerDir
    const vx = (life.flyerX - life.flyerPrevX) / safeDt
    const vy = (life.flyerY - life.flyerPrevY) / safeDt
    const horizSpeed = Math.abs(vx)
    const isDive = life.flyerPhase === "dive" && life.flyerAge / Math.max(0.5, life.flyerDur) < 0.78

    // Aerodynamic target lag & hem flare driven directly by flight velocity + soft sky breeze
    const gust = Math.sin(t * 2.1) * 1.05 + Math.cos(t * 3.4) * 0.65
    const baseTrail = isDive
        ? -d * 11.0
        : -vx * 0.18 - d * (3.6 + Math.min(4.8, horizSpeed * 0.11) + gust)
    const targetTrail = Math.max(-13.0, Math.min(13.0, baseTrail))

    const baseLift = isDive
        ? -3.4 + Math.sin(t * 5.2) * 0.45
        : -vy * 0.11 - Math.min(1.8, horizSpeed * 0.05) + Math.sin(t * 2.7) * 0.45
    const targetLift = Math.max(-4.5, Math.min(2.2, baseLift))

    // Critically damped 2nd-order spring integration in uniform substeps (zero jitter or explosion)
    const substeps = Math.max(1, Math.ceil(safeDt / (1 / 60)))
    const h = safeDt / substeps
    const kTrail = 32
    const cTrail = 10.0
    const kLift = 26
    const cLift = 8.8

    for (let s = 0; s < substeps; s++) {
        const aTrail = (targetTrail - life.cloakTrail) * kTrail - life.cloakTrailVel * cTrail
        life.cloakTrailVel += aTrail * h
        life.cloakTrail += life.cloakTrailVel * h

        const aLift = (targetLift - life.cloakLift) * kLift - life.cloakLiftVel * cLift
        life.cloakLiftVel += aLift * h
        life.cloakLift += life.cloakLiftVel * h
    }
}

function drawBloodSkyCreature(
    scene: Scene,
    t: number,
    life: SkyLifeState
) {
    const { artW, hzTop, skyOut, skyMask } = scene
    if (!skyOut || hzTop < 26 || life.flyerPhase === "absent") return

    const C = SKY_CREATURE_PALETTE
    const plotPx = (pxX: number, pxY: number, col: number) => {
        if (pxX < 0 || pxX >= artW || pxY < 0 || pxY >= hzTop) return
        const p = pxY * artW + pxX
        // Occlude behind distant coastal hills at left/right margins; never clip on Blood Moon rim
        const atSideHill = pxX < artW * 0.09 || pxX > artW * 0.91
        if (atSideHill && skyMask[p] === 0 && pxY >= hzTop - 7) return
        skyOut[p] = col
    }

    const phase = life.flyerPhase
    const bx = Math.round(life.flyerX)
    const by = Math.round(life.flyerY)
    const d = life.flyerDir
    const isDive = phase === "dive" && life.flyerAge / Math.max(0.5, life.flyerDur) < 0.78
    const hairFlutter = Math.sin(t * 4.8) > 0.2 ? 1 : 0

    // 1. Physics-Driven Layered Full-Body Cloak (drawn first behind torso, with cloth fold ribs & tattered tips)
    const cloakLen = isDive ? 9.4 : 14.0
    const startY = isDive ? by - 4.0 : by - 6.0
    const trail = life.cloakTrail
    const lift = life.cloakLift
    const steps = 34

    for (let s = 0; s <= steps; s++) {
        const u = s / steps
        const wave = Math.sin(t * 4.2 - u * 3.8) * (0.6 + u * 1.45)
        const hemNotch = u > 0.82 ? Math.sin(u * 22 + t * 3.2) * 0.6 : 0
        const yFloat = startY + u * cloakLen + lift * (u * u) + hemNotch

        // Inner boundary stays strictly anchored along the back spine of the rigid body
        const innerOffset = isDive
            ? -d * (0.5 + u * 4.4)
            : -d * (0.4 + u * 0.35)
        const innerX = bx + innerOffset

        // Outer edge flows smoothly behind using spring lag + travelling wind wave
        const desiredOuterX =
            bx -
            d * (2.6 + u * 2.1) +
            trail * Math.pow(u, 1.12) -
            d * wave

        const minGarmentWidth = 1.8 + u * 2.5
        const relBack = (innerX - desiredOuterX) * d
        const outerX =
            relBack < minGarmentWidth ? innerX - d * minGarmentWidth : desiredOuterX

        const py = Math.round(yFloat)
        const x0 = Math.round(Math.min(innerX, outerX))
        const x1 = Math.round(Math.max(innerX, outerX))
        for (let px = x0; px <= x1; px++) {
            plotPx(px, py, C.core)
            if (u > 0.3 && Math.abs(lift) > 0.7) {
                plotPx(px, py + 1, C.core)
            }
        }

        // Dynamic dark-crimson fabric fold pleats & moonlit outer cloak rim
        if (u > 0.08 && u < 0.96) {
            const outerPx = Math.round(outerX)
            const pleat1 = Math.round(innerX + (outerX - innerX) * (0.42 + Math.sin(t * 3.6 - u * 3.0) * 0.08))
            const pleat2 = Math.round(innerX + (outerX - innerX) * 0.74)
            plotPx(pleat1, py, C.fold)
            if (u > 0.24) plotPx(pleat2, py, C.fold)
            // Subtle moonlit crimson rim along the wind-billowed outer silhouette edge
            plotPx(outerPx, py, wave > 0.25 && u > 0.2 ? C.rim : C.trim)
        }
    }

    // Ragged twin swallowtail cloak tips trailing dynamically from the bottom hem
    const hemY = startY + cloakLen + lift
    const outerHemX = bx - d * 4.7 + trail - d * Math.sin(t * 4.2 - 3.8) * 1.8
    const midHemX = (bx - d * 0.8 + outerHemX) * 0.5
    const tipWaveA = Math.round(Math.sin(t * 5.1) * 0.8)
    const tipWaveB = Math.round(Math.cos(t * 4.4) * 0.8)
    for (let k = 1; k <= 3; k++) {
        const txA = Math.round(outerHemX - d * (k * 0.65))
        const tyA = Math.round(hemY + k * 0.6 + tipWaveA * 0.4)
        plotPx(txA, tyA, k === 3 ? C.trim : C.core)
        if (k <= 2) {
            const txB = Math.round(midHemX - d * (k * 0.4))
            const tyB = Math.round(hemY + k * 0.55 + tipWaveB * 0.4)
            plotPx(txB, tyB, k === 2 ? C.fold : C.core)
        }
    }

    // 2. Rigid Detailed Unhooded Humanoid Silhouette (swept hair, high collar, contoured cloak body & eye glint)
    if (isDive) {
        // Sleek forward-pitched human swoop posture with windswept hair & flared collar
        const divePts: ReadonlyArray<[number, number, number]> = [
            // Unhooded head pitched forward facing d + windswept dark locks
            [3, -8, C.rim], [4, -8, C.trim],
            [2, -7, C.core], [3, -7, C.core], [4, -7, C.core], [5, -7, C.core],
            [1, -7, C.trim], [0 - hairFlutter, -7, C.fold],
            [2, -6, C.core], [3, -6, C.core], [4, -6, C.core], [5, -6, C.core], [6, -6, C.core],
            [3, -5, C.core], [4, -5, C.core], [5, -5, C.core],
            // Piercing crimson eye
            [5, -6, C.eye],
            // Flared swept collar + moonlit top edge
            [1, -6, C.rim], [0, -6, C.trim],
            [1, -5, C.core], [2, -5, C.core], [0, -5, C.fold],
            // Broad angled shoulders & draped chest
            [-1, -4, C.trim], [0, -4, C.core], [1, -4, C.core], [2, -4, C.core], [3, -4, C.core],
            [-2, -3, C.core], [-1, -3, C.core], [0, -3, C.fold], [1, -3, C.core], [2, -3, C.core], [3, -3, C.trim],
            [-3, -2, C.core], [-2, -2, C.core], [-1, -2, C.fold], [0, -2, C.core], [1, -2, C.core], [2, -2, C.core],
            [-3, -1, C.core], [-2, -1, C.core], [-1, -1, C.core], [0, -1, C.fold], [1, -1, C.core],
            [-4, 0, C.core], [-3, 0, C.core], [-2, 0, C.core], [-1, 0, C.fold], [0, 0, C.core],
            // Covered legs held straight along swoop trajectory
            [-5, 1, C.core], [-4, 1, C.core], [-3, 1, C.fold], [-2, 1, C.core], [-1, 1, C.core],
            [-6, 2, C.core], [-5, 2, C.core], [-4, 2, C.core], [-3, 2, C.core],
            [-7, 3, C.trim], [-6, 3, C.core], [-5, 3, C.core], [-4, 3, C.core],
            [-7, 4, C.fold], [-6, 4, C.core],
        ]
        for (let i = 0; i < divePts.length; i++) {
            plotPx(bx + divePts[i][0] * d, by + divePts[i][1], divePts[i][2])
        }
    } else {
        const movingFast = phase === "enter" || phase === "exit" || phase === "circle"
        const lean = movingFast ? 1 : 0
        const uprightPts: ReadonlyArray<[number, number, number]> = [
            // Swept-back hair crown & locks fluttering subtly in night breeze (unhooded)
            [0 + lean, -11, C.rim], [1 + lean, -11, C.trim],
            [-2 + lean - hairFlutter, -10, C.trim], [-1 + lean, -10, C.core], [0 + lean, -10, C.core], [1 + lean, -10, C.core], [2 + lean, -10, C.core],
            [-2 + lean, -9, C.fold], [-1 + lean, -9, C.core], [0 + lean, -9, C.core], [1 + lean, -9, C.core], [2 + lean, -9, C.core], [3 + lean, -9, C.core],
            [-1 + lean, -8, C.core], [0 + lean, -8, C.core], [1 + lean, -8, C.core], [2 + lean, -8, C.core],
            // Piercing 1px crimson eye facing direction d
            [2 + lean, -9, C.eye],

            // High sculpted cloak collar framing the jawline (no skinny neck!)
            [-2, -8, C.rim], [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.fold], [1, -7, C.core], [2, -7, C.trim],

            // Broad draped cloak shoulders with moonlit rim crease
            [-3, -6, C.rim], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.core], [1, -6, C.fold], [2, -6, C.core], [3, -6, C.trim],
            [-3, -5, C.core], [-2, -5, C.core], [-1, -5, C.fold], [0, -5, C.core], [1, -5, C.fold], [2, -5, C.core], [3, -5, C.core],

            // Rigid cloaked upper chest, tucked arm fold & chest seam
            [-2, -4, C.core], [-1, -4, C.core], [0, -4, C.fold], [1, -4, C.trim], [2, -4, C.core], [3, -4, C.trim],
            [-2, -3, C.core], [-1, -3, C.fold], [0, -3, C.core], [1, -3, C.fold], [2, -3, C.core], [3, -3, C.core],
            [-2, -2, C.core], [-1, -2, C.core], [0, -2, C.fold], [1, -2, C.core], [2, -2, C.core],
            [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
            [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

            // Full draped lower cloak over suspended human legs with front pleat highlight
            [-2, 1, C.core], [-1, 1, C.core], [0, 1, C.fold], [1, 1, C.core], [2, 1, C.core],
            [-2, 2, C.core], [-1, 2, C.fold], [0, 2, C.core], [1, 2, C.trim], [2, 2, C.core],
            [-1, 3, C.core], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core],
            [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
            [-1, 5, C.core], [0, 5, C.core], [1, 5, C.fold], [2, 5, C.trim],
            [-1, 6, C.core], [0, 6, C.fold], [1, 6, C.core],
            [0, 7, C.core], [1, 7, C.trim],
            [0, 8, C.fold],
        ]
        for (let i = 0; i < uprightPts.length; i++) {
            plotPx(bx + uprightPts[i][0] * d, by + uprightPts[i][1], uprightPts[i][2])
        }
    }

    // 3. Subtle Shadow Mist Motes Drifting Gently Beneath the Levitating Cloak Hem
    for (let m = 0; m < 3; m++) {
        const mPhase = (t * 0.95 + m * 0.34) % 1
        const mx = Math.round(bx - d * (1 + m * 1.8) + Math.sin(t * 2.2 + m * 2.1) * 1.4)
        const my = Math.round((isDive ? by + 4 : by + 8) + mPhase * 4.5)
        plotPx(mx, my, mPhase < 0.45 ? C.trim : C.fold)
    }
}

function drawBloodKraken(
    scene: Scene,
    actx: CanvasRenderingContext2D,
    t: number,
    adv: Adv,
    life: SkyLifeState
) {
    const { artW, artH, hzTop, waterTop, skyBase, skyImg, skyOut, skyClean, hzRows, hzImg, hzOut, out } = scene
    if (!out || artW < 42 || artH - waterTop < 22) return

    // Restore clean sky & horizon bands so sky creature + colossal sprites leave zero trails
    if (skyOut && skyClean) {
        skyOut.set(skyClean)
    }
    if (hzOut && hzRows > 0) {
        hzOut.set(skyBase.subarray(hzTop * artW, waterTop * artW))
    }

    // Draw mysterious dark silhouette flying creature in the Blood Moon sky behind any towering Kraken tips
    drawBloodSkyCreature(scene, t, life)

    const plot = (pxX: number, pxY: number, col: number) => {
        if (pxX < 0 || pxX >= artW || pxY < 0 || pxY >= artH) return
        if (pxY >= waterTop) {
            out[(pxY - waterTop) * artW + pxX] = col
        } else if (pxY >= hzTop) {
            if (hzOut) hzOut[(pxY - hzTop) * artW + pxX] = col
        } else if (skyOut) {
            skyOut[pxY * artW + pxX] = col
        }
    }

    const P = BLOOD_KRAKEN_PALETTE
    const periodSec = Math.max(0.1, adv.periodMs / 1000)
    const omega = (2 * Math.PI) / periodSec

    const { kx, baseWaterY, scale } = getKrakenMetrics(artW, artH, waterTop, life.krakenNormX, life.krakenNormY)
    const swell = Math.round(Math.sin(omega * t * 0.45) * 0.7)
    const waterY = baseWaterY + swell

    const mode = life.krakenMode
    const dur = Math.max(0.5, life.krakenDur)
    const u = Math.max(0, Math.min(1, life.krakenAge / dur))

    const drawWaterlineFoam = (cx: number, cy: number, span: number, intensity = 1) => {
        for (let dx = -span; dx <= span; dx++) {
            const waveBit = (dx + Math.floor(t * 3)) & 3
            if (waveBit === 0 && Math.abs(dx) > 2) continue
            const col =
                intensity > 0.7 && Math.abs(dx) % 3 === 0
                    ? P.foamLight
                    : waveBit === 1
                      ? P.foamMid
                      : P.foamDark
            plot(cx + dx, cy, col)
            if (Math.abs(dx) < span - 1 && (dx & 1) === 0) {
                plot(cx + dx, cy + 1, P.reflDark)
            }
        }
    }

    const drawSplash = (sx: number, sy: number, prog: number, spread = 6) => {
        if (prog <= 0 || prog >= 1) return
        const arc = Math.sin(prog * Math.PI)
        const h = Math.max(2, Math.round(arc * 7 * scale))
        plot(sx - spread, sy - 1, P.foamLight)
        plot(sx + spread, sy - 1, P.foamLight)
        plot(sx - Math.max(1, spread - 3), sy - h, P.foamMid)
        plot(sx + Math.max(1, spread - 3), sy - h, P.foamMid)
        plot(sx, sy - Math.max(2, h - 1), P.foamLight)
        if (h >= 4) {
            plot(sx - 2, sy - h + 1, P.foamLight)
            plot(sx + 2, sy - h + 1, P.foamLight)
            plot(sx - 1, sy - h - 1, P.bubbleShine)
            plot(sx + 1, sy - h - 1, P.bubbleShine)
        }
        const ring = 3 + Math.floor(prog * 7 * scale)
        plot(sx - ring, sy, P.foamMid)
        plot(sx + ring, sy, P.foamMid)
        plot(sx - ring - 1, sy + 1, P.foamDark)
        plot(sx + ring + 1, sy + 1, P.foamDark)
    }

    const drawTentacle = (
        anchorX: number,
        anchorY: number,
        len: number,
        bendAmp: number,
        freq: number,
        phase: number,
        curlSign: 1 | -1,
        thickTier: 1 | 2
    ) => {
        const wholeLen = Math.round(len)
        if (wholeLen <= 0) return

        // Deep shadowed reflection under titanic tentacle root
        const reflSpan = thickTier === 2 ? 4 : 3
        for (let dy = 1; dy <= 5; dy++) {
            const rShift = Math.round(Math.sin(t * 2.5 + dy + phase) * 1.1)
            for (let rx = -Math.max(1, reflSpan - Math.floor(dy / 2)); rx <= Math.max(1, reflSpan - Math.floor(dy / 2)); rx++) {
                plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
            }
        }

        const baseHalf = thickTier === 2 ? Math.max(2, Math.round(2.5 * scale)) : Math.max(1, Math.round(1.6 * scale))

        for (let s = 0; s <= wholeLen; s++) {
            const frac = s / Math.max(1, wholeLen)
            const wave =
                curlSign * bendAmp * Math.sin(frac * 2.25 + phase * 0.4) +
                Math.sin(t * freq + phase - frac * 3.4) * ((1.1 + frac * 3.2) * scale)
            const px = anchorX + Math.round(wave)
            const py = anchorY - s
            if (py < 0) continue

            // Muscular taper from thick trunk down to 1px whip tip
            const taper = baseHalf * (1 - Math.pow(frac, 1.35))
            const rad = Math.max(0, Math.round(taper))

            plot(px - rad - 1, py, P.outline)
            plot(px + rad + 1, py, P.outline)

            if (rad === 0) {
                plot(px, py, frac > 0.9 ? P.bodyLight : P.bodyMid)
            } else {
                for (let dx = -rad; dx <= rad; dx++) {
                    let col = P.bodyMid
                    if (dx * curlSign < 0 && Math.abs(dx) === rad) col = P.bodyLight
                    else if (dx * curlSign > 0 && Math.abs(dx) === rad) col = P.bodyDark
                    else if (dx === 0 && (s & 3) === 0 && rad >= 2) col = P.bodySpot
                    plot(px + dx, py, col)
                }
                // Prominent alternating pixel sucker cups on inner curl
                if (s % 4 === 1 && frac > 0.08 && frac < 0.86) {
                    const sx = px - curlSign * Math.max(1, rad)
                    plot(sx, py, s % 8 === 1 ? P.sucker : P.suckerDim)
                    if (rad >= 2) {
                        plot(sx, py + 1, P.suckerDim)
                    }
                }
            }
        }

        drawWaterlineFoam(anchorX, anchorY, baseHalf + 3, 0.95)
    }

    const drawHead = (
        cx: number,
        hy: number,
        emergeRatio: number,
        flareEyes: boolean,
        lookDir: -1 | 0 | 1,
        isBlinking: boolean
    ) => {
        if (emergeRatio <= 0.04) return

        const headH = Math.max(16, Math.round(24 * scale))
        const headHalfMax = Math.max(6, Math.round(8.8 * scale))
        const vr = Math.round(headH * Math.max(0, Math.min(1, emergeRatio)))
        if (vr <= 3) return

        // Colossal reflection in the crimson abyss below the head
        const maxReflW = headHalfMax + 2
        for (let dy = 1; dy <= Math.round(7 * scale); dy++) {
            const wShift = Math.round(Math.sin(t * 2.2 + dy * 1.1) * 1.3)
            const hw = Math.max(3, maxReflW - Math.floor(dy * 1.1))
            for (let dx = -hw; dx <= hw; dx++) {
                if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 4) continue
                plot(cx + dx + wShift, hy + dy, dy <= 3 ? P.reflDark : P.reflMid)
            }
        }

        const headTop = hy - vr
        for (let row = 0; row <= vr && row <= headH; row++) {
            const py = headTop + row
            if (py < 0 || py > hy) continue
            const rf = row / headH // 0 at apex, 1 at jaw

            // Bulbous pointed leviathan silhouette curve
            let hwF = 0
            if (rf < 0.14) hwF = 0.2 + (rf / 0.14) * 0.4
            else if (rf < 0.48) hwF = 0.6 + ((rf - 0.14) / 0.34) * 0.4
            else if (rf < 0.78) hwF = 1.0 - ((rf - 0.48) / 0.30) * 0.14
            else hwF = 0.86 - ((rf - 0.78) / 0.22) * 0.25

            const hw = Math.max(1, Math.round(hwF * headHalfMax))

            plot(cx - hw - 1, py, P.outline)
            plot(cx + hw + 1, py, P.outline)

            // Horned kraken lateral mantle fins (upper-mid dome)
            if (rf >= 0.22 && rf <= 0.42) {
                const finWave = Math.sin(((rf - 0.22) / 0.20) * Math.PI)
                const finExt = Math.max(1, Math.round(finWave * 3.8 * scale))
                plot(cx - hw - finExt - 1, py, P.outline)
                plot(cx + hw + finExt + 1, py, P.outline)
                for (let fx = 1; fx <= finExt; fx++) {
                    plot(cx - hw - fx, py, fx === finExt ? P.bodySpot : P.bodyLight)
                    plot(cx + hw + fx, py, fx === finExt ? P.bodyLight : P.bodyMid)
                }
            }

            if (row === 0) {
                for (let dx = -hw; dx <= hw; dx++) plot(cx + dx, py, P.outline)
                continue
            }

            for (let dx = -hw; dx <= hw; dx++) {
                let col = P.bodyMid
                if (dx <= -hw + 2 || row <= 3) col = P.bodyLight
                else if (dx >= hw - 2) col = P.bodyDark

                // Crown ridge veins & glowing crimson bio-spots
                if (rf >= 0.18 && rf <= 0.54) {
                    if (Math.abs(dx) <= 1 && (row & 1) === 1) col = P.bodyDark
                    else if (
                        (Math.abs(dx) === Math.round(hw * 0.48)) &&
                        (row % 4 === 0 || row % 4 === 1)
                    ) {
                        col = P.bodySpot
                    }
                }
                // Ridged lower tentacle-beard / beak fold
                if (rf >= 0.80 && Math.abs(dx) % 3 === 0) {
                    col = P.bodyDark
                }
                plot(cx + dx, py, col)
            }

            // Monstrous glowing predator eyes around rf = 0.56 .. 0.67
            const eyeRowTop = Math.round(headH * 0.55)
            const eyeRowBot = eyeRowTop + Math.max(2, Math.round(2.1 * scale))
            const eyeCenter = Math.max(3, Math.round(headHalfMax * 0.52))
            const eyeHalfW = Math.max(1, Math.round(1.4 * scale))

            if (row === eyeRowTop - 1 && vr >= eyeRowTop) {
                // Scowling brow ridge
                for (let ex = -eyeHalfW; ex <= eyeHalfW; ex++) {
                    plot(cx - eyeCenter + ex, py, P.outline)
                    plot(cx + eyeCenter + ex, py, P.outline)
                }
            } else if (row >= eyeRowTop && row <= eyeRowBot && vr >= eyeRowBot) {
                for (let ex = -eyeHalfW; ex <= eyeHalfW; ex++) {
                    if (isBlinking) {
                        plot(cx - eyeCenter + ex, py, P.outline)
                        plot(cx + eyeCenter + ex, py, P.outline)
                    } else {
                        const isCore = row > eyeRowTop && row < eyeRowBot && ex === lookDir
                        const isInner = Math.abs(ex - lookDir) <= 1 && row >= eyeRowTop
                        const col = isCore && flareEyes ? P.eyeBright : isInner ? P.eyeGlow : P.outline
                        plot(cx - eyeCenter + ex, py, col)
                        plot(cx + eyeCenter + ex, py, col)
                    }
                }
            }
        }

        drawWaterlineFoam(cx, hy, headHalfMax + 3, 1)
    }

    // Choreography per Kraken Animation Mode (Colossal Scale)
    if (mode === "idle") {
        // Calm deep-sea patrolling: dark submerged silhouette, gentle dorsal crest breathing, wake ripples & occasional lazy tip
        const shadowW = Math.round(13 * scale)
        for (let dy = 1; dy <= Math.round(5 * scale); dy++) {
            const rShift = Math.round(Math.sin(t * 1.8 + dy) * 1.2)
            const hw = Math.max(3, shadowW - Math.floor(dy * 1.8))
            for (let dx = -hw; dx <= hw; dx++) {
                if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 3) continue
                plot(kx + dx + rShift, waterY + dy, dy <= 2 ? P.reflDark : P.reflMid)
            }
        }
        // Subtle breathing dorsal crest barely breaking the waves
        const breath = Math.max(0, Math.sin(u * Math.PI * 2))
        const crestH = Math.round(breath * 4 * scale)
        if (crestH >= 1) {
            const crestHW = Math.max(2, Math.round(4 * scale))
            for (let r = 0; r < crestH; r++) {
                const hw = Math.max(1, crestHW - r)
                const py = waterY - r
                plot(kx - hw - 1, py, P.outline)
                plot(kx + hw + 1, py, P.outline)
                for (let dx = -hw; dx <= hw; dx++) {
                    plot(kx + dx, py, r === crestH - 1 ? P.bodyLight : P.bodyMid)
                }
            }
        }
        // Lazy slow-swaying lone tentacle tip midway through idle
        if (u > 0.35 && u < 0.78) {
            const tu = (u - 0.35) / 0.43
            const tEnv = tu < 0.25 ? tu / 0.25 : tu > 0.75 ? (1 - tu) / 0.25 : 1
            drawTentacle(
                kx + Math.round(12 * scale),
                waterY,
                Math.round(tEnv * 8 * scale),
                2.2 * scale,
                1.8,
                1.1,
                1,
                1
            )
        }
        // Trailing travel wake dashes opposite movement direction
        const moveDir = life.krakenTargetX >= life.krakenNormX ? 1 : -1
        const wakeTick = Math.floor(t * 2.5) % 4
        for (let w = 0; w < 3; w++) {
            const wx = kx - moveDir * (Math.round((8 + w * 6 + wakeTick) * scale))
            plot(wx, waterY + (w & 1), w === 0 ? P.foamMid : P.foamDark)
        }
        drawWaterlineFoam(kx, waterY, Math.round(8 * scale), 0.55)
    } else if (mode === "peek") {
        // Huge cephalopod head rises ~65% out, glowing eyes scan & blink, twin tentacles coil softly
        const env = u < 0.22 ? easeOutCubic(u / 0.22) : u > 0.76 ? easeOutCubic((1 - u) / 0.24) : 1
        const scanPhase = Math.sin(u * Math.PI * 3.0)
        const lookDir: -1 | 0 | 1 = scanPhase < -0.35 ? -1 : scanPhase > 0.35 ? 1 : 0
        const isBlink = (u > 0.45 && u < 0.50) || (u > 0.66 && u < 0.70)

        const sideLen = Math.round(env * 15 * scale)
        if (sideLen > 2) {
            drawTentacle(kx - Math.round(18 * scale), waterY, sideLen, 3.0 * scale, 2.1, 0.4, -1, 1)
            drawTentacle(kx + Math.round(18 * scale), waterY, sideLen - 2, 3.0 * scale, 2.4, 2.1, 1, 1)
        }
        drawHead(kx, waterY, env * 0.68, false, lookDir, isBlink)
        if (u < 0.28) drawSplash(kx, waterY, u / 0.28, Math.round(6 * scale))
    } else if (mode === "tentacles") {
        // Five titanic writhing tentacles tower into the crimson sky
        const tentacleDefs: Array<{ dx: number; maxH: number; bend: number; freq: number; phase: number; sign: 1 | -1; thick: 1 | 2; delay: number }> = [
            { dx: -25 * scale, maxH: 27 * scale, bend: 4.4 * scale, freq: 2.6, phase: 0.2, sign: -1, thick: 1, delay: 0.08 },
            { dx: -13 * scale, maxH: 37 * scale, bend: 5.0 * scale, freq: 2.9, phase: 1.4, sign: -1, thick: 2, delay: 0.0 },
            { dx: 0 * scale, maxH: 33 * scale, bend: 4.2 * scale, freq: 2.4, phase: 2.7, sign: 1, thick: 2, delay: 0.14 },
            { dx: 14 * scale, maxH: 41 * scale, bend: 5.4 * scale, freq: 3.1, phase: 0.9, sign: 1, thick: 2, delay: 0.04 },
            { dx: 26 * scale, maxH: 26 * scale, bend: 4.0 * scale, freq: 2.8, phase: 3.8, sign: 1, thick: 1, delay: 0.18 },
        ]
        drawWaterlineFoam(kx, waterY, Math.round(24 * scale), 0.95)
        for (let i = 0; i < tentacleDefs.length; i++) {
            const td = tentacleDefs[i]
            const lu = Math.max(0, Math.min(1, (u - td.delay) / Math.max(0.2, 1 - td.delay * 1.4)))
            if (lu <= 0) continue
            const env = lu < 0.24 ? easeOutCubic(lu / 0.24) : lu > 0.74 ? easeOutCubic((1 - lu) / 0.26) : 1
            const len = Math.round(env * td.maxH)
            drawTentacle(kx + Math.round(td.dx), waterY, len, td.bend, td.freq, td.phase, td.sign, td.thick)
            if (lu < 0.35) drawSplash(kx + Math.round(td.dx), waterY, lu / 0.35, Math.round(4 * scale))
        }
    } else if (mode === "lurk") {
        // Sinister undulating tentacle snaking along the churned waves before rising again
        const env = u < 0.25 ? u / 0.25 : u > 0.75 ? (1 - u) / 0.25 : 1
        const creepX = kx + Math.round(Math.sin(u * Math.PI * 2) * 8 * scale)
        drawTentacle(creepX, waterY, Math.round(5 + env * 11 * scale), 3.0 * scale, 2.8, 1.2, 1, 1)
    } else if (mode === "rise") {
        // Full colossal Kraken emerges: giant horned dome + blazing eyes + 4 towering sky-piercing tentacles
        const env = u < 0.22 ? easeOutCubic(u / 0.22) : u > 0.78 ? easeOutCubic((1 - u) / 0.22) : 1
        const armEnv = u < 0.18 ? easeOutCubic(u / 0.18) : u > 0.80 ? easeOutCubic((1 - u) / 0.20) : 1

        // Outer colossal framing tentacles towering above the horizon
        drawTentacle(kx - Math.round(26 * scale), waterY, Math.round(armEnv * 43 * scale), 5.4 * scale, 2.5, 0.5, -1, 2)
        drawTentacle(kx + Math.round(26 * scale), waterY, Math.round(armEnv * 42 * scale), 5.4 * scale, 2.7, 2.3, 1, 2)
        // Inner reaching arms
        drawTentacle(kx - Math.round(15 * scale), waterY, Math.round(armEnv * 31 * scale), 3.6 * scale, 3.1, 1.7, -1, 2)
        drawTentacle(kx + Math.round(15 * scale), waterY, Math.round(armEnv * 32 * scale), 3.6 * scale, 2.9, 3.5, 1, 2)

        const lookPulse = Math.sin(u * Math.PI * 2.5)
        const lookDir: -1 | 0 | 1 = lookPulse < -0.35 ? -1 : lookPulse > 0.35 ? 1 : 0
        drawHead(kx, waterY, env, true, lookDir, false)

        if (u < 0.34) {
            drawSplash(kx - Math.round(20 * scale), waterY, u / 0.34, Math.round(5 * scale))
            drawSplash(kx + Math.round(20 * scale), waterY, u / 0.34, Math.round(5 * scale))
        }
    } else if (mode === "slam") {
        // Colossal Kraken rears head & slams a massive tentacle across the sea
        const headEnv = u < 0.18 ? u / 0.18 : u > 0.82 ? (1 - u) / 0.18 : 1
        drawHead(kx + Math.round(6 * scale), waterY, headEnv * 0.62, u > 0.22 && u < 0.68, -1, false)

        // Subtle secondary stabilizing tentacle on the right
        drawTentacle(kx + Math.round(18 * scale), waterY, Math.round(headEnv * 16 * scale), 2.8 * scale, 2.6, 1.9, 1, 1)

        const targetX = kx - Math.round(16 * scale)
        if (u < 0.42) {
            const cu = easeOutCubic(u / 0.42)
            drawTentacle(targetX + Math.round(4 * scale), waterY, Math.round(10 + cu * 33 * scale), 5.0 * scale, 3.6, 0.8, -1, 2)
        } else if (u < 0.56) {
            const su = (u - 0.42) / 0.14
            const whipLen = Math.max(3, Math.round((1 - su) * 41 * scale))
            drawTentacle(targetX - Math.round(su * 6 * scale), waterY, whipLen, 2.0 * scale, 4.4, 0.1, -1, 2)
        } else {
            const sp = (u - 0.56) / 0.44
            drawSplash(targetX - Math.round(6 * scale), waterY, sp, Math.round(9 * scale))
            if (sp < 0.65) {
                const shock = Math.round(sp * 22 * scale)
                plot(targetX - Math.round(6 * scale) - shock, waterY, P.foamLight)
                plot(targetX - Math.round(6 * scale) + shock, waterY, P.foamLight)
                plot(targetX - Math.round(6 * scale) - Math.round(shock * 0.6), waterY - 1, P.foamMid)
                plot(targetX - Math.round(6 * scale) + Math.round(shock * 0.6), waterY - 1, P.foamMid)
            }
        }
    }

    // Periodic rising bubbles emitted from Kraken tentacles (drawn across water, horizon & sky!)
    for (let i = 0; i < life.krakenBubbles.length; i++) {
        const b = life.krakenBubbles[i]
        const rem = b.life - b.age
        const bx = Math.round(b.x + Math.sin(b.age * b.wobbleFreq + b.wobblePhase) * b.wobbleAmp)
        const by = Math.round(b.y)

        if (rem < 0.14) {
            // Crisp pixel pop burst
            plot(bx - 1, by, P.foamLight)
            plot(bx + 1, by, P.foamLight)
            plot(bx, by - 1, P.bubbleShine)
            plot(bx, by + 1, P.foamLight)
            continue
        }

        if (b.size === 1) {
            plot(bx, by, b.age < 0.25 ? P.bubbleShine : P.foamLight)
        } else if (b.size === 2) {
            plot(bx, by, P.bubbleShine)
            plot(bx + 1, by, P.sucker)
            plot(bx, by + 1, P.suckerDim)
            plot(bx + 1, by + 1, P.foamMid)
        } else {
            // 3x3 circular pixel bubble with top-left shine & translucent crimson core
            plot(bx - 1, by, P.sucker)
            plot(bx + 1, by, P.suckerDim)
            plot(bx, by - 1, P.sucker)
            plot(bx, by + 1, P.suckerDim)
            plot(bx, by, P.bodyLight)
            plot(bx - 1, by - 1, P.bubbleShine)
        }
    }

    if (skyImg) actx.putImageData(skyImg, 0, 0)
    if (hzImg) actx.putImageData(hzImg, 0, hzTop)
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
    } else if (scene.isBlood) {
        drawBloodKraken(scene, actx, t, adv, life)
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
            isBlood: liveRef.current.mode !== "day" && liveRef.current.variant === "blood",
            artW: 0,
            hzTop: 0,
            meteors: [],
            nextMeteorIn: 1.4,
            birds: [],
            nextCatchIn: 5.0,
            catchAge: -1,
            krakenMode: "peek",
            krakenAge: 0,
            krakenDur: KRAKEN_SEQUENCE[0].dur,
            krakenCycleIdx: 0,
            krakenNormX: 0.72,
            krakenTargetX: 0.36,
            krakenNormY: 0.55,
            krakenTargetY: 0.45,
            krakenBubbles: [],
            krakenBubblePulseIn: 0.35,
            flyerPhase: "enter",
            flyerAge: 0,
            flyerDur: 3.6,
            flyerX: -18,
            flyerY: 42,
            flyerPrevX: -18,
            flyerPrevY: 42,
            flyerStartX: -18,
            flyerStartY: 42,
            flyerTargetX: 110,
            flyerTargetY: 48,
            flyerDir: 1,
            flyerStep: 0,
            cloakTrail: -2.8,
            cloakTrailVel: 0,
            cloakLift: 0,
            cloakLiftVel: 0,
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
                if (scene.isBlood && cy >= scene.waterTop) {
                    // Clicking the blood-red sea draws the roaming Kraken toward the click and triggers an immediate emergence/slam
                    const { minX, maxX, minWaterY, maxWaterY } = getKrakenMetrics(
                        scene.artW,
                        scene.artH,
                        scene.waterTop,
                        skyLife.krakenNormX,
                        skyLife.krakenNormY
                    )
                    skyLife.krakenTargetX = Math.max(0.08, Math.min(0.92, (cx - minX) / Math.max(1, maxX - minX)))
                    skyLife.krakenTargetY = Math.max(0.1, Math.min(0.9, (cy - minWaterY) / Math.max(1, maxWaterY - minWaterY)))
                    skyLife.krakenNormX += (skyLife.krakenTargetX - skyLife.krakenNormX) * 0.45
                    skyLife.krakenNormY += (skyLife.krakenTargetY - skyLife.krakenNormY) * 0.45
                    const nextAttack: KrakenMode = skyLife.krakenMode === "slam" ? "rise" : "slam"
                    skyLife.krakenMode = nextAttack
                    skyLife.krakenAge = 0
                    skyLife.krakenDur = nextAttack === "slam" ? 3.2 : 6.0
                    spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, true)
                } else {
                    spawnMeteor(cx, Math.min(scene.hzTop * 0.45, cy), true)
                    if (scene.isBlood) {
                        if (skyLife.flyerPhase === "absent") {
                            // Summon the cloaked flying figure from the nearest edge toward the clicked sky
                            const enterLeft = rx < 0.5
                            const sx = enterLeft ? -20 : scene.artW + 20
                            const sy = Math.max(14, Math.min(scene.hzTop - 16, cy))
                            skyLife.flyerPhase = "enter"
                            skyLife.flyerAge = 0
                            skyLife.flyerDur = 2.8
                            skyLife.flyerStartX = sx
                            skyLife.flyerStartY = sy
                            skyLife.flyerX = sx
                            skyLife.flyerY = sy
                            skyLife.flyerTargetX = Math.max(24, Math.min(scene.artW - 24, cx))
                            skyLife.flyerTargetY = Math.max(16, Math.min(scene.hzTop * 0.65, sy))
                            skyLife.flyerDir = enterLeft ? 1 : -1
                            skyLife.flyerStep = 0
                            resetFlyerCloak(skyLife)
                        } else if (skyLife.flyerPhase !== "exit") {
                            // Propel the cloaked figure into a swift airborne swoop across the moonlit clouds
                            skyLife.flyerPhase = "dive"
                            skyLife.flyerAge = 0
                            skyLife.flyerDur = 3.0
                            skyLife.flyerStartX = skyLife.flyerX
                            skyLife.flyerStartY = skyLife.flyerY
                            skyLife.flyerDir = cx >= skyLife.flyerX ? 1 : -1
                            skyLife.flyerTargetX = skyLife.flyerDir > 0 ? Math.min(scene.artW - 24, skyLife.flyerX + scene.artW * 0.34) : Math.max(24, skyLife.flyerX - scene.artW * 0.34)
                            skyLife.flyerTargetY = Math.max(18, Math.min(scene.hzTop - 24, skyLife.flyerY + scene.hzTop * 0.25))
                        }
                    }
                }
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

            // Update sky life state (shooting stars + blood moon kraken in night mode, birds + fisherman in day mode)
            if (skyLife.isDay !== scene.isDay || skyLife.isBlood !== scene.isBlood) {
                skyLife.isDay = scene.isDay
                skyLife.isBlood = scene.isBlood
                skyLife.meteors = []
                skyLife.birds = scene.isDay ? seedDayBirds(scene.artW, scene.hzTop) : []
                skyLife.nextMeteorIn = 1.2
                skyLife.nextCatchIn = 5.0
                skyLife.catchAge = -1
                skyLife.krakenMode = "peek"
                skyLife.krakenAge = 0
                skyLife.krakenDur = KRAKEN_SEQUENCE[0].dur
                skyLife.krakenCycleIdx = 0
                skyLife.krakenNormX = 0.72
                skyLife.krakenTargetX = 0.34
                skyLife.krakenNormY = 0.55
                skyLife.krakenTargetY = 0.44
                skyLife.krakenBubbles = []
                skyLife.krakenBubblePulseIn = 0.35
                const fDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1
                const fStartX = fDir === 1 ? -18 : scene.artW + 18
                const fStartY = Math.max(18, scene.hzTop * 0.36)
                skyLife.flyerPhase = "enter"
                skyLife.flyerAge = 0
                skyLife.flyerDur = 3.6
                skyLife.flyerX = fStartX
                skyLife.flyerY = fStartY
                skyLife.flyerStartX = fStartX
                skyLife.flyerStartY = fStartY
                skyLife.flyerTargetX = scene.artW * (fDir === 1 ? 0.36 : 0.64)
                skyLife.flyerTargetY = Math.max(20, scene.hzTop * 0.42)
                skyLife.flyerDir = fDir
                skyLife.flyerStep = 0
                resetFlyerCloak(skyLife)
            }
            if (scene.isBlood && (skyLife.artW === 0 || skyLife.artW !== scene.artW || skyLife.hzTop !== scene.hzTop)) {
                if (skyLife.artW === 0) {
                    const fStartY = Math.max(18, scene.hzTop * 0.36)
                    skyLife.flyerY = fStartY
                    skyLife.flyerStartY = fStartY
                    skyLife.flyerTargetX = scene.artW * 0.36
                    skyLife.flyerTargetY = Math.max(20, scene.hzTop * 0.42)
                    resetFlyerCloak(skyLife)
                } else {
                    const sx = scene.artW / Math.max(1, skyLife.artW)
                    const sy = scene.hzTop / Math.max(1, skyLife.hzTop)
                    skyLife.flyerX *= sx
                    skyLife.flyerPrevX *= sx
                    skyLife.flyerStartX *= sx
                    skyLife.flyerTargetX *= sx
                    skyLife.flyerY = Math.max(12, Math.min(scene.hzTop - 12, skyLife.flyerY * sy))
                    skyLife.flyerPrevY = Math.max(12, Math.min(scene.hzTop - 12, skyLife.flyerPrevY * sy))
                    skyLife.flyerStartY = Math.max(12, Math.min(scene.hzTop - 12, skyLife.flyerStartY * sy))
                    skyLife.flyerTargetY = Math.max(12, Math.min(scene.hzTop - 12, skyLife.flyerTargetY * sy))
                    resetFlyerCloak(skyLife)
                }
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
                if (scene.isBlood) {
                    // Roam smoothly across the entire sea (faster glide while submerged in idle/lurk, subtle drift while surfaced)
                    const dx = skyLife.krakenTargetX - skyLife.krakenNormX
                    const dy = skyLife.krakenTargetY - skyLife.krakenNormY
                    const dist = Math.hypot(dx, dy)
                    const roamSpeed =
                        skyLife.krakenMode === "idle"
                            ? 0.085
                            : skyLife.krakenMode === "lurk"
                              ? 0.065
                              : 0.018
                    if (dist < 0.04) {
                        // Pick a fresh roaming destination across the other side of the sea
                        const biasSide = skyLife.krakenNormX > 0.5 ? 0.14 + Math.random() * 0.34 : 0.54 + Math.random() * 0.34
                        skyLife.krakenTargetX = biasSide
                        skyLife.krakenTargetY = 0.22 + Math.random() * 0.62
                    } else {
                        const step = Math.min(dist, roamSpeed * realDt)
                        skyLife.krakenNormX += (dx / dist) * step
                        skyLife.krakenNormY += (dy / dist) * step
                    }

                    const prevSlamPhase = skyLife.krakenMode === "slam" && skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur) < 0.56
                    skyLife.krakenAge += realDt
                    if (skyLife.krakenAge >= skyLife.krakenDur) {
                        skyLife.krakenCycleIdx = (skyLife.krakenCycleIdx + 1) % KRAKEN_SEQUENCE.length
                        const next = KRAKEN_SEQUENCE[skyLife.krakenCycleIdx]
                        skyLife.krakenMode = next.mode
                        const durJitter = next.mode === "idle" ? (Math.random() - 0.5) * 2.5 : (Math.random() - 0.5) * 0.6
                        skyLife.krakenDur = Math.max(2.4, next.dur + durJitter)
                        skyLife.krakenAge = 0
                        if (next.mode === "idle" || next.mode === "lurk") {
                            skyLife.krakenTargetX = 0.14 + Math.random() * 0.72
                            skyLife.krakenTargetY = 0.22 + Math.random() * 0.62
                        }
                        // Fresh emergence bubble burst on active emergence (subtle trickle for idle)
                        spawnKrakenBubbleBurst(
                            skyLife,
                            scene.artW,
                            scene.artH,
                            scene.waterTop,
                            next.mode === "idle" ? 3 : 6,
                            false
                        )
                    } else if (
                        prevSlamPhase &&
                        skyLife.krakenMode === "slam" &&
                        skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur) >= 0.56
                    ) {
                        // Extra splash & bubble eruption right on tentacle impact!
                        spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 11, true)
                    }

                    // Periodic bubble emission rising from the Kraken's tentacles (calmer rhythm during idle)
                    skyLife.krakenBubblePulseIn -= realDt
                    if (skyLife.krakenBubblePulseIn <= 0) {
                        const isIdle = skyLife.krakenMode === "idle"
                        const isHighActivity =
                            skyLife.krakenMode === "tentacles" ||
                            skyLife.krakenMode === "rise" ||
                            skyLife.krakenMode === "slam"
                        const burstCount = isIdle
                            ? 2 + Math.floor(Math.random() * 2)
                            : isHighActivity
                              ? 5 + Math.floor(Math.random() * 4)
                              : 3 + Math.floor(Math.random() * 3)
                        spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, burstCount, false)
                        skyLife.krakenBubblePulseIn = isIdle
                            ? 1.5 + Math.random() * 0.9
                            : isHighActivity
                              ? 0.75 + Math.random() * 0.45
                              : 1.15 + Math.random() * 0.55
                    }

                    for (let i = skyLife.krakenBubbles.length - 1; i >= 0; i--) {
                        const b = skyLife.krakenBubbles[i]
                        b.age += realDt
                        b.y -= b.vy * realDt
                        if (b.age >= b.life || b.y < scene.hzTop * 0.55) {
                            skyLife.krakenBubbles.splice(i, 1)
                        }
                    }

                    // Mysterious Wingless Cloaked Levitating Figure Choreography + Calm Pacing (no teleport glitches)
                    skyLife.flyerAge += realDt
                    const fu = Math.max(0, Math.min(1, skyLife.flyerAge / Math.max(0.2, skyLife.flyerDur)))
                    const prevX = skyLife.flyerX
                    if (skyLife.flyerPhase === "enter") {
                        const easeF = easeOutCubic(fu)
                        skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * easeF
                        skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * easeF + Math.sin(fu * Math.PI) * -4
                    } else if (skyLife.flyerPhase === "idle") {
                        // Slow eerie levitating drift across a gentle horizontal arc
                        const spanX = Math.max(10, scene.artW * 0.085)
                        const spanY = Math.max(3, scene.hzTop * 0.045)
                        skyLife.flyerX = skyLife.flyerTargetX + Math.sin(fu * Math.PI * 2) * spanX * skyLife.flyerDir
                        skyLife.flyerY = skyLife.flyerTargetY + Math.sin(fu * Math.PI * 2) * spanY
                        const vx = (skyLife.flyerX - prevX) / Math.max(0.001, realDt)
                        if (Math.abs(vx) > 2.2) skyLife.flyerDir = vx >= 0 ? 1 : -1
                    } else if (skyLife.flyerPhase === "hover") {
                        // Haunting stationary mid-air levitation while nocturnal wind billows the cloak
                        skyLife.flyerX = skyLife.flyerTargetX
                        skyLife.flyerY = skyLife.flyerTargetY + Math.sin(fu * Math.PI * 4) * 1.4
                    } else if (skyLife.flyerPhase === "circle") {
                        // C1-continuous loop starting directly from flyerStartX/Y (zero teleport jump!)
                        const rx = Math.max(16, scene.artW * 0.13)
                        const ry = Math.max(7, scene.hzTop * 0.11)
                        const cx = skyLife.flyerStartX - rx * skyLife.flyerDir
                        const cy = skyLife.flyerStartY
                        const ang = fu * Math.PI * 2
                        skyLife.flyerX = Math.max(16, Math.min(scene.artW - 16, cx + Math.cos(ang) * rx * skyLife.flyerDir))
                        skyLife.flyerY = Math.max(16, Math.min(scene.hzTop - 18, cy + Math.sin(ang) * ry))
                        const vx = (skyLife.flyerX - prevX) / Math.max(0.001, realDt)
                        if (Math.abs(vx) > 2.2) skyLife.flyerDir = vx >= 0 ? 1 : -1
                    } else if (skyLife.flyerPhase === "dive") {
                        // Smooth swoop dipping toward open sky over the sea before rising back
                        const p1 = fu * fu * (3 - 2 * fu)
                        skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * p1
                        const swoopArc = Math.sin(fu * Math.PI)
                        skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * swoopArc
                    } else if (skyLife.flyerPhase === "exit") {
                        // Graceful slow ascending departure beyond screen edges
                        const accel = fu * fu
                        skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * accel
                        skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * fu - Math.sin(fu * Math.PI * 0.5) * 5
                    }

                    if (skyLife.flyerPhase !== "absent") {
                        stepCloakPhysics(skyLife, realDt, t)
                    }
                    skyLife.flyerPrevX = skyLife.flyerX
                    skyLife.flyerPrevY = skyLife.flyerY

                    if (skyLife.flyerAge >= skyLife.flyerDur) {
                        skyLife.flyerAge = 0
                        const cur = skyLife.flyerPhase
                        if (cur === "absent") {
                            // Float calmly into the scene from alternating edges
                            const enterLeft = Math.random() < 0.5
                            const sx = enterLeft ? -20 : scene.artW + 20
                            const sy = Math.max(18, scene.hzTop * (0.26 + Math.random() * 0.30))
                            skyLife.flyerPhase = "enter"
                            skyLife.flyerDur = 4.4 + Math.random() * 0.8
                            skyLife.flyerStartX = sx
                            skyLife.flyerStartY = sy
                            skyLife.flyerX = sx
                            skyLife.flyerY = sy
                            skyLife.flyerTargetX = scene.artW * (enterLeft ? 0.34 + Math.random() * 0.12 : 0.54 + Math.random() * 0.12)
                            skyLife.flyerTargetY = Math.max(20, scene.hzTop * (0.30 + Math.random() * 0.24))
                            skyLife.flyerDir = enterLeft ? 1 : -1
                            skyLife.flyerStep = 0
                            resetFlyerCloak(skyLife)
                        } else if (cur === "enter") {
                            // Pause cleanly in mid-air first so entry feels deliberate and mysterious
                            skyLife.flyerPhase = "hover"
                            skyLife.flyerDur = 7.5 + Math.random() * 2.5
                            skyLife.flyerStartX = skyLife.flyerX
                            skyLife.flyerStartY = skyLife.flyerY
                            skyLife.flyerTargetX = skyLife.flyerX
                            skyLife.flyerTargetY = skyLife.flyerY
                            skyLife.flyerStep = 1
                        } else if (cur === "hover") {
                            if (skyLife.flyerStep >= 3) {
                                // Glide smoothly out of the scene after lingering
                                const goRight = skyLife.flyerX >= scene.artW * 0.5 ? true : Math.random() < 0.5
                                skyLife.flyerPhase = "exit"
                                skyLife.flyerDur = 4.2 + Math.random() * 0.8
                                skyLife.flyerStartX = skyLife.flyerX
                                skyLife.flyerStartY = skyLife.flyerY
                                skyLife.flyerTargetX = goRight ? scene.artW + 26 : -26
                                skyLife.flyerTargetY = Math.max(14, skyLife.flyerY - scene.hzTop * 0.12)
                                skyLife.flyerDir = goRight ? 1 : -1
                            } else {
                                // Alternates mostly with calm slow drift, or occasional swoop/circle
                                const roll = Math.random()
                                skyLife.flyerStartX = skyLife.flyerX
                                skyLife.flyerStartY = skyLife.flyerY
                                if (roll < 0.55) {
                                    skyLife.flyerPhase = "idle"
                                    skyLife.flyerDur = 9.5 + Math.random() * 2.5
                                    skyLife.flyerTargetX = Math.max(28, Math.min(scene.artW - 28, skyLife.flyerX))
                                    skyLife.flyerTargetY = Math.max(20, Math.min(scene.hzTop * 0.54, skyLife.flyerY))
                                } else if (roll < 0.80) {
                                    skyLife.flyerPhase = "circle"
                                    skyLife.flyerDur = 7.2 + Math.random() * 1.2
                                    skyLife.flyerDir = skyLife.flyerX > scene.artW * 0.5 ? 1 : -1
                                    skyLife.flyerTargetX = skyLife.flyerX
                                    skyLife.flyerTargetY = skyLife.flyerY
                                } else {
                                    skyLife.flyerPhase = "dive"
                                    skyLife.flyerDur = 4.0 + Math.random() * 0.8
                                    const dir: 1 | -1 = skyLife.flyerX < scene.artW * 0.5 ? 1 : -1
                                    skyLife.flyerDir = dir
                                    skyLife.flyerTargetX = Math.max(26, Math.min(scene.artW - 26, skyLife.flyerX + dir * scene.artW * 0.28))
                                    skyLife.flyerTargetY = Math.max(24, Math.min(scene.hzTop - 28, skyLife.flyerY + scene.hzTop * 0.22))
                                }
                                skyLife.flyerStep += 1
                            }
                        } else if (cur === "idle" || cur === "dive" || cur === "circle") {
                            // Return to eerie calm hovering between maneuvers
                            skyLife.flyerPhase = "hover"
                            skyLife.flyerDur = 7.0 + Math.random() * 2.5
                            skyLife.flyerStartX = skyLife.flyerX
                            skyLife.flyerStartY = skyLife.flyerY
                            skyLife.flyerTargetX = Math.max(26, Math.min(scene.artW - 26, skyLife.flyerX))
                            skyLife.flyerTargetY = Math.max(20, Math.min(scene.hzTop * 0.56, skyLife.flyerY))
                            skyLife.flyerStep += 1
                        } else if (cur === "exit") {
                            // Remain absent in the crimson night before returning again
                            skyLife.flyerPhase = "absent"
                            skyLife.flyerDur = 8.0 + Math.random() * 4.5
                        }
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

