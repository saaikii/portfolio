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

function mixPacked(cA: number, cB: number, t: number): number {
    if (t <= 0) return cA
    if (t >= 1) return cB
    const inv = 1 - t
    const r = Math.round((cA & 0xff) * inv + (cB & 0xff) * t)
    const g = Math.round(((cA >>> 8) & 0xff) * inv + ((cB >>> 8) & 0xff) * t)
    const b = Math.round(((cA >>> 16) & 0xff) * inv + ((cB >>> 16) & 0xff) * t)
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

type ConstellationNode = {
    x: number
    y: number
    group: number
}

type ConstellationLink = {
    x1: number
    y1: number
    x2: number
    y2: number
    group: number
}

type ConstellationAnchor = {
    cx: number
    cy: number
}

type BioRipple = {
    x: number
    y: number
    age: number
    life: number
    maxR: number
}

type BioSparkle = {
    x: number
    y: number
    vx: number
    vy: number
    age: number
    life: number
    tone: 0 | 1 | 2
}

type WhalePhase = "submerged" | "spout" | "breach" | "splash"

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

type KrakenMode = "idle" | "peek" | "roar" | "tentacles" | "lurk" | "rise" | "slam"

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

type KrakenSmokePuff = {
    x: number
    y: number
    vx: number
    vy: number
    radius: number
    maxRadius: number
    seed: number
    age: number
    life: number
    ember: boolean
}

type FlyerTrailSample = {
    x: number
    y: number
    yaw: number
    cloakTrail: number
    cloakLift: number
    isDive: boolean
    age: number
    life: number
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
    krakenSmoke: KrakenSmokePuff[]
    flyerPhase: FlyerPhase
    flyerAge: number
    flyerDur: number
    flyerX: number
    flyerY: number
    flyerPrevX: number
    flyerPrevY: number
    flyerVx: number
    flyerYaw: number
    flyerYawVel: number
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
    flyerTrail: FlyerTrailSample[]
    flyerTrailAcc: number
    encounterActive: boolean
    encounterAge: number
    encounterDur: number
    encounterCooldown: number
    encounterRetreatBubbleDone: boolean
    encounterSmokeAcc: number
    screenShakeAmp: number
    moonPhase: number
    moonPhaseTarget: number
    bloodTransAge: number
    bloodTransDur: number
    bloodTransDone: boolean
    bloodTransBubbleAt55: boolean
    bloodTransAwakened: boolean
    ptrY: number
    constellationGlow: number[]
    bioRipples: BioRipple[]
    bioSparkles: BioSparkle[]
    bioWakeAcc: number
    boatNormX: number
    boatDir: 1 | -1
    whalePhase: WhalePhase
    whaleAge: number
    whaleDur: number
    whaleNextIn: number
    whaleNormX: number
    whaleNormY: number
    whaleDir: 1 | -1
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
    mx: number
    my: number
    moonR: number
    maxTransDist: number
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
    bloodLunarPal: number[]
    cMoonFlare: number
    moonBoxX0: number
    moonBoxY0: number
    moonBoxW: number
    moonBoxH: number
    moonTerrain: Float32Array | null
    nightSkyBase: Uint32Array | null
    nightSrc: Uint32Array | null
    nLight: number
    nMid: number
    nRing: number
    nRingIn: number
    nCloud1: number
    nCloud2: number
    nCloud3: number
    nOrbWisp: number
    skyBase: Uint32Array
    skyMask: Uint8Array
    cloudTile: Uint8Array
    stars: TwinkleStar[]
    constellationNodes: ConstellationNode[]
    constellationLinks: ConstellationLink[]
    constellationAnchors: ConstellationAnchor[]
    skyImg: ImageData | null
    skyOut: Uint32Array | null
    skyClean: Uint32Array | null
    hzImg: ImageData | null
    hzOut: Uint32Array | null
    lastCloudShift: number
    lastStarTick: number
    lastMotionTick: number
    lastPhaseTick: number
    lastTransTick: number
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

    const nVoid = pack(live.background)
    const nDeep = pack(adv.deepColor)
    const nMid = pack(live.baseColor)
    const nLight = pack(adv.lightColor)
    const nRing = pack(live.ringColor)
    const nRingIn = pack(adv.ringInnerColor)

    const cVoid = nVoid
    const cDeep = isBlood ? pack("#260409") : nDeep
    const cMid = isBlood ? pack("#640C17") : nMid
    const cLight = isBlood ? pack("#A31D2B") : nLight
    const cRing = pack(isDay ? "#FFFFFF" : isBlood ? "#FF5252" : live.ringColor)
    const cRingIn = pack(isDay ? "#FDE047" : isBlood ? "#DC2626" : adv.ringInnerColor)

    const nSkyPal = [nVoid, nDeep, nMid, nLight]
    const skyPal = isDay
        ? [pack("#38BDF8"), pack("#5AC8FA"), pack("#7DD3FC"), pack("#BAE6FD")]
        : [cVoid, cDeep, cMid, cLight]
    const waterPal = isDay
        ? [pack("#0369A1"), pack("#0284C7"), pack("#0EA5E9"), pack("#38BDF8")]
        : skyPal
    // 6-shade blood lunar surface palette (umbra black-crimson -> sunlit volcanic crimson)
    const bloodLunarPal = [
        pack("#0B0002"),
        pack("#1C0206"),
        pack("#2D0307"),
        pack("#540810"),
        pack("#8A121E"),
        pack("#C8232E"),
    ]
    const cMoonFlare = pack("#FF3B4E")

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

    const nCloud1 = nMid
    const nCloud2 = nDeep
    const nCloud3 = nVoid
    const nOrbFill = nVoid
    const nOrbWisp = nMid
    const nWaterRefl = nVoid
    const nGlitter = nRing
    const nGlitterIn = nRingIn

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
    const maxTransDist = Math.max(12, Math.hypot(Math.max(mx, artW - mx), Math.max(my, artH - my) * 1.12))
    const ry0 = (adv.reflectionY / 100) * artH
    const rxE = R
    const ryE = (R * adv.reflectionStretch) / 100
    const cloudTh = 0.78 - (adv.cloudAmount / 100) * 0.36
    const skyVar = (adv.skyTexture / 50) * 1.4
    const waterVar = (adv.waterTexture / 50) * 1.6
    const sheen = (adv.sheen / 50) * 0.6
    const ringExtra = Math.max(0, adv.ringTop - 0.5)

    // Precompute bounding box + static lunar surface relief for dynamic Blood Moon phase shading
    const moonBoxX0 = Math.max(0, Math.floor(mx - R - 2))
    const moonBoxY0 = Math.max(0, Math.floor(my - R - 2))
    const moonBoxX1 = Math.min(artW - 1, Math.ceil(mx + R + 2))
    const moonBoxY1 = Math.min(Math.max(0, hzTop - 1), Math.ceil(my + R + 2))
    const moonBoxW = Math.max(1, moonBoxX1 - moonBoxX0 + 1)
    const moonBoxH = Math.max(1, moonBoxY1 - moonBoxY0 + 1)
    const moonTerrain = isBlood ? new Float32Array(moonBoxW * moonBoxH) : null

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

    // sky + horizon base & mask (and Night baseline buffer when Blood Moon is active for transition morphing)
    const skyBase = new Uint32Array(Math.max(1, waterTop * artW))
    const skyMask = new Uint8Array(Math.max(1, waterTop * artW))
    const nightSkyBase = isBlood ? new Uint32Array(Math.max(1, waterTop * artW)) : null

    for (let y = 0; y < waterTop; y++) {
        const vs = (y / artH) * skyScale
        const base = profile(SKY_KEYS, vs)
        for (let x = 0; x < artW; x++) {
            const p = y * artW + x
            let col: number
            let nCol: number
            let mask = 0
            if (y >= hzTop || y >= hzTop - hillH(x)) {
                col = cHill
                nCol = nVoid
                mask = 0
            } else {
                const l = base + (fbm(x * k * 0.02, y * k * 0.2, seed) - 0.5) * skyVar
                const ql = quant(l, x, y)
                col = skyPal[ql]
                nCol = nSkyPal[ql]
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
                        if (thick > 1.6 && d < R - thick + 1) nCol = nRingIn
                        else if (s > 0.5 && hash(x, y, seed + 21) < 0.4) nCol = nRingIn
                        else nCol = nRing
                    } else {
                        nCol = nOrbFill
                    }

                    if (isBlood) {
                        const rimGlow = Math.max(0, Math.cos(phi + 1.85))
                        const radial = d / Math.max(1, R)
                        const mariaNoise = fbm((x - mx) * 0.16, (y - my) * 0.16, seed + 44)
                        const craterNoise = vnoise((x - mx) * 0.32, (y - my) * 0.32, seed + 77)
                        const terrain = (mariaNoise - 0.48) * 3.1 + (craterNoise - 0.5) * 1.15 - radial * 0.55
                        if (
                            moonTerrain &&
                            x >= moonBoxX0 &&
                            x <= moonBoxX1 &&
                            y >= moonBoxY0 &&
                            y <= moonBoxY1
                        ) {
                            moonTerrain[(y - moonBoxY0) * moonBoxW + (x - moonBoxX0)] = terrain
                        }
                        if (d > R - (1.05 + 0.55 * rimGlow)) {
                            col = rimGlow > 0.35 || hash(x, y, seed + 21) < 0.55 ? cRing : cRingIn
                            mask = 3
                        } else {
                            const shade = 1.65 + terrain
                            col = bloodLunarPal[Math.min(5, quant(shade, x, y) + 2)]
                            mask = 2
                        }
                    } else {
                        col = nCol
                        mask = d > R - thick && !inGap ? 0 : 2
                    }
                }
            }
            skyBase[p] = col
            if (nightSkyBase) nightSkyBase[p] = nCol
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

    // Mythic pixel-art constellation clusters in open midnight sky
    const constellationNodes: ConstellationNode[] = []
    const constellationLinks: ConstellationLink[] = []
    const constellationAnchors: ConstellationAnchor[] = []
    if (!isDay && !isBlood && hzTop > 22 && artW > 48) {
        const canPlaceConstStar = (sx: number, sy: number) => {
            const xi = Math.round(sx)
            const yi = Math.round(sy)
            if (xi < 3 || yi < 3 || xi >= artW - 3 || yi >= hzTop - 4) return false
            if (yi >= hzTop - hillH(xi) - 3) return false
            const dx = xi + 0.5 - mx
            const dy = yi + 0.5 - my
            return dx * dx + dy * dy > (R + 5) * (R + 5)
        }
        const patterns: Array<{
            cxFrac: number
            cyFrac: number
            pts: Array<[number, number]>
            edges: Array<[number, number]>
        }> = [
            {
                // Cetus (the Whale) — left-mid sky
                cxFrac: 0.20,
                cyFrac: 0.34,
                pts: [[-0.08, 0.03], [-0.04, -0.04], [0.02, -0.02], [0.06, 0.05], [0.09, -0.05]],
                edges: [[0, 1], [1, 2], [2, 3], [2, 4]],
            },
            {
                // Compass Crown — upper-center-right sky
                cxFrac: 0.72,
                cyFrac: 0.25,
                pts: [[-0.06, 0.04], [-0.02, -0.05], [0.04, -0.06], [0.07, 0.02], [0.01, 0.06]],
                edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
            },
            {
                // Navigator Kite — far-right sky
                cxFrac: 0.87,
                cyFrac: 0.48,
                pts: [[0, -0.08], [-0.04, 0], [0.04, 0], [0, 0.08]],
                edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]],
            },
        ]

        for (let g = 0; g < patterns.length; g++) {
            const pat = patterns[g]
            const cxBase = pat.cxFrac * artW
            const cyBase = pat.cyFrac * hzTop
            const placed: Array<{ x: number; y: number } | null> = []
            let validCount = 0
            for (let p = 0; p < pat.pts.length; p++) {
                const pxStar = Math.round(cxBase + pat.pts[p][0] * artW)
                const pyStar = Math.round(cyBase + pat.pts[p][1] * hzTop)
                if (canPlaceConstStar(pxStar, pyStar)) {
                    placed.push({ x: pxStar, y: pyStar })
                    validCount++
                } else {
                    placed.push(null)
                }
            }
            if (validCount >= 3) {
                const groupIdx = constellationAnchors.length
                let sumX = 0
                let sumY = 0
                for (let p = 0; p < placed.length; p++) {
                    const node = placed[p]
                    if (node) {
                        constellationNodes.push({ x: node.x, y: node.y, group: groupIdx })
                        sumX += node.x
                        sumY += node.y
                    }
                }
                for (let e = 0; e < pat.edges.length; e++) {
                    const a = placed[pat.edges[e][0]]
                    const b = placed[pat.edges[e][1]]
                    if (a && b) {
                        constellationLinks.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, group: groupIdx })
                    }
                }
                constellationAnchors.push({ cx: sumX / validCount, cy: sumY / validCount })
            }
        }
    }

    // water source (unshifted), rippled per frame
    const rows = artH - waterTop
    const src = new Uint32Array(Math.max(1, rows * artW))
    const nightSrc = isBlood ? new Uint32Array(Math.max(1, rows * artW)) : null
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
            const qw = quant(l, x, y)
            let col = waterPal[qw]
            let nCol = nSkyPal[qw]
            const rx = (x - rockX) / (0.03 * artH)
            const ry = (y - rockY) / (0.035 * artH)
            if (rx * rx + ry * ry < 1) {
                col = cHill
                nCol = nVoid
            }
            if (e < 1.02) {
                col = cWaterRefl
                nCol = nWaterRefl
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
                    if (hash(seg, y, seed + 9) < p) {
                        const isIn = hash(seg, y, seed + 11) < 0.25
                        col = isIn ? cGlitterIn : cGlitter
                        nCol = isIn ? nGlitterIn : nGlitter
                    }
                }
            }
            src[r * artW + x] = col
            if (nightSrc) nightSrc[r * artW + x] = nCol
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
        mx,
        my,
        moonR: R,
        maxTransDist,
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
        bloodLunarPal,
        cMoonFlare,
        moonBoxX0,
        moonBoxY0,
        moonBoxW,
        moonBoxH,
        moonTerrain,
        nightSkyBase,
        nightSrc,
        nLight,
        nMid,
        nRing,
        nRingIn,
        nCloud1,
        nCloud2,
        nCloud3,
        nOrbWisp,
        skyBase,
        skyMask,
        cloudTile,
        stars,
        constellationNodes,
        constellationLinks,
        constellationAnchors,
        skyImg,
        skyOut,
        skyClean,
        hzImg,
        hzOut,
        lastCloudShift: -1,
        lastStarTick: -1,
        lastMotionTick: -1,
        lastPhaseTick: -1,
        lastTransTick: -1,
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
        isBlood,
        artW,
        hzTop,
        tileW,
        mx,
        my,
        moonR,
        maxTransDist,
        cLight,
        cMid,
        cRing,
        cRingIn,
        cCloud1,
        cCloud2,
        cCloud3,
        cOrbWisp,
        cBirdDark,
        cBirdMid,
        cBirdLight,
        bloodLunarPal,
        cMoonFlare,
        moonBoxX0,
        moonBoxY0,
        moonBoxW,
        moonBoxH,
        moonTerrain,
        nightSkyBase,
        nLight,
        nMid,
        nRing,
        nRingIn,
        nCloud1,
        nCloud2,
        nCloud3,
        nOrbWisp,
        skyBase,
        skyMask,
        cloudTile,
        stars,
        constellationNodes,
        constellationLinks,
        skyImg,
        skyOut,
    } = scene
    if (!skyImg || !skyOut || hzTop <= 0 || tileW <= 0) return

    const isTransitioning = isBlood && !life.bloodTransDone && nightSkyBase !== null
    const transU = isTransitioning ? Math.max(0, Math.min(1, life.bloodTransAge / Math.max(0.5, life.bloodTransDur))) : 1
    const phaseTick = isBlood ? Math.floor((((life.moonPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 96) : 0
    const transTick = isTransitioning ? Math.floor(transU * 140) : -1

    const shift = ((Math.floor(t * 4.5) % tileW) + tileW) % tileW
    const starTick = isDay ? 0 : Math.floor(t * 4)
    const motionTick = isDay || !isBlood || life.meteors.length > 0 ? Math.floor(t * 18) : starTick
    if (
        shift === scene.lastCloudShift &&
        starTick === scene.lastStarTick &&
        motionTick === scene.lastMotionTick &&
        phaseTick === scene.lastPhaseTick &&
        transTick === scene.lastTransTick
    ) {
        return
    }
    scene.lastCloudShift = shift
    scene.lastStarTick = starTick
    scene.lastMotionTick = motionTick
    scene.lastPhaseTick = phaseTick
    scene.lastTransTick = transTick

    // Spherical illumination vector for the Blood Moon's lunar phases
    const phaseAngle = isBlood ? life.moonPhase : 0
    const lx = Math.sin(phaseAngle)
    const ly = -0.18 * Math.sin(phaseAngle * 0.5)
    const lz = Math.cos(phaseAngle)
    const eclipseCorona = isBlood ? Math.max(0, (-Math.cos(phaseAngle) - 0.35) / 0.65) : 0

    // Smooth global cross-fade + radial crimson eclipse wave metrics
    const waveFront = isTransitioning ? ((transU - 0.10) / 0.78) * 1.24 : 2.0
    const moonMorph = isTransitioning ? Math.max(0, Math.min(1, (transU - 0.02) / 0.44)) : 1.0
    const globalFade = isTransitioning
        ? transU * transU * (3 - 2 * transU) * 0.65
        : 1.0
    const eclipseRingR = isTransitioning && transU < 0.62
        ? moonR + easeOutCubic(Math.min(1, transU / 0.58)) * maxTransDist * 0.52
        : -10

    const samplePhasedBloodMoonPx = (x: number, y: number, ct: number, maskVal: number): number => {
        if ((ct === 1 || ct === 2 || ct === 3)) {
            return ct === 1 ? cCloud1 : ct === 2 ? cCloud2 : cCloud3
        }
        const dx = x + 0.5 - mx
        const dy = y + 0.5 - my
        const rSafe = Math.max(1, moonR)
        const d = Math.hypot(dx, dy)
        const nx = dx / rSafe
        const ny = dy / rSafe
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
        const ndotl = nx * lx + ny * ly + nz * lz

        if (maskVal === 3) {
            // Dynamic outer limb rim: blazing scarlet on sunlit limb & full corona during Blood Eclipse
            const sunlit = ndotl + 0.32
            if (eclipseCorona > 0.15) {
                const pulse = 0.5 + 0.5 * Math.sin(t * 6 + Math.atan2(dy, dx) * 3)
                return eclipseCorona > 0.55 || pulse > 0.45 ? cRing : cRingIn
            }
            if (sunlit > 0.35) return ((x ^ y) & 1) === 0 || sunlit > 0.62 ? cRing : cRingIn
            if (sunlit > 0.0) return cRingIn
            return bloodLunarPal[2]
        }

        if (ct === 4 && (x & 1) === 0) {
            return ndotl > 0.1 ? cOrbWisp : bloodLunarPal[1]
        }

        let terrain = 0
        if (
            moonTerrain &&
            x >= moonBoxX0 &&
            x < moonBoxX0 + moonBoxW &&
            y >= moonBoxY0 &&
            y < moonBoxY0 + moonBoxH
        ) {
            terrain = moonTerrain[(y - moonBoxY0) * moonBoxW + (x - moonBoxX0)]
        }

        const bayerVal = BAYER[(x & 1) + ((y & 1) << 1)]
        if (ndotl > 0.14) {
            // Sunlit blood-moon surface with high-contrast lunar maria & volcanic crater ridges
            const litBoost = 0.55 + Math.min(1.0, ndotl * 1.15) * 1.25
            const shade = 1.6 + litBoost + terrain
            const idx = Math.max(2, Math.min(5, Math.floor(shade + bayerVal)))
            if (ndotl > 0.62 && terrain > 0.52 && d < rSafe * 0.86 && ((x + y) & 3) === 0) {
                return cMoonFlare
            }
            return bloodLunarPal[idx]
        } else if (ndotl > -0.22) {
            // Bayer-dithered crimson terminator sweeping across craters
            const term = (ndotl + 0.22) / 0.36 // 0..1 across shadow boundary
            const shade = term * 3.4 + terrain * 0.65
            const idx = Math.max(0, Math.min(4, Math.floor(shade + bayerVal)))
            return bloodLunarPal[idx]
        } else {
            // Dark side umbra + faint bruised crimson earthshine silhouettes
            const earthshine = 0.35 + terrain * 0.42
            const idx = Math.max(0, Math.min(2, Math.floor(earthshine + bayerVal * 0.85)))
            return bloodLunarPal[idx]
        }
    }

    const sampleNightPx = (x: number, y: number, p: number, ct: number, m: number): number => {
        if (!nightSkyBase) return skyBase[p]
        if (m === 0) return nightSkyBase[p]
        if (m === 1) return ct === 1 ? nCloud1 : ct === 2 ? nCloud2 : ct === 3 ? nCloud3 : nightSkyBase[p]
        return (ct === 1 || ct === 4) && (x & 1) === 0 ? nOrbWisp : nightSkyBase[p]
    }

    const computeBloodMixAt = (x: number, y: number, m: number): { alpha: number; spark: boolean } => {
        if (!isTransitioning) return { alpha: 1, spark: false }
        const b = BAYER[(x & 1) + ((y & 1) << 1)]
        if (m === 2 || m === 3) {
            // Moon orb smoothly cross-fades & blooms crimson from core to rim during Stage 1
            const dx = x + 0.5 - mx
            const dy = y + 0.5 - my
            const radialIn = 1.0 - Math.hypot(dx, dy) / Math.max(1, moonR)
            const threshold = moonMorph * 1.32 - 0.16
            const dVal = threshold - radialIn
            const band = Math.max(0, Math.min(1, (dVal + 0.16) / 0.32))
            const smoothBand = band * band * (3 - 2 * band)
            const dithered = Math.max(0, Math.min(1, smoothBand * 0.86 + (0.5 - b) * 0.18))
            const spark = Math.abs(dVal) < 0.025 && hash(x, y, starTick + 31) < 0.45
            return { alpha: Math.max(globalFade * 0.5, dithered), spark }
        }
        const nd = Math.hypot(x - mx, (y - my) * 1.12) / maxTransDist
        const diff = waveFront - nd
        const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
        const smoothBand = band * band * (3 - 2 * band)
        // Subtle Bayer texture inside the cross-fade gradient preserves crisp pixel-art character
        const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - b) * 0.20))
        const alpha = Math.max(globalFade * 0.42, dithered)
        const spark = Math.abs(diff) < 0.015 && hash(x, y, motionTick + 17) < 0.42
        return { alpha, spark }
    }

    for (let y = 0; y < hzTop; y++) {
        const rowSky = y * artW
        const rowTile = y * tileW
        for (let x = 0; x < artW; x++) {
            const p = rowSky + x
            const m = skyMask[p]
            const sx = x >= shift ? x - shift : x - shift + tileW
            const ct = cloudTile[rowTile + sx]

            if (isBlood) {
                const bloodCol =
                    m === 0
                        ? skyBase[p]
                        : m === 1
                          ? ct === 1
                              ? cCloud1
                              : ct === 2
                                ? cCloud2
                                : ct === 3
                                  ? cCloud3
                                  : skyBase[p]
                          : samplePhasedBloodMoonPx(x, y, ct, m)

                if (!isTransitioning || !nightSkyBase) {
                    skyOut[p] = bloodCol
                    continue
                }

                const { alpha, spark } = computeBloodMixAt(x, y, m)
                const nightCol = sampleNightPx(x, y, p, ct, m)
                let col = alpha >= 0.99 ? bloodCol : alpha <= 0.01 ? nightCol : mixPacked(nightCol, bloodCol, alpha)

                if (spark && m !== 0) {
                    col = mixPacked(col, ((x ^ y) & 1) === 0 ? cRing : cRingIn, 0.72)
                } else if (eclipseRingR > 0 && m !== 0 && alpha < 0.7) {
                    const ringDist = Math.abs(Math.hypot(x + 0.5 - mx, y + 0.5 - my) - eclipseRingR)
                    if (ringDist <= 1.2 && (ct === 0 || (ringDist < 0.65 && ((x + y) & 1) === 0))) {
                        col = mixPacked(col, ringDist < 0.55 ? cRing : cRingIn, 0.78)
                    }
                }
                skyOut[p] = col
            } else {
                if (m === 0) {
                    skyOut[p] = skyBase[p]
                } else {
                    if (m === 1) {
                        skyOut[p] = ct === 1 ? cCloud1 : ct === 2 ? cCloud2 : ct === 3 ? cCloud3 : skyBase[p]
                    } else {
                        skyOut[p] = (ct === 1 || ct === 4) && (x & 1) === 0 ? cOrbWisp : skyBase[p]
                    }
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

    // Standard Night Pixel: Twinkling Interactive Constellations (boosted on hover / sky click)
    if (!isDay && !isBlood) {
        const constDim = pack("#38BDF8")
        const constGlow = pack("#93C5FD")
        const constBright = pack("#E0F2FE")
        for (let i = 0; i < constellationLinks.length; i++) {
            const lk = constellationLinks[i]
            const glow = Math.max(0, Math.min(1, life.constellationGlow[lk.group] ?? 0))
            const dx = lk.x2 - lk.x1
            const dy = lk.y2 - lk.y1
            const steps = Math.max(Math.abs(dx), Math.abs(dy))
            if (steps < 2) continue
            const stride = glow > 0.35 ? 2 : 3
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 + lk.group * 1.7)
            const lineAlpha = 0.22 + pulse * 0.14 + glow * 0.52
            for (let s = 2; s <= steps - 2; s += stride) {
                const lx = Math.round(lk.x1 + (dx * s) / steps)
                const ly = Math.round(lk.y1 + (dy * s) / steps)
                if (lx < 0 || ly < 0 || lx >= artW || ly >= hzTop) continue
                const p = ly * artW + lx
                if (skyMask[p] !== 1) continue
                const sx = lx >= shift ? lx - shift : lx - shift + tileW
                if (cloudTile[ly * tileW + sx] !== 0) continue
                const lineCol = glow > 0.55 ? constGlow : constDim
                skyOut[p] = mixPacked(skyOut[p], lineCol, lineAlpha)
            }
        }
        for (let i = 0; i < constellationNodes.length; i++) {
            const nd = constellationNodes[i]
            const glow = Math.max(0, Math.min(1, life.constellationGlow[nd.group] ?? 0))
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + i * 1.1 + nd.group)
            const starCol = glow > 0.4 || pulse > 0.72 ? constBright : constGlow
            plotClear(nd.x, nd.y, starCol)
            if (glow > 0.28 || pulse > 0.8) {
                plotClear(nd.x - 1, nd.y, constGlow)
                plotClear(nd.x + 1, nd.y, constGlow)
                plotClear(nd.x, nd.y - 1, constGlow)
                plotClear(nd.x, nd.y + 1, constGlow)
            }
        }
    }

    // Blinking pixel stars + periodic shooting stars in Dark Mode only
    if (!isDay) {
        if (stars.length > 0) {
            const eclipseFlareBoost = isTransitioning && transU < 0.48 ? 1 + Math.sin((transU / 0.48) * Math.PI) * 0.45 : 1
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i]
                const raw = 0.5 + 0.5 * Math.sin(starTick * 0.24 * s.speed + s.phase)
                const w = Math.min(1, raw * raw * eclipseFlareBoost)

                const starMix = !isBlood
                    ? 0
                    : !isTransitioning
                      ? 1
                      : Math.max(
                            globalFade * 0.42,
                            Math.max(0, Math.min(1, (waveFront - Math.hypot(s.x - mx, (s.y - my) * 1.12) / maxTransDist + 0.14) / 0.28))
                        )
                const sMid = starMix >= 0.99 ? cMid : starMix <= 0.01 ? nMid : mixPacked(nMid, cMid, starMix)
                const sLight = starMix >= 0.99 ? cLight : starMix <= 0.01 ? nLight : mixPacked(nLight, cLight, starMix)
                const sRingIn = starMix >= 0.99 ? cRingIn : starMix <= 0.01 ? nRingIn : mixPacked(nRingIn, cRingIn, starMix)
                const sRing = starMix >= 0.99 ? cRing : starMix <= 0.01 ? nRing : mixPacked(nRing, cRing, starMix)

                if (s.kind === "dot") {
                    if (w < 0.16) continue
                    const col = w < 0.38 ? sMid : w < 0.65 ? sLight : w < 0.86 ? sRingIn : sRing
                    plotClear(s.x, s.y, col)
                } else {
                    if (w < 0.18) {
                        plotClear(s.x, s.y, sMid)
                    } else if (w < 0.45) {
                        plotClear(s.x, s.y, sLight)
                    } else if (w < 0.72) {
                        plotClear(s.x, s.y, sRingIn)
                        plotClear(s.x - 1, s.y, sLight)
                        plotClear(s.x + 1, s.y, sLight)
                        plotClear(s.x, s.y - 1, sLight)
                        plotClear(s.x, s.y + 1, sLight)
                    } else {
                        plotClear(s.x, s.y, sRing)
                        plotClear(s.x - 1, s.y, sRingIn)
                        plotClear(s.x + 1, s.y, sRingIn)
                        plotClear(s.x, s.y - 1, sRingIn)
                        plotClear(s.x, s.y + 1, sRingIn)
                        if (w >= 0.88) {
                            plotClear(s.x - 2, s.y, sLight)
                            plotClear(s.x + 2, s.y, sLight)
                            plotClear(s.x, s.y - 2, sLight)
                            plotClear(s.x, s.y + 2, sLight)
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

const NIGHT_LIFE_PALETTE = {
    hullDark: pack("#180F0C"),
    hullMid: pack("#362119"),
    hullTrim: pack("#523326"),
    cloakDark: pack("#0F172A"),
    cloakRim: pack("#334155"),
    lanternBody: pack("#451A03"),
    lanternWarm: pack("#F59E0B"),
    lanternGold: pack("#FBBF24"),
    lanternCore: pack("#FEF08A"),
    bioDeep: pack("#0E7490"),
    bioMid: pack("#22D3EE"),
    bioBright: pack("#67E8F9"),
    bioWhite: pack("#E0F2FE"),
    whaleOutline: pack("#030510"),
    whaleVoid: pack("#02040D"),
    whaleDark: pack("#0B102B"),
    whaleMid: pack("#172554"),
    whaleArmorEdge: pack("#3730A3"),
    whaleGlow: pack("#6366F1"),
    whaleLight: pack("#38BDF8"),
    whaleRim: pack("#7DD3FC"),
    whaleCrystalAlt: pack("#A78BFA"),
    whaleBelly: pack("#93C5FD"),
    whaleBellyDark: pack("#1E1B4B"),
    whaleSpirit: pack("#BAE6FD"),
    whaleEye: pack("#F8FAFC"),
}

function drawNightOceanLife(
    scene: Scene,
    actx: CanvasRenderingContext2D,
    t: number,
    adv: Adv,
    life: SkyLifeState,
    ptr: { x: number; over: number }
) {
    const { artW, artH, hzTop, waterTop, skyOut, skyClean, skyImg, hzRows, hzOut, hzImg, skyBase, out } = scene
    if (!out || artW < 42 || artH - waterTop < 18) return

    // Restore clean sky & horizon bands before drawing jumping whales or lantern glow across horizon
    if (skyOut && skyClean) {
        skyOut.set(skyClean)
    }
    if (hzOut && hzRows > 0) {
        hzOut.set(skyBase.subarray(hzTop * artW, waterTop * artW))
    }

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

    const blendPx = (pxX: number, pxY: number, col: number, alpha: number) => {
        if (pxX < 0 || pxX >= artW || pxY < 0 || pxY >= artH || alpha <= 0.02) return
        const a = Math.min(1, alpha)
        let buf: Uint32Array | null = null
        let idx = 0
        if (pxY >= waterTop) {
            buf = out
            idx = (pxY - waterTop) * artW + pxX
        } else if (pxY >= hzTop) {
            if (!hzOut) return
            buf = hzOut
            idx = (pxY - hzTop) * artW + pxX
        } else {
            if (!skyOut) return
            buf = skyOut
            idx = pxY * artW + pxX
        }
        buf[idx] = mixPacked(buf[idx], col, a)
    }

    const P = NIGHT_LIFE_PALETTE
    const rows = artH - waterTop
    const periodSec = Math.max(0.1, adv.periodMs / 1000)
    const omega = (2 * Math.PI) / periodSec

    // 1. Subtle natural bioluminescent plankton sparkles along undulating midnight wave crests
    const shimmerTick = Math.floor(t * 7)
    for (let r = 1; r < rows; r += 2) {
        const y = waterTop + r
        const depth = r / Math.max(1, rows - 1)
        const crestWave = Math.sin(y * 0.25 + omega * t)
        if (crestWave < 0.48) continue
        for (let x = 2; x < artW - 2; x += 3) {
            const hVal = hash(x + shimmerTick, y, Math.round(adv.seed) + 89)
            const nearPtr = ptr.over > 0.05 && Math.abs(x - ptr.x * artW) < artW * 0.10
            const threshold = nearPtr ? 0.915 : 0.962 - depth * 0.015
            if (hVal > threshold) {
                const col = hVal > 0.985 ? P.bioBright : P.bioMid
                blendPx(x, y, col, 0.55 + depth * 0.25)
                if (hVal > 0.985) blendPx(x + 1, y, P.bioDeep, 0.35)
            }
        }
    }

    // 2. Expanding concentric bioluminescent click ripple rings across the water surface
    for (let i = 0; i < life.bioRipples.length; i++) {
        const rp = life.bioRipples[i]
        const u = Math.max(0, Math.min(1, rp.age / Math.max(0.1, rp.life)))
        if (u >= 1) continue
        const fade = u < 0.14 ? u / 0.14 : Math.pow(1 - (u - 0.14) / 0.86, 1.35)
        for (let ring = 0; ring < 2; ring++) {
            const ru = u - ring * 0.22
            if (ru <= 0 || ru >= 1) continue
            const rx = Math.max(2, Math.round(ru * rp.maxR))
            const ry = Math.max(1, Math.round(rx * 0.38))
            const steps = Math.max(16, Math.round(rx * 4))
            for (let s = 0; s < steps; s++) {
                const ang = (s / steps) * Math.PI * 2
                const pxX = Math.round(rp.x + Math.cos(ang) * rx)
                const pxY = Math.round(rp.y + Math.sin(ang) * ry)
                if (pxY < waterTop || pxY >= artH) continue
                const col = ring === 0 && ru < 0.35 ? P.bioWhite : ring === 0 ? P.bioBright : P.bioMid
                blendPx(pxX, pxY, col, fade * (ring === 0 ? 0.88 : 0.52))
            }
        }
    }

    // 3. Transient pointer-wake & click bioluminescent plankton sparkles
    for (let i = 0; i < life.bioSparkles.length; i++) {
        const sp = life.bioSparkles[i]
        const p = Math.max(0, Math.min(1, sp.age / Math.max(0.1, sp.life)))
        if (p >= 1) continue
        const alpha = (p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8) * 0.92
        const pxX = Math.round(sp.x)
        const pxY = Math.round(sp.y)
        if (pxY >= waterTop && pxY < artH) {
            const col = sp.tone === 0 ? P.bioWhite : sp.tone === 1 ? P.bioBright : P.bioMid
            blendPx(pxX, pxY, col, alpha)
        }
    }

    // 4. Armored Crystal Narwhal Leviathan Choreography
    if (life.whalePhase !== "submerged") {
        const wu = Math.max(0, Math.min(1, life.whaleAge / Math.max(0.2, life.whaleDur)))
        const whaleScale =
            artW < 150
                ? Math.max(0.95, Math.min(1.25, artW / 95))
                : Math.min(1.75, Math.max(1.15, Math.min(artW / 205, artH / 138)))
        const wxBase = Math.round(artW * (0.15 + 0.70 * life.whaleNormX))
        const wyBase = Math.min(
            artH - 5,
            Math.max(waterTop + 5, Math.round(waterTop + rows * (0.28 + 0.36 * life.whaleNormY)))
        )
        const dir = life.whaleDir

        // Organic choppy churning sea foam mound & spray (high contrast against dark water)
        const drawChurningSurf = (cx: number, cy: number, halfSpan: number, intensity: number) => {
            if (intensity <= 0.05) return
            const surfTick = Math.floor(t * 7)
            for (let dx = -halfSpan; dx <= halfSpan; dx++) {
                const edgeFade = 1 - Math.pow(Math.abs(dx) / Math.max(1, halfSpan), 1.55)
                if (edgeFade <= 0.05) continue
                const n = hash(Math.round(cx + dx + surfTick), Math.round(cy), 71)
                const wave = 0.5 + 0.5 * Math.sin(dx * 0.52 + t * 6.0)
                const crestH = Math.round(edgeFade * intensity * (wave * 2.4 + n * 1.8))
                if (crestH <= 0 && n < 0.35) continue
                for (let h = 0; h <= crestH; h++) {
                    const py = cy - h
                    if (py < waterTop - 4) continue
                    const isPeak = h >= crestH - (edgeFade > 0.55 ? 1 : 0)
                    const col =
                        isPeak && (wave > 0.45 || n > 0.55)
                            ? P.whaleEye
                            : h > 0
                              ? P.bioWhite
                              : n > 0.4
                                ? P.bioBright
                                : P.bioMid
                    blendPx(
                        Math.round(cx + dx),
                        py,
                        col,
                        Math.min(1, edgeFade * intensity * (isPeak ? 1.0 : 0.88))
                    )
                }
                if (n > 0.78 && edgeFade > 0.35) {
                    blendPx(Math.round(cx + dx), cy - crestH - 2, P.whaleEye, Math.min(1, edgeFade * intensity * 0.92))
                }
            }
        }

        // Dramatic multi-tiered liquid crown & ballistic arcing water jets
        const drawOrganicSplash = (cx: number, cy: number, prog: number, spanScale: number) => {
            if (prog <= 0 || prog >= 1) return
            const env = prog < 0.16 ? prog / 0.16 : Math.pow(1 - (prog - 0.16) / 0.84, 1.05)
            if (env <= 0.04) return

            // 1. Wide frothy sea-foam collar at impact base
            const baseSpan = Math.max(6, Math.round((7 + prog * 15) * spanScale))
            drawChurningSurf(cx, cy, baseSpan, env * 1.32)

            // 2. Erupting jagged water crown walls fanning left & right from impact core
            const crownRise = Math.sin(Math.min(1, prog * 1.35) * Math.PI)
            if (crownRise > 0.08) {
                const wallHalf = Math.max(4, Math.round((5 + prog * 11) * spanScale))
                const maxCrownH = Math.max(4, Math.round(12.5 * spanScale * crownRise))
                for (let dx = -wallHalf; dx <= wallHalf; dx++) {
                    const uW = Math.abs(dx) / Math.max(1, wallHalf)
                    // Twin winged crown peaks peaking around uW = 0.35..0.75 with choppy central spray
                    const crownShape = Math.sin(Math.pow(uW, 0.75) * Math.PI) * 0.82 + (1 - uW) * 0.35
                    const jitter = hash(Math.round(cx + dx), Math.floor(t * 9), 137)
                    const colH = Math.round(maxCrownH * crownShape * (0.68 + jitter * 0.55))
                    if (colH <= 1) continue
                    for (let h = 1; h <= colH; h++) {
                        const py = cy - h
                        if (py < 0) continue
                        const hf = h / colH
                        const col =
                            hf > 0.78
                                ? P.whaleEye
                                : hf > 0.45
                                  ? P.bioWhite
                                  : hf > 0.20
                                    ? P.bioBright
                                    : P.bioMid
                        blendPx(Math.round(cx + dx), py, col, Math.min(1, env * (0.65 + hf * 0.35)))
                    }
                }
            }

            // 3. Eighteen asymmetric ballistic water jets curving high under gravity with crisp streaks
            const jets: ReadonlyArray<{ ang: number; spd: number; grav: number; tint: number; heavy: boolean }> = [
                { ang: -Math.PI * 0.86, spd: 22, grav: 34, tint: 0, heavy: false },
                { ang: -Math.PI * 0.79, spd: 29, grav: 35, tint: 0, heavy: true },
                { ang: -Math.PI * 0.73, spd: 34, grav: 36, tint: 1, heavy: true },
                { ang: -Math.PI * 0.67, spd: 25, grav: 31, tint: 0, heavy: false },
                { ang: -Math.PI * 0.61, spd: 38, grav: 37, tint: 0, heavy: true },
                { ang: -Math.PI * 0.56, spd: 30, grav: 32, tint: 1, heavy: false },
                { ang: -Math.PI * 0.51, spd: 40, grav: 38, tint: 0, heavy: true },
                { ang: -Math.PI * 0.47, spd: 33, grav: 34, tint: 1, heavy: false },
                { ang: -Math.PI * 0.42, spd: 39, grav: 37, tint: 0, heavy: true },
                { ang: -Math.PI * 0.37, spd: 28, grav: 33, tint: 1, heavy: false },
                { ang: -Math.PI * 0.32, spd: 35, grav: 36, tint: 0, heavy: true },
                { ang: -Math.PI * 0.26, spd: 27, grav: 34, tint: 1, heavy: false },
                { ang: -Math.PI * 0.20, spd: 30, grav: 35, tint: 0, heavy: true },
                { ang: -Math.PI * 0.14, spd: 21, grav: 33, tint: 2, heavy: false },
                { ang: -Math.PI * 0.70, spd: 19, grav: 27, tint: 1, heavy: false },
                { ang: -Math.PI * 0.53, spd: 22, grav: 28, tint: 0, heavy: false },
                { ang: -Math.PI * 0.44, spd: 21, grav: 27, tint: 1, heavy: false },
                { ang: -Math.PI * 0.30, spd: 20, grav: 29, tint: 1, heavy: false },
            ]
            for (let j = 0; j < jets.length; j++) {
                const jt = jets[j]
                const dtJ = prog * 0.96
                for (let tr = 0; tr < 4; tr++) {
                    const tj = Math.max(0, dtJ - tr * 0.068)
                    const jx = Math.round(cx + Math.cos(jt.ang) * jt.spd * spanScale * tj)
                    const jy = Math.round(
                        cy + Math.sin(jt.ang) * jt.spd * spanScale * tj + 0.5 * jt.grav * spanScale * tj * tj
                    )
                    if (jy > cy + 2 || jy < 0) continue
                    const col =
                        tr === 0 && jt.tint === 0
                            ? P.whaleEye
                            : tr <= 1
                              ? P.bioWhite
                              : tr === 2
                                ? P.bioBright
                                : P.bioMid
                    const alpha = Math.min(1, env * (1.0 - tr * 0.21))
                    blendPx(jx, jy, col, alpha)
                    if (jt.heavy && tr === 0) {
                        blendPx(jx + (Math.cos(jt.ang) >= 0 ? 1 : -1), jy, P.bioWhite, alpha * 0.85)
                        blendPx(jx, Math.max(0, jy - 1), P.bioBright, alpha * 0.75)
                    }
                }
            }
        }

        // Unified Armored Crystal Narwhal Leviathan renderer shared cleanly across prowl & breach phases
        const drawLeviathanPose = (
            centerX: number,
            centerY: number,
            pitch: number,
            phaseProg: number,
            underwaterGhostAlpha: number,
            mistAlpha: number
        ) => {
            const cosP = Math.cos(pitch)
            const sinP = Math.sin(pitch)
            const normX = -sinP
            const normY = cosP
            const bodyLen = Math.round(40 * whaleScale)
            const samples = 56

            type SpineNode = {
                cx: number
                cy: number
                rad: number
                f: number
            }
            const spineNodes: SpineNode[] = []
            for (let i = 0; i <= samples; i++) {
                const f = i / samples
                const localX = dir * (0.36 - f) * bodyLen
                const swimWave = Math.sin(f * 6.2 - t * 8.8) * (0.35 + f * 2.4) * whaleScale
                const localY = Math.sin(f * Math.PI) * -2.3 * whaleScale + swimWave
                const rx = centerX + localX * cosP - localY * sinP
                const ry = centerY + localX * sinP + localY * cosP

                let rad = 1.1
                if (f < 0.14) rad = 1.4 + Math.pow(f / 0.14, 0.78) * 3.4
                else if (f < 0.38) rad = 4.8 + Math.sin(((f - 0.14) / 0.24) * Math.PI) * 0.55
                else if (f < 0.88) rad = 4.8 - ((f - 0.38) / 0.50) * 3.45
                else rad = 1.35 - ((f - 0.88) / 0.12) * 0.45

                spineNodes.push({
                    cx: Math.round(rx),
                    cy: Math.round(ry),
                    rad: Math.max(1, rad * whaleScale),
                    f,
                })
            }

            // Underwater shadow / faint glowing rib & hull silhouette beneath wyBase
            if (underwaterGhostAlpha > 0.05) {
                for (let i = 0; i < spineNodes.length; i++) {
                    const nd = spineNodes[i]
                    const iRad = Math.round(nd.rad)
                    for (let oy = -iRad; oy <= iRad; oy++) {
                        for (let ox = -iRad; ox <= iRad; ox++) {
                            if (ox * ox + oy * oy > iRad * iRad + 0.3) continue
                            const py = nd.cy + oy
                            if (py <= wyBase || py > wyBase + Math.round(7.5 * whaleScale) || py >= artH) continue
                            const depthFade = Math.max(0, 1 - (py - wyBase) / (8 * whaleScale))
                            const isRibGlow =
                                nd.f > 0.30 &&
                                nd.f < 0.58 &&
                                Math.abs(nd.f * 18 - Math.round(nd.f * 18)) < 0.24 &&
                                oy >= -1
                            blendPx(
                                nd.cx + ox,
                                py,
                                isRibGlow ? P.whaleSpirit : P.whaleOutline,
                                depthFade * underwaterGhostAlpha * (isRibGlow ? 0.52 : 0.65)
                            )
                        }
                    }
                }
            }

            // 1. Long Razor-Tapered Spiral Crystal Lance jutting straight from armored brow socket
            const snoutNode = spineNodes[0]
            const hornLen = Math.round(18 * whaleScale)
            const drawSpiralLance = (isOutline: boolean) => {
                if (snoutNode.cy > wyBase + 2) return
                for (let h = 0; h <= hornLen; h++) {
                    const hf = h / Math.max(1, hornLen)
                    const forwardX = dir * (h * 1.0 + 0.5)
                    const upOffset = -0.35 * whaleScale
                    const hx = Math.round(snoutNode.cx + forwardX * cosP - upOffset * sinP)
                    const hy = Math.round(snoutNode.cy + forwardX * sinP + upOffset * cosP)
                    if (hy > wyBase) continue
                    const hRad = isOutline
                        ? hf < 0.75
                            ? 2
                            : 1
                        : hf < 0.22
                          ? Math.max(1, Math.round(1.6 * whaleScale))
                          : hf < 0.62
                            ? 1
                            : 0
                    for (let oy = -hRad; oy <= hRad; oy++) {
                        for (let ox = -hRad; ox <= hRad; ox++) {
                            if (ox * ox + oy * oy > hRad * hRad + 0.35 || hy + oy > wyBase) continue
                            if (isOutline) {
                                plot(hx + ox, hy + oy, P.whaleOutline)
                            } else if (h <= 1) {
                                plot(hx + ox, hy + oy, P.whaleArmorEdge)
                            } else {
                                const perp = ox * normX + oy * normY
                                const twist = Math.sin(h * 1.05 + perp * 1.4 - t * 3.5)
                                const col =
                                    hf > 0.82
                                        ? P.whaleEye
                                        : twist > 0.35
                                          ? P.whaleSpirit
                                          : twist > -0.22
                                            ? P.whaleLight
                                            : P.whaleCrystalAlt
                                plot(hx + ox, hy + oy, col)
                            }
                        }
                    }
                }
            }

            // 2. Armored Blade-Tipped Crescent Tail Flukes
            const tailBase = spineNodes[spineNodes.length - 1]
            const tailWingSpan = Math.round(9.5 * whaleScale)
            const drawFlukePass = (isOutline: boolean) => {
                if (tailBase.cy > wyBase + 6 * whaleScale) return
                for (const lobeSign of [-1, 1] as const) {
                    for (let k = 1; k <= tailWingSpan; k++) {
                        const kf = k / tailWingSpan
                        const sweepBack = dir * (-bodyLen * 0.02 - Math.pow(kf, 1.38) * 6.0 * whaleScale)
                        const spreadOut = lobeSign * k * 0.96
                        const fx = Math.round(tailBase.cx + sweepBack * cosP - spreadOut * sinP)
                        const fy = Math.round(tailBase.cy + sweepBack * sinP + spreadOut * cosP)
                        if (fy > wyBase) continue
                        const lRad = isOutline
                            ? Math.max(1, Math.round((1 - kf * 0.72) * 2.1 * whaleScale) + 1)
                            : Math.max(0, Math.round((1 - kf * 0.80) * 1.9 * whaleScale))
                        for (let oy = -lRad; oy <= lRad; oy++) {
                            for (let ox = -lRad; ox <= lRad; ox++) {
                                if (ox * ox + oy * oy > lRad * lRad + 0.3 || fy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(fx + ox, fy + oy, P.whaleOutline)
                                } else {
                                    const col =
                                        kf > 0.78
                                            ? P.whaleEye
                                            : kf > 0.56
                                              ? P.whaleSpirit
                                              : kf > 0.34
                                                ? P.whaleLight
                                                : lobeSign < 0
                                                  ? P.whaleArmorEdge
                                                  : P.whaleMid
                                    plot(fx + ox, fy + oy, col)
                                }
                            }
                        }
                    }
                }
            }

            // 3. Swept-Back Armored Helm Horns, Faceted Crystal Spine Clusters & Wing-Blade Pectoral Fin
            const browNode = spineNodes[Math.round(samples * 0.10)]
            const jawNode = spineNodes[Math.round(samples * 0.14)]
            const pecNode = spineNodes[Math.round(samples * 0.28)]
            const pecLen = Math.round(10.5 * whaleScale)
            const crystalSpecs: ReadonlyArray<{ f: number; len: number; lean: number; subLen: number }> = [
                { f: 0.21, len: 4.5, lean: 2.2, subLen: 2.5 },
                { f: 0.33, len: 6.2, lean: 3.0, subLen: 3.4 },
                { f: 0.46, len: 7.4, lean: 3.6, subLen: 4.0 },
                { f: 0.59, len: 5.8, lean: 2.8, subLen: 3.0 },
                { f: 0.73, len: 4.2, lean: 2.0, subLen: 2.2 },
            ]

            const drawArmorAndCrystals = (isOutline: boolean) => {
                if (browNode.cy <= wyBase + 2) {
                    const crestLen = Math.round(6.8 * whaleScale)
                    for (let h = 0; h <= crestLen; h++) {
                        const hf = h / Math.max(1, crestLen)
                        const backLean = -dir * hf * 5.2 * whaleScale
                        const upDist = -browNode.rad * 0.65 - h * 0.72
                        const hx = Math.round(browNode.cx + backLean * cosP - upDist * sinP)
                        const hy = Math.round(browNode.cy + backLean * sinP + upDist * cosP)
                        if (hy > wyBase) continue
                        const rH = isOutline ? 1 : 0
                        for (let oy = -rH; oy <= rH; oy++) {
                            for (let ox = -rH; ox <= rH; ox++) {
                                if (hy + oy > wyBase) continue
                                plot(
                                    hx + ox,
                                    hy + oy,
                                    isOutline ? P.whaleOutline : hf > 0.7 ? P.whaleSpirit : hf > 0.35 ? P.whaleRim : P.whaleArmorEdge
                                )
                            }
                        }
                    }
                }
                if (jawNode.cy <= wyBase) {
                    const spurLen = Math.round(4.0 * whaleScale)
                    for (let h = 0; h <= spurLen; h++) {
                        const hf = h / Math.max(1, spurLen)
                        const backLean = -dir * hf * 3.0 * whaleScale
                        const downDist = jawNode.rad * 0.75 + h * 0.55
                        const jx = Math.round(jawNode.cx + backLean * cosP - downDist * sinP)
                        const jy = Math.round(jawNode.cy + backLean * sinP + downDist * cosP)
                        if (jy > wyBase) continue
                        if (isOutline) {
                            plot(jx, jy - 1, P.whaleOutline)
                            plot(jx, jy + 1, P.whaleOutline)
                            plot(jx - dir, jy, P.whaleOutline)
                        } else {
                            plot(jx, jy, hf > 0.65 ? P.whaleRim : P.whaleArmorEdge)
                        }
                    }
                }

                for (let c = 0; c < crystalSpecs.length; c++) {
                    const spec = crystalSpecs[c]
                    const sNode = spineNodes[Math.round(samples * spec.f)]
                    if (!sNode || sNode.cy > wyBase + 4) continue
                    const cLen = Math.round(spec.len * whaleScale)
                    for (let h = 0; h <= cLen; h++) {
                        const hf = h / Math.max(1, cLen)
                        const backLean = -dir * hf * spec.lean * whaleScale
                        const upDist = -sNode.rad * 0.68 - h * 0.94
                        const fx = Math.round(sNode.cx + backLean * cosP - upDist * sinP)
                        const fy = Math.round(sNode.cy + backLean * sinP + upDist * cosP)
                        if (fy > wyBase) continue
                        const rf = isOutline ? 1 : hf < 0.35 && whaleScale > 1.05 ? 1 : 0
                        for (let oy = -rf; oy <= rf; oy++) {
                            for (let ox = -rf; ox <= rf; ox++) {
                                if (Math.abs(ox) + Math.abs(oy) > rf || fy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(fx + ox, fy + oy, P.whaleOutline)
                                } else {
                                    const leadingFacet = ox * dir >= 0
                                    const col =
                                        hf > 0.74
                                            ? P.whaleEye
                                            : hf > 0.42 && leadingFacet
                                              ? P.whaleSpirit
                                              : leadingFacet
                                                ? P.whaleLight
                                                : P.whaleCrystalAlt
                                    plot(fx + ox, fy + oy, col)
                                }
                            }
                        }
                    }
                    const subLen = Math.round(spec.subLen * whaleScale)
                    for (let h = 0; h <= subLen; h++) {
                        const hf = h / Math.max(1, subLen)
                        const backLean = -dir * (1.2 + hf * spec.lean * 0.95) * whaleScale
                        const upDist = -sNode.rad * 0.62 - h * 0.72
                        const fx = Math.round(sNode.cx + backLean * cosP - upDist * sinP)
                        const fy = Math.round(sNode.cy + backLean * sinP + upDist * cosP)
                        if (fy > wyBase) continue
                        if (isOutline) {
                            plot(fx - 1, fy, P.whaleOutline)
                            plot(fx + 1, fy, P.whaleOutline)
                            plot(fx, fy - 1, P.whaleOutline)
                        } else {
                            plot(fx, fy, hf > 0.65 ? P.whaleSpirit : P.whaleCrystalAlt)
                        }
                    }
                }

                if (pecNode.cy <= wyBase) {
                    for (let p = 0; p <= pecLen; p++) {
                        const pf = p / Math.max(1, pecLen)
                        const backSweep = -dir * (Math.pow(pf, 1.2) * 5.8 * whaleScale)
                        const downExtend = pecNode.rad * 0.55 + p * 0.84
                        const pfx = Math.round(pecNode.cx + backSweep * cosP - downExtend * sinP)
                        const pfy = Math.round(pecNode.cy + backSweep * sinP + downExtend * cosP)
                        if (pfy > wyBase) continue
                        const rPec = isOutline
                            ? Math.max(1, Math.round((1 - pf * 0.65) * 1.9 * whaleScale) + 1)
                            : Math.max(0, Math.round((1 - pf * 0.72) * 1.8 * whaleScale))
                        for (let oy = -rPec; oy <= rPec; oy++) {
                            for (let ox = -rPec; ox <= rPec; ox++) {
                                if (ox * ox + oy * oy > rPec * rPec + 0.3 || pfy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(pfx + ox, pfy + oy, P.whaleOutline)
                                } else {
                                    const isFrontEdge = ox * dir > 0
                                    const isPlateJoint = Math.floor(pf * 4) !== Math.floor((pf - 0.08) * 4)
                                    plot(
                                        pfx + ox,
                                        pfy + oy,
                                        pf > 0.76
                                            ? P.whaleEye
                                            : isFrontEdge
                                              ? P.whaleRim
                                              : isPlateJoint
                                                ? P.whaleOutline
                                                : P.whaleMid
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // PASS 1: Crisp deep abyssal outline above waterline
            for (let i = 0; i < spineNodes.length; i++) {
                const nd = spineNodes[i]
                if (nd.cy - nd.rad > wyBase) continue
                const oRad = Math.round(nd.rad) + 1
                for (let oy = -oRad; oy <= oRad; oy++) {
                    for (let ox = -oRad; ox <= oRad; ox++) {
                        if (ox * ox + oy * oy > oRad * oRad + 0.35 || nd.cy + oy > wyBase) continue
                        plot(nd.cx + ox, nd.cy + oy, P.whaleOutline)
                    }
                }
            }
            drawSpiralLance(true)
            drawFlukePass(true)
            drawArmorAndCrystals(true)

            // PASS 2: Overlapping sapphire-indigo armored carapace & hollowed spectral ribcage cavity
            for (let i = 0; i < spineNodes.length; i++) {
                const nd = spineNodes[i]
                if (nd.cy - nd.rad > wyBase) continue
                const iRad = Math.max(1, Math.round(nd.rad))
                const f = nd.f
                const platePhase = f * 13
                const plateStep = Math.floor(platePhase)
                const armorSeam = Math.abs(platePhase - Math.round(platePhase)) < 0.085 && f > 0.14 && f < 0.90
                const plateEdgeHighlight = Math.abs(platePhase - Math.floor(platePhase) - 0.16) < 0.09 && f > 0.14 && f < 0.90

                for (let oy = -iRad; oy <= iRad; oy++) {
                    for (let ox = -iRad; ox <= iRad; ox++) {
                        if (ox * ox + oy * oy > iRad * iRad + 0.35) continue
                        const py = nd.cy + oy
                        if (py > wyBase) continue

                        const dvProj = (ox * normX + oy * normY) / Math.max(1, iRad)
                        const inRibHollow = f >= 0.30 && f <= 0.58 && dvProj > -0.15 && dvProj < 0.62
                        const isHollowRim =
                            f >= 0.28 &&
                            f <= 0.60 &&
                            !inRibHollow &&
                            dvProj > -0.32 &&
                            dvProj < 0.78 &&
                            (f < 0.31 || f > 0.57 || dvProj < -0.13 || dvProj > 0.60)

                        let col = (plateStep & 1) === 0 ? P.whaleMid : P.whaleDark
                        if (inRibHollow) {
                            col = P.whaleVoid
                        } else if (isHollowRim) {
                            col = P.whaleGlow
                        } else if (armorSeam && dvProj < 0.45) {
                            col = P.whaleOutline
                        } else if (plateEdgeHighlight && dvProj < 0.25) {
                            col = P.whaleArmorEdge
                        } else if (dvProj < -0.68) {
                            col = dvProj < -0.84 ? P.whaleRim : P.whaleLight
                        } else if (dvProj < -0.30) {
                            col = P.whaleArmorEdge
                        } else if (dvProj > 0.50) {
                            col = f < 0.28 ? P.whaleBellyDark : P.whaleDark
                        } else if (f < 0.21) {
                            col = dvProj < 0.15 ? P.whaleMid : P.whaleDark
                        }
                        plot(nd.cx + ox, py, col)
                    }
                }
            }

            // Glowing gill vents on armored collar
            for (let g = 0; g < 3; g++) {
                const gNode = spineNodes[Math.round(samples * (0.21 + g * 0.022))]
                if (!gNode || gNode.cy > wyBase) continue
                for (let k = -1; k <= 1; k++) {
                    const gx = Math.round(gNode.cx + normX * (k * 0.9 - 0.1))
                    const gy = Math.round(gNode.cy + normY * (k * 0.9 - 0.1))
                    if (gy <= wyBase - 1) {
                        plot(gx, gy, k === 0 ? P.whaleSpirit : P.whaleGlow)
                    }
                }
            }

            // Ghostly Exposed Ribcage + Pulsing Astral Core
            const coreNode = spineNodes[Math.round(samples * 0.39)]
            if (coreNode && coreNode.cy <= wyBase - 1) {
                const cxCore = Math.round(coreNode.cx + normX * coreNode.rad * 0.18)
                const cyCore = Math.round(coreNode.cy + normY * coreNode.rad * 0.18)
                if (cyCore <= wyBase - 1) {
                    const pulse = 0.65 + 0.35 * Math.sin(t * 7.5)
                    blendPx(cxCore, cyCore, P.whaleEye, pulse)
                    blendPx(cxCore - 1, cyCore, P.whaleCrystalAlt, pulse * 0.75)
                    blendPx(cxCore + 1, cyCore, P.whaleCrystalAlt, pulse * 0.75)
                    blendPx(cxCore, cyCore - 1, P.whaleLight, pulse * 0.8)
                    blendPx(cxCore, cyCore + 1, P.whaleLight, pulse * 0.8)
                }
            }
            const ribFracs = [0.33, 0.385, 0.44, 0.495, 0.55]
            for (let r = 0; r < ribFracs.length; r++) {
                const rf = ribFracs[r]
                const rNode = spineNodes[Math.round(samples * rf)]
                if (!rNode || rNode.cy > wyBase) continue
                const ribSteps = Math.max(4, Math.round(rNode.rad * 0.82))
                for (let k = 0; k <= ribSteps; k++) {
                    const kf = k / ribSteps
                    const arcBack = -dir * Math.sin(kf * Math.PI * 0.75) * 1.8 * whaleScale
                    const dropDist = (-0.10 + kf * 0.68) * rNode.rad
                    const rx = Math.round(rNode.cx + arcBack * cosP - dropDist * sinP)
                    const ry = Math.round(rNode.cy + arcBack * sinP + dropDist * cosP)
                    if (ry <= wyBase && ry >= 0) {
                        const col = kf < 0.25 ? P.whaleEye : kf < 0.65 ? P.whaleSpirit : P.whaleCrystalAlt
                        plot(rx, ry, col)
                    }
                }
            }

            drawSpiralLance(false)
            drawFlukePass(false)
            drawArmorAndCrystals(false)

            // Fierce glowing moonlit-cyan eye recessed cleanly beneath armored brow ridge
            const eyeNode = spineNodes[Math.round(samples * 0.10)]
            if (eyeNode.cy <= wyBase) {
                const ex = Math.round(eyeNode.cx + normX * eyeNode.rad * 0.08)
                const ey = Math.round(eyeNode.cy + normY * eyeNode.rad * 0.08)
                if (ey <= wyBase - 1) {
                    plot(ex - dir, ey, P.whaleGlow)
                    plot(ex, ey, P.whaleLight)
                    plot(ex + dir, ey, P.whaleEye)
                }
            }

            // Swirling ghostly ice-cyan & amethyst mist aura drifting off the exposed ribcage & crystal spines
            if (mistAlpha > 0.05) {
                for (let m = 0; m < 18; m++) {
                    const mFrac = 0.22 + (m / 18) * 0.56
                    const mn = spineNodes[Math.round(samples * mFrac)]
                    if (!mn) continue
                    const drift = (phaseProg * 2.8 + m * 0.21) % 1
                    const swirlX = Math.sin(t * 5.8 + m * 1.4) * 2.4 * whaleScale
                    const mx = Math.round(mn.cx - dir * drift * 8 * whaleScale + swirlX)
                    const my = Math.round(mn.cy - drift * 5.8 * whaleScale + (m % 2 === 0 ? -1 : 1) * 1.8)
                    if (my <= wyBase && my >= 0) {
                        const mistCol = m % 3 === 0 ? P.whaleEye : m % 2 === 0 ? P.whaleCrystalAlt : P.whaleSpirit
                        blendPx(mx, my, mistCol, (1 - drift) * 0.80 * mistAlpha)
                    }
                }
            }
        }

        // Shared continuous breach trajectory math so prowl(1.0) aligns 1:1 in pose AND velocity with breach(0.0)
        const travelSpan = 50 * whaleScale * dir
        const launchDepth = 10.5 * whaleScale
        const arcHeight = Math.max(22, 33 * whaleScale)
        const xAtBreach = (u: number) => wxBase + (u - 0.5) * travelSpan
        const yAtBreach = (u: number) => {
            const su = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI)
            return wyBase + launchDepth - su * (0.85 + 0.15 * su) * (arcHeight + launchDepth)
        }
        const breachPitchAt = (u: number) => {
            const du = 0.012
            const vx = xAtBreach(Math.min(1, u + du)) - xAtBreach(Math.max(0, u - du))
            const vy = yAtBreach(Math.min(1, u + du)) - yAtBreach(Math.max(0, u - du))
            return dir === 1 ? Math.atan2(vy, vx) : Math.atan2(-vy, -vx)
        }
        const launchX = Math.round(wxBase - 23 * whaleScale * dir)
        const plungeX = Math.round(wxBase + 22 * whaleScale * dir)

        if (life.whalePhase === "spout") {
            // Smooth surface-prowl -> underwater coil -> upward surge matching breach(0.0) position, pitch, and velocity
            const centerX = wxBase - dir * (48 - 23 * (0.1 * wu + 0.9 * wu * wu)) * whaleScale
            const breachStartPitch = breachPitchAt(0)
            let centerY = wyBase + 5.0 * whaleScale
            let pitch = dir * -0.30
            let mistAlpha = 0.65
            let surfX = Math.round(centerX + dir * 4 * whaleScale)
            let surfStrength = 0.72
            if (wu < 0.52) {
                const p = wu / 0.52
                centerY = wyBase + (5.0 - Math.sin(p * Math.PI) * 3.2) * whaleScale
                pitch = dir * (-0.30 + 0.52 * p)
                const skimFade = Math.sin(p * Math.PI)
                surfStrength = 0.45 + skimFade * 0.55
            } else {
                const q = (wu - 0.52) / 0.48
                const coilSmooth = q * q * (3 - 2 * q)
                const q2 = q * q
                const q3 = q2 * q
                const p0 = 5.0 * whaleScale
                const m0 = 9.28 * whaleScale
                const p1 = launchDepth
                const m1 = -((0.48 * 2.15) / 2.5) * 0.85 * Math.PI * (arcHeight + launchDepth)
                centerY =
                    wyBase +
                    (2 * q3 - 3 * q2 + 1) * p0 +
                    (q3 - 2 * q2 + q) * m0 +
                    (-2 * q3 + 3 * q2) * p1 +
                    (q3 - q2) * m1
                pitch = dir * 0.22 + (breachStartPitch - dir * 0.22) * coilSmooth
                mistAlpha = 0.65 + 0.35 * coilSmooth
                const targetX = Math.round(xAtBreach(0))
                surfX = Math.round(surfX + (targetX - surfX) * coilSmooth)
                surfStrength = 0.45 + 0.27 * coilSmooth
            }

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.90, mistAlpha)

            // Continuous churning wake tracking the surging horn smoothly into the breach burst
            drawChurningSurf(surfX, wyBase, Math.round(14.5 * whaleScale), surfStrength)
            if (wu < 0.75) {
                const skimFade = wu < 0.52 ? Math.sin((wu / 0.52) * Math.PI) : Math.max(0, 1 - (wu - 0.52) / 0.23)
                for (let sp = 0; sp < 8; sp++) {
                    const sProg = (wu * 2.5 + sp * 0.19) % 1
                    const sx = Math.round(surfX - dir * (2 + sProg * 13) * whaleScale)
                    const sy = Math.round(wyBase - Math.sin(sProg * Math.PI) * (4 + (sp % 3) * 2.2) * whaleScale)
                    if (sy <= wyBase && sy >= 0) {
                        blendPx(sx, sy, sProg < 0.4 ? P.whaleEye : P.bioBright, (1 - sProg * 0.75) * skimFade * 0.9)
                    }
                }
            }
            if (wu > 0.82) {
                drawOrganicSplash(launchX, wyBase, ((wu - 0.82) / 0.18) * 0.16, whaleScale * 1.22)
            }
        } else if (life.whalePhase === "breach") {
            const centerX = xAtBreach(wu)
            const centerY = yAtBreach(wu)
            const pitch = breachPitchAt(wu)
            const jumpArc = Math.sin(wu * Math.PI)

            // Underwater abyssal shadow fades in smoothly below airborne leviathan
            const shadowFade = Math.min(1, wu / 0.16)
            if (shadowFade > 0.02) {
                const shHW = Math.max(5, Math.round(15 * whaleScale * (1 - jumpArc * 0.34)))
                for (let dy = 1; dy <= Math.round(4 * whaleScale); dy++) {
                    for (let dx = -shHW + dy; dx <= shHW - dy; dx++) {
                        if (((dx + dy) & 3) === 0 && dy >= 2) continue
                        blendPx(
                            Math.round(centerX) + dx,
                            wyBase + dy,
                            P.whaleOutline,
                            0.65 * (0.4 + jumpArc * 0.6) * shadowFade
                        )
                    }
                }
            }

            if (wu < 0.34) {
                drawOrganicSplash(launchX, wyBase, 0.16 + (wu / 0.34) * 0.84, whaleScale * 1.22)
            }
            if (wu > 0.78) {
                drawOrganicSplash(plungeX, wyBase, ((wu - 0.78) / 0.22) * 0.24, whaleScale * 1.48)
            }

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.90 - 0.20 * wu, 1.0)
            drawChurningSurf(Math.round(centerX), wyBase, Math.round(15 * whaleScale), 0.72 + jumpArc * 0.22)
        } else if (life.whalePhase === "splash") {
            // Dramatic high-energy dive splash crown & settling white-cyan surf where the leviathan plunged in
            drawOrganicSplash(plungeX, wyBase, 0.24 + wu * 0.76, whaleScale * 1.50)
            drawChurningSurf(plungeX, wyBase, Math.round(15 * whaleScale), Math.max(0.05, 1 - wu * 0.9) * 1.2)
        }
    }

    // 5. Drifting Wooden Lantern Boat with Warm Amber Flame & Water Reflections
    const boatY = Math.min(artH - 6, waterTop + Math.max(8, Math.round(rows * 0.48)))
    const bobY = Math.round(Math.sin(omega * t * 0.48) * 0.7)
    const bx = Math.round(artW * life.boatNormX)
    const by = boatY + bobY
    const dir = life.boatDir
    const flicker = 0.84 + 0.16 * (Math.sin(t * 9.3) * 0.6 + Math.cos(t * 15.1) * 0.4)

    const lanternX = bx + dir * 8
    const swayShift = Math.sin(t * 2.8) > 0.55 ? 1 : Math.sin(t * 2.8) < -0.55 ? -1 : 0
    const lx = lanternX + swayShift
    const ly = by - 6

    // Warm golden ambient pixel halo around lantern (Bayer-dithered softly over night sea/sky)
    const haloRad = 7
    for (let oy = -haloRad; oy <= haloRad; oy++) {
        for (let ox = -haloRad; ox <= haloRad; ox++) {
            const d = Math.hypot(ox, oy)
            if (d > haloRad || d < 0.5) continue
            const bv = BAYER[((lx + ox) & 1) + (((ly + oy) & 1) << 1)]
            const str = (1 - d / haloRad) * flicker
            if (str + (bv - 0.375) * 0.24 <= 0.16) continue
            const haloCol = d < 2.6 ? P.lanternGold : P.lanternWarm
            blendPx(lx + ox, ly + oy, haloCol, str * 0.34)
        }
    }

    // Warm golden-amber reflection ribbon rippling beneath the skiff & lantern
    for (let dy = 1; dy <= 7; dy++) {
        const wShift = Math.round(Math.sin(t * 2.7 + dy * 1.15) * 1.1)
        const refHalf = Math.max(1, 5 - Math.floor(dy * 0.55))
        for (let dx = -refHalf; dx <= refHalf; dx++) {
            if (((dx + dy + Math.floor(t * 2.2)) & 3) === 0 && dy >= 3) continue
            plot(bx + dx + wShift, by + dy, P.hullDark)
        }
        if (((dy + Math.floor(t * 4.5)) & 1) === 0 || dy <= 2) {
            const glowCol = dy <= 2 ? P.lanternGold : P.lanternWarm
            blendPx(lx + wShift, by + dy, glowCol, (1 - dy / 8) * 0.78 * flicker)
            if (dy <= 4) {
                blendPx(lx + wShift - dir, by + dy, P.lanternWarm, (1 - dy / 6) * 0.42 * flicker)
            }
        }
    }

    // Cloaked Ferryman / Lantern Keeper silhouette seated mid-boat
    plot(bx - dir, by - 4, P.cloakDark)
    plot(bx, by - 4, P.cloakDark)
    plot(bx - dir, by - 5, P.cloakDark)
    plot(bx, by - 5, P.cloakRim)
    plot(bx - dir, by - 6, P.cloakDark)
    plot(bx, by - 6, P.cloakDark)
    plot(bx, by - 7, P.cloakRim)
    plot(bx - dir, by - 7, P.cloakDark)

    // Subtle wooden hull (facing `dir`)
    plot(bx - 7 * dir, by - 3, P.hullDark)
    plot(bx + 7 * dir, by - 3, P.hullDark)
    for (let dx = -6; dx <= 6; dx++) {
        plot(bx + dx, by - 3, Math.abs(dx) >= 4 ? P.hullTrim : P.hullMid)
    }
    for (let dx = -6; dx <= 6; dx++) {
        plot(bx + dx, by - 2, Math.abs(dx) === 6 ? P.hullDark : P.hullMid)
    }
    for (let dx = -5; dx <= 5; dx++) {
        plot(bx + dx, by - 1, P.hullDark)
    }
    for (let dx = -4; dx <= 4; dx++) {
        plot(bx + dx, by, P.hullDark)
    }

    // Bow lantern pole & swaying glowing warm lantern
    plot(bx + 5 * dir, by - 4, P.hullTrim)
    plot(bx + 6 * dir, by - 5, P.hullTrim)
    plot(bx + 6 * dir, by - 6, P.hullTrim)
    plot(bx + 7 * dir, by - 7, P.hullTrim)
    plot(bx + 8 * dir, by - 7, P.lanternBody)
    plot(lx, ly - 1, P.lanternBody)
    plot(lx, ly, flicker > 0.84 ? P.lanternCore : P.lanternGold)
    plot(lx, ly + 1, P.lanternWarm)

    // Subtle cyan bioluminescent bow ripples pushed by the drifting boat
    const bowSpark = Math.floor(t * 2.5) & 1
    blendPx(bx + 7 * dir + bowSpark * dir, by, P.bioMid, 0.65)
    blendPx(bx - 7 * dir - bowSpark * dir, by, P.bioDeep, 0.45)

    if (skyImg) actx.putImageData(skyImg, 0, 0)
    if (hzImg) actx.putImageData(hzImg, 0, hzTop)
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
    outline: pack("#070002"),
    bodyDeep: pack("#1E0207"),
    bodyDark: pack("#36050F"),
    bodyMid: pack("#580A19"),
    bodyLight: pack("#841227"),
    bodyRim: pack("#B91C3C"),
    bodySpot: pack("#DC2626"),
    sucker: pack("#FCA5A5"),
    suckerDim: pack("#9F1239"),
    eyeSocket: pack("#0B0002"),
    eyeSlit: pack("#040001"),
    eyeGlow: pack("#EF4444"),
    eyeBright: pack("#FEF08A"),
    boneLight: pack("#EAD8BE"),
    boneDark: pack("#8F6D59"),
    foamDark: pack("#881337"),
    foamMid: pack("#E11D48"),
    foamLight: pack("#FDA4AF"),
    bubbleShine: pack("#FFF1F2"),
    reflDark: pack("#140105"),
    reflMid: pack("#3B0711"),
}

const KRAKEN_SEQUENCE: ReadonlyArray<{ mode: KrakenMode; dur: number }> = [
    { mode: "peek", dur: 4.8 },
    { mode: "roar", dur: 4.8 },
    { mode: "idle", dur: 7.5 },
    { mode: "tentacles", dur: 5.6 },
    { mode: "idle", dur: 8.5 },
    { mode: "lurk", dur: 4.4 },
    { mode: "rise", dur: 6.2 },
    { mode: "idle", dur: 8.5 },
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
    if (mode === "roar") {
        return [
            { dx: Math.round(-23 * scale), maxH: Math.round(28 * scale) },
            { dx: Math.round(-13 * scale), maxH: Math.round(16 * scale) },
            { dx: Math.round(13 * scale), maxH: Math.round(16 * scale) },
            { dx: Math.round(23 * scale), maxH: Math.round(28 * scale) },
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

function spawnKrakenSmokeBurst(
    life: SkyLifeState,
    artW: number,
    artH: number,
    waterTop: number,
    count: number,
    heightSpread: number,
    includeEmbers: boolean
) {
    if (life.krakenSmoke.length >= 72) return
    const { kx, baseWaterY, scale } = getKrakenMetrics(artW, artH, waterTop, life.krakenNormX, life.krakenNormY)
    const room = 72 - life.krakenSmoke.length
    const total = Math.min(room, count)
    for (let i = 0; i < total; i++) {
        const angle = (Math.random() - 0.5) * Math.PI * 1.1
        const spreadX = (Math.random() - 0.5) * 34 * scale
        const spawnY = baseWaterY - Math.random() * heightSpread * scale + (Math.random() - 0.5) * 4 * scale
        const maxR = (3.2 + Math.random() * 4.2) * scale
        life.krakenSmoke.push({
            x: kx + spreadX,
            y: spawnY,
            vx: Math.sin(angle) * (8 + Math.random() * 16) * scale + spreadX * 0.32,
            vy: -(6 + Math.random() * 14) * scale,
            radius: Math.max(1.2, maxR * 0.35),
            maxRadius: maxR,
            seed: Math.floor(Math.random() * 997),
            age: 0,
            life: 0.95 + Math.random() * 0.95,
            ember: includeEmbers && Math.random() < 0.38,
        })
    }
}

const SKY_CREATURE_PALETTE = {
    core: pack("#050001"),
    fold: pack("#180207"),
    trim: pack("#3A0612"),
    rim: pack("#640C1E"),
    eye: pack("#EF4444"),
    eyeBlaze: pack("#FFE4E6"),
    auraAbyss: pack("#240005"),
    auraDark: pack("#58030D"),
    auraMid: pack("#A40919"),
    auraBright: pack("#EF233C"),
    auraCore: pack("#FF9EAB"),
    trailCore: pack("#0B0003"),
    trailRim: pack("#480615"),
}

let flyerTrailAlphaBuf = new Uint8Array(0)
let flyerTrailColBuf = new Uint32Array(0)
const flyerTrailTouched: number[] = []

function resetFlyerCloak(life: SkyLifeState) {
    const d = life.flyerDir
    life.flyerPrevX = life.flyerX
    life.flyerPrevY = life.flyerY
    life.flyerVx = 0
    life.flyerYaw = life.flyerPhase === "hover" ? 0 : d
    life.flyerYawVel = 0
    life.cloakTrail = -d * 3.8
    life.cloakTrailVel = 0
    life.cloakLift = 0
    life.cloakLiftVel = 0
    life.flyerTrail = []
    life.flyerTrailAcc = 0
}

function stepCloakPhysics(life: SkyLifeState, dt: number, t: number) {
    if (dt <= 0) return
    const safeDt = Math.min(0.05, dt)
    const d = life.flyerDir
    const vx = (life.flyerX - life.flyerPrevX) / safeDt
    const vy = (life.flyerY - life.flyerPrevY) / safeDt
    life.flyerVx = vx
    const horizSpeed = Math.abs(vx)
    const speed = Math.hypot(vx, vy)
    const eu = life.encounterActive ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur))) : -1
    const isAuraBurst = eu >= 0.32 && eu < 0.72
    const isDive = !life.encounterActive && life.flyerPhase === "dive" && life.flyerAge / Math.max(0.5, life.flyerDur) < 0.78
    const isFrontIdle =
        life.encounterActive ||
        life.flyerPhase === "hover" ||
        (life.flyerPhase === "idle" && horizSpeed < 4.5)
    const targetYaw = isFrontIdle ? 0 : d

    // Age and prune short motion-blur path trail samples
    for (let i = life.flyerTrail.length - 1; i >= 0; i--) {
        life.flyerTrail[i].age += safeDt
        if (life.flyerTrail[i].age >= life.flyerTrail[i].life) {
            life.flyerTrail.splice(i, 1)
        }
    }

    // Critically damped spring integration for yaw rotation + cloak trail & lift
    const substeps = Math.max(1, Math.ceil(safeDt / (1 / 60)))
    const h = safeDt / substeps
    const kYaw = 48
    const cYaw = 14
    const kTrail = 32
    const cTrail = 10.0
    const kLift = 26
    const cLift = 8.8

    for (let s = 0; s < substeps; s++) {
        const aYaw = (targetYaw - life.flyerYaw) * kYaw - life.flyerYawVel * cYaw
        life.flyerYawVel += aYaw * h
        life.flyerYaw += life.flyerYawVel * h
        if (life.flyerYaw > 1) {
            life.flyerYaw = 1
            life.flyerYawVel = 0
        } else if (life.flyerYaw < -1) {
            life.flyerYaw = -1
            life.flyerYawVel = 0
        }

        const absYaw = Math.min(1, Math.abs(life.flyerYaw))
        const sYaw = absYaw * absYaw * (3 - 2 * absYaw)
        const gust = Math.sin(t * 2.1) * 1.05 + Math.cos(t * 3.4) * 0.65
        const frontTrail = isAuraBurst ? Math.sin(t * 8.2) * 2.2 : gust * 1.45 - vx * 0.14
        const sideTrail = -vx * 0.18 - d * (3.6 + Math.min(4.8, horizSpeed * 0.11) + gust)
        const baseTrail = isDive
            ? -d * 11.0
            : frontTrail + (sideTrail - frontTrail) * sYaw
        const targetTrail = Math.max(-13.0, Math.min(13.0, baseTrail))

        const baseLift = isDive
            ? -3.4 + Math.sin(t * 5.2) * 0.45
            : isAuraBurst
              ? -2.8 + Math.sin(t * 7.5) * 0.65
              : -vy * 0.18 - Math.min(1.8, horizSpeed * 0.05) + Math.sin(t * 2.7) * 0.55
        const targetLift = Math.max(-4.5, Math.min(2.4, baseLift))

        const aTrail = (targetTrail - life.cloakTrail) * kTrail - life.cloakTrailVel * cTrail
        life.cloakTrailVel += aTrail * h
        life.cloakTrail += life.cloakTrailVel * h

        const aLift = (targetLift - life.cloakLift) * kLift - life.cloakLiftVel * cLift
        life.cloakLiftVel += aLift * h
        life.cloakLift += life.cloakLiftVel * h
    }

    // Emit path-following motion-blur samples only while actively flying/drifting
    if (life.flyerPhase !== "hover" && life.flyerPhase !== "absent" && speed > 7.5) {
        life.flyerTrailAcc += safeDt
        const last = life.flyerTrail[life.flyerTrail.length - 1]
        const distSq = last
            ? (life.flyerX - last.x) * (life.flyerX - last.x) +
              (life.flyerY - last.y) * (life.flyerY - last.y)
            : 999
        if (life.flyerTrailAcc >= 0.032 && distSq >= 2.25) {
            life.flyerTrailAcc = 0
            const trailLife = Math.min(0.28, 0.14 + Math.min(0.14, speed * 0.0025))
            life.flyerTrail.push({
                x: life.flyerX,
                y: life.flyerY,
                yaw: life.flyerYaw,
                cloakTrail: life.cloakTrail,
                cloakLift: life.cloakLift,
                isDive,
                age: 0,
                life: trailLife,
            })
            if (life.flyerTrail.length > 8) {
                life.flyerTrail.shift()
            }
        }
    } else {
        life.flyerTrailAcc = 0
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
    const isPixelVisible = (pxX: number, pxY: number) => {
        if (pxX < 0 || pxX >= artW || pxY < 0 || pxY >= hzTop) return -1
        const p = pxY * artW + pxX
        // Occlude behind distant coastal hills at left/right margins; never clip on Blood Moon rim
        const atSideHill = pxX < artW * 0.09 || pxX > artW * 0.91
        if (atSideHill && skyMask[p] === 0 && pxY >= hzTop - 7) return -1
        return p
    }
    const plotPx = (pxX: number, pxY: number, col: number) => {
        const p = isPixelVisible(pxX, pxY)
        if (p < 0) return
        skyOut[p] = col
    }

    const phase = life.flyerPhase
    const d = life.flyerDir
    const hairFlutter = Math.sin(t * 4.8) > 0.2 ? 1 : 0

    const renderCreaturePose = (
        putPx: (pxX: number, pxY: number, col: number, wisp?: boolean) => void,
        bx: number,
        by: number,
        yawVal: number,
        cloakTrailVal: number,
        cloakLiftVal: number,
        isDivePose: boolean,
        isGhost: boolean
    ) => {
        const absYaw = Math.min(1, Math.abs(yawVal))
        const sYaw = absYaw * absYaw * (3 - 2 * absYaw)
        const turnDir: 1 | -1 = Math.abs(yawVal) < 0.04 ? d : yawVal >= 0 ? 1 : -1

        // 1. Continuous Yaw-Interpolated Physics Cloak
        const cloakLen = isDivePose ? 9.4 : 14.0
        const startY = isDivePose ? by - 4.0 : by - 6.0
        const steps = isGhost ? 16 : 34

        for (let s = 0; s <= steps; s++) {
            const u = s / steps
            const waveL = Math.sin(t * 3.9 - u * 3.3) * (0.35 + u * 0.85)
            const waveR = Math.cos(t * 3.6 - u * 3.1) * (0.35 + u * 0.85)
            const waveFront = turnDir > 0 ? waveR : waveL
            const waveBack = turnDir > 0 ? waveL : waveR
            const waveSide = Math.sin(t * 4.2 - u * 3.8) * (0.6 + u * 1.45)

            const hemNotch = u > 0.82 ? Math.sin(u * (20 + 2 * sYaw) + t * (2.8 + 0.4 * sYaw)) * (0.5 + 0.1 * sYaw) : 0
            const yFloat = startY + u * cloakLen + cloakLiftVal * (0.65 + 0.35 * sYaw) * (u * u) + hemNotch
            const u11 = Math.pow(u, 1.1)
            const swayFront = cloakTrailVal * 0.42 * u11

            const frontEdgeFront = bx + turnDir * (2.8 + u * 2.3) + swayFront + turnDir * Math.max(-0.25, waveFront)
            const frontEdgeSide = bx - turnDir * (isDivePose ? 0.5 + u * 4.4 : 0.4 + u * 0.35)
            const frontEdge = frontEdgeFront + (frontEdgeSide - frontEdgeFront) * sYaw

            const backEdgeFront = bx - turnDir * (2.8 + u * 2.3) + swayFront - turnDir * Math.max(-0.25, waveBack)
            const desiredBackSide = bx - turnDir * (2.6 + u * 2.1) + cloakTrailVal * Math.pow(u, 1.12) - turnDir * waveSide
            const desiredBack = backEdgeFront + (desiredBackSide - backEdgeFront) * sYaw

            const minWidth = (2.8 + u * 2.3) * 2 * (1 - sYaw) + (1.8 + u * 2.5) * sYaw
            const relBack = (frontEdge - desiredBack) * turnDir
            const backEdge = relBack < minWidth ? frontEdge - turnDir * minWidth : desiredBack

            const py = Math.round(yFloat)
            const x0 = Math.round(Math.min(frontEdge, backEdge))
            const x1 = Math.round(Math.max(frontEdge, backEdge))
            for (let px = x0; px <= x1; px++) {
                putPx(px, py, isGhost ? C.trailCore : C.core)
                if (sYaw > 0.45 && u > 0.3 && Math.abs(cloakLiftVal) > 0.7) {
                    putPx(px, py + 1, isGhost ? C.trailCore : C.core)
                }
            }

            if (isGhost) {
                if (u > 0.18 && u < 0.95) {
                    const backPx = Math.round(backEdge)
                    putPx(backPx, py, C.trailRim)
                    if (s % 2 === 0) {
                        putPx(backPx - turnDir, py, C.trailRim, true)
                    }
                }
            } else if (u > 0.08 && u < 0.96) {
                const p1Ratio = 0.25 * (1 - sYaw) + (0.42 + Math.sin(t * 3.6 - u * 3.0) * 0.08) * sYaw
                const p2Ratio = 0.75 * (1 - sYaw) + 0.74 * sYaw
                const pleat1 = Math.round(frontEdge + (backEdge - frontEdge) * p1Ratio)
                const pleat2 = Math.round(frontEdge + (backEdge - frontEdge) * p2Ratio)
                putPx(pleat1, py, C.fold)
                if (sYaw < 0.75 || u > 0.24) putPx(pleat2, py, C.fold)

                const backPx = Math.round(backEdge)
                const backRim = waveBack * (1 - sYaw) + waveSide * sYaw > 0.22 && u > 0.2 ? C.rim : C.trim
                putPx(backPx, py, backRim)
                if (sYaw < 0.5) {
                    const frontPx = Math.round(frontEdge)
                    putPx(frontPx, py, waveFront > 0.2 && u > 0.2 ? C.rim : C.trim)
                }
            }
        }

        // Twin swallowtail hem tips (solid figure only)
        if (!isGhost) {
            const hemY = startY + cloakLen + cloakLiftVal * (0.65 + 0.35 * sYaw)
            const swayEnd = cloakTrailVal * 0.42
            const outerSideHemX = bx - turnDir * 4.7 + cloakTrailVal - turnDir * Math.sin(t * 4.2 - 3.8) * 1.8
            const midSideHemX = (bx - turnDir * 0.8 + outerSideHemX) * 0.5
            const tipAX = (bx - turnDir * 5.0 + swayEnd) * (1 - sYaw) + outerSideHemX * sYaw
            const tipBX = (bx + turnDir * 5.0 + swayEnd) * (1 - sYaw) + midSideHemX * sYaw
            const tipWaveL = Math.round(Math.sin(t * 4.5) * 0.7)
            const tipWaveR = Math.round(Math.cos(t * 4.2) * 0.7)
            const tipWaveA = (turnDir > 0 ? tipWaveL : tipWaveR) * (1 - sYaw) + Math.round(Math.sin(t * 5.1) * 0.8) * sYaw
            const tipWaveB = (turnDir > 0 ? tipWaveR : tipWaveL) * (1 - sYaw) + Math.round(Math.cos(t * 4.4) * 0.8) * sYaw
            for (let k = 1; k <= 3; k++) {
                const txA = Math.round(tipAX - turnDir * (k * (0.45 + 0.2 * sYaw)))
                const tyA = Math.round(hemY + k * 0.6 + tipWaveA * (0.35 + 0.05 * sYaw))
                putPx(txA, tyA, k === 3 ? C.trim : C.core)

                if (sYaw < 0.65 || k <= 2) {
                    const stepB = (0.45 * (1 - sYaw) - 0.4 * sYaw)
                    const txB = Math.round(tipBX + turnDir * (k * stepB))
                    const tyB = Math.round(hemY + k * (0.6 - 0.05 * sYaw) + tipWaveB * (0.35 + 0.05 * sYaw))
                    putPx(txB, tyB, k === 3 ? C.trim : k === 2 && sYaw >= 0.65 ? C.fold : C.core)
                }
            }
        }

        const euRender = life.encounterActive ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur))) : -1
        const blazeEyes = euRender >= 0.34 && euRender < 0.68
        const pickCol = (col: number) => {
            if (!isGhost) return blazeEyes && col === C.eye ? C.eyeBlaze : col
            if (col === C.eye) return C.trailCore
            if (col === C.rim || col === C.trim) return C.trailRim
            return C.trailCore
        }

        // 2. Rigid Detailed Unhooded Humanoid Silhouette with Front -> 3/4 -> Side Animated Rotation
        if (isDivePose && absYaw >= 0.45) {
            const divePts: ReadonlyArray<[number, number, number]> = [
                [3, -8, C.rim], [4, -8, C.trim],
                [2, -7, C.core], [3, -7, C.core], [4, -7, C.core], [5, -7, C.core],
                [1, -7, C.trim], [0 - hairFlutter, -7, C.fold],
                [2, -6, C.core], [3, -6, C.core], [4, -6, C.core], [5, -6, C.core], [6, -6, C.core],
                [3, -5, C.core], [4, -5, C.core], [5, -5, C.core],
                [5, -6, C.eye],
                [1, -6, C.rim], [0, -6, C.trim],
                [1, -5, C.core], [2, -5, C.core], [0, -5, C.fold],
                [-1, -4, C.trim], [0, -4, C.core], [1, -4, C.core], [2, -4, C.core], [3, -4, C.core],
                [-2, -3, C.core], [-1, -3, C.core], [0, -3, C.fold], [1, -3, C.core], [2, -3, C.core], [3, -3, C.trim],
                [-3, -2, C.core], [-2, -2, C.core], [-1, -2, C.fold], [0, -2, C.core], [1, -2, C.core], [2, -2, C.core],
                [-3, -1, C.core], [-2, -1, C.core], [-1, -1, C.core], [0, -1, C.fold], [1, -1, C.core],
                [-4, 0, C.core], [-3, 0, C.core], [-2, 0, C.core], [-1, 0, C.fold], [0, 0, C.core],
                [-5, 1, C.core], [-4, 1, C.core], [-3, 1, C.fold], [-2, 1, C.core], [-1, 1, C.core],
                [-6, 2, C.core], [-5, 2, C.core], [-4, 2, C.core], [-3, 2, C.core],
                [-7, 3, C.trim], [-6, 3, C.core], [-5, 3, C.core], [-4, 3, C.core],
                [-7, 4, C.fold], [-6, 4, C.core],
            ]
            for (let i = 0; i < divePts.length; i++) {
                putPx(bx + divePts[i][0] * turnDir, by + divePts[i][1], pickCol(divePts[i][2]))
            }
        } else if (absYaw < 0.24) {
            const frontPts: ReadonlyArray<[number, number, number]> = [
                [-1, -11, C.rim], [0, -11, C.trim], [1, -11, C.rim],
                [-2 - hairFlutter, -10, C.trim], [-1, -10, C.core], [0, -10, C.core], [1, -10, C.core], [2 + hairFlutter, -10, C.trim],
                [-2, -9, C.core], [-1, -9, C.eye], [0, -9, C.core], [1, -9, C.eye], [2, -9, C.core],
                [-1, -8, C.core], [0, -8, C.core], [1, -8, C.core],

                [-3, -8, C.rim], [-2, -8, C.trim], [2, -8, C.trim], [3, -8, C.rim],
                [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.trim], [1, -7, C.core], [2, -7, C.core], [3, -7, C.trim],

                [-3, -6, C.rim], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.fold], [1, -6, C.core], [2, -6, C.trim], [3, -6, C.rim],
                [-3, -5, C.core], [-2, -5, C.fold], [-1, -5, C.core], [0, -5, C.trim], [1, -5, C.core], [2, -5, C.fold], [3, -5, C.core],

                [-3, -4, C.trim], [-2, -4, C.core], [-1, -4, C.fold], [0, -4, C.core], [1, -4, C.fold], [2, -4, C.core], [3, -4, C.trim],
                [-2, -3, C.core], [-1, -3, C.fold], [0, -3, C.trim], [1, -3, C.fold], [2, -3, C.core],
                [-2, -2, C.core], [-1, -2, C.core], [0, -2, C.fold], [1, -2, C.core], [2, -2, C.core],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

                [-2, 1, C.core], [-1, 1, C.fold], [0, 1, C.core], [1, 1, C.fold], [2, 1, C.core],
                [-2, 2, C.core], [-1, 2, C.core], [0, 2, C.fold], [1, 2, C.core], [2, 2, C.core],
                [-2, 3, C.core], [-1, 3, C.fold], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core],
                [-2, 4, C.core], [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
                [-2, 5, C.trim], [-1, 5, C.core], [0, 5, C.fold], [1, 5, C.core], [2, 5, C.trim],
                [-1, 6, C.core], [0, 6, C.fold], [1, 6, C.core],
                [-1, 7, C.core], [1, 7, C.core],
                [-1, 8, C.trim], [1, 8, C.trim],
            ]
            for (let i = 0; i < frontPts.length; i++) {
                putPx(bx + frontPts[i][0], by + frontPts[i][1], pickCol(frontPts[i][2]))
            }
        } else if (absYaw < 0.72) {
            const threeQuarterPts: ReadonlyArray<[number, number, number]> = [
                [0, -11, C.rim], [1, -11, C.trim], [2, -11, C.rim],
                [-2 - hairFlutter, -10, C.trim], [-1, -10, C.core], [0, -10, C.core], [1, -10, C.core], [2, -10, C.core], [3, -10, C.trim],
                [-2, -9, C.fold], [-1, -9, C.core], [0, -9, C.eye], [1, -9, C.core], [2, -9, C.eye], [3, -9, C.core],
                [-1, -8, C.core], [0, -8, C.core], [1, -8, C.core], [2, -8, C.core],

                [-3, -8, C.rim], [-2, -8, C.trim], [3, -8, C.rim],
                [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.fold], [1, -7, C.trim], [2, -7, C.core], [3, -7, C.trim],

                [-3, -6, C.rim], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.core], [1, -6, C.fold], [2, -6, C.trim], [3, -6, C.rim],
                [-3, -5, C.core], [-2, -5, C.fold], [-1, -5, C.core], [0, -5, C.fold], [1, -5, C.trim], [2, -5, C.core], [3, -5, C.core],

                [-3, -4, C.trim], [-2, -4, C.core], [-1, -4, C.core], [0, -4, C.fold], [1, -4, C.trim], [2, -4, C.core], [3, -4, C.trim],
                [-2, -3, C.core], [-1, -3, C.fold], [0, -3, C.core], [1, -3, C.fold], [2, -3, C.core], [3, -3, C.core],
                [-2, -2, C.core], [-1, -2, C.core], [0, -2, C.fold], [1, -2, C.trim], [2, -2, C.core],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

                [-2, 1, C.core], [-1, 1, C.fold], [0, 1, C.core], [1, 1, C.fold], [2, 1, C.core],
                [-2, 2, C.core], [-1, 2, C.core], [0, 2, C.fold], [1, 2, C.trim], [2, 2, C.core],
                [-2, 3, C.core], [-1, 3, C.fold], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core],
                [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
                [-1, 5, C.core], [0, 5, C.core], [1, 5, C.fold], [2, 5, C.trim],
                [-1, 6, C.core], [0, 6, C.fold], [1, 6, C.core],
                [-1, 7, C.core], [1, 7, C.trim],
                [0, 8, C.fold],
            ]
            for (let i = 0; i < threeQuarterPts.length; i++) {
                putPx(bx + threeQuarterPts[i][0] * turnDir, by + threeQuarterPts[i][1], pickCol(threeQuarterPts[i][2]))
            }
        } else {
            const movingFast = phase === "enter" || phase === "exit" || phase === "circle"
            const lean = movingFast ? 1 : 0
            const uprightPts: ReadonlyArray<[number, number, number]> = [
                [0 + lean, -11, C.rim], [1 + lean, -11, C.trim],
                [-2 + lean - hairFlutter, -10, C.trim], [-1 + lean, -10, C.core], [0 + lean, -10, C.core], [1 + lean, -10, C.core], [2 + lean, -10, C.core],
                [-2 + lean, -9, C.fold], [-1 + lean, -9, C.core], [0 + lean, -9, C.core], [1 + lean, -9, C.core], [2 + lean, -9, C.core], [3 + lean, -9, C.core],
                [-1 + lean, -8, C.core], [0 + lean, -8, C.core], [1 + lean, -8, C.core], [2 + lean, -8, C.core],
                [2 + lean, -9, C.eye],

                [-2, -8, C.rim], [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.fold], [1, -7, C.core], [2, -7, C.trim],

                [-3, -6, C.rim], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.core], [1, -6, C.fold], [2, -6, C.core], [3, -6, C.trim],
                [-3, -5, C.core], [-2, -5, C.core], [-1, -5, C.fold], [0, -5, C.core], [1, -5, C.fold], [2, -5, C.core], [3, -5, C.core],

                [-2, -4, C.core], [-1, -4, C.core], [0, -4, C.fold], [1, -4, C.trim], [2, -4, C.core], [3, -4, C.trim],
                [-2, -3, C.core], [-1, -3, C.fold], [0, -3, C.core], [1, -3, C.fold], [2, -3, C.core], [3, -3, C.core],
                [-2, -2, C.core], [-1, -2, C.core], [0, -2, C.fold], [1, -2, C.core], [2, -2, C.core],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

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
                putPx(bx + uprightPts[i][0] * turnDir, by + uprightPts[i][1], pickCol(uprightPts[i][2]))
            }
        }
    }

    // 0. Render Short Fading Motion-Blur Path Trail Behind Moving Figure
    if (life.flyerTrail.length > 0) {
        const needed = artW * hzTop
        if (flyerTrailAlphaBuf.length < needed) {
            flyerTrailAlphaBuf = new Uint8Array(needed)
            flyerTrailColBuf = new Uint32Array(needed)
        }
        flyerTrailTouched.length = 0

        for (let g = 0; g < life.flyerTrail.length; g++) {
            const sample = life.flyerTrail[g]
            const uAge = Math.max(0, Math.min(1, sample.age / Math.max(0.05, sample.life)))
            const ghostAlpha = Math.pow(1 - uAge, 1.5) * 0.44
            if (ghostAlpha <= 0.02) continue
            const baseByte = Math.max(1, Math.min(255, Math.round(ghostAlpha * 255)))
            const wispByte = Math.max(1, Math.min(255, Math.round(ghostAlpha * 0.56 * 255)))

            const stampGhostPx = (pxX: number, pxY: number, col: number, wisp = false) => {
                const p = isPixelVisible(pxX, pxY)
                if (p < 0) return
                const aByte = wisp ? wispByte : baseByte
                if (flyerTrailAlphaBuf[p] === 0) {
                    flyerTrailTouched.push(p)
                }
                if (aByte >= flyerTrailAlphaBuf[p]) {
                    flyerTrailAlphaBuf[p] = aByte
                    flyerTrailColBuf[p] = col
                }
            }

            renderCreaturePose(
                stampGhostPx,
                Math.round(sample.x),
                Math.round(sample.y),
                sample.yaw,
                sample.cloakTrail,
                sample.cloakLift,
                sample.isDive,
                true
            )
        }

        for (let i = 0; i < flyerTrailTouched.length; i++) {
            const p = flyerTrailTouched[i]
            const alpha = flyerTrailAlphaBuf[p] / 255
            flyerTrailAlphaBuf[p] = 0
            if (alpha <= 0) continue
            const col = flyerTrailColBuf[p]
            const dst = skyOut[p]
            const sr = col & 0xff
            const sg = (col >>> 8) & 0xff
            const sb = (col >>> 16) & 0xff
            const dr = dst & 0xff
            const dg = (dst >>> 8) & 0xff
            const db = (dst >>> 16) & 0xff
            const inv = 1 - alpha
            const rr = Math.round(dr * inv + sr * alpha)
            const rg = Math.round(dg * inv + sg * alpha)
            const rb = Math.round(db * inv + sb * alpha)
            skyOut[p] = ((255 << 24) | (rb << 16) | (rg << 8) | rr) >>> 0
        }
        flyerTrailTouched.length = 0
    }

    // Helper to alpha-blend a crisp pixel onto skyOut for the roaring power-up flame aura
    const blendSkyPx = (pxX: number, pxY: number, col: number, alpha: number) => {
        if (alpha <= 0.03) return
        const p = isPixelVisible(pxX, pxY)
        if (p < 0) return
        const a = Math.min(1, alpha)
        const inv = 1 - a
        const sr = col & 0xff
        const sg = (col >>> 8) & 0xff
        const sb = (col >>> 16) & 0xff
        const dst = skyOut[p]
        const dr = dst & 0xff
        const dg = (dst >>> 8) & 0xff
        const db = (dst >>> 16) & 0xff
        skyOut[p] =
            ((255 << 24) |
                (Math.round(db * inv + sb * a) << 16) |
                (Math.round(dg * inv + sg * a) << 8) |
                Math.round(dr * inv + sr * a)) >>>
            0
    }

    const euAura = life.encounterActive
        ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
        : -1
    const hasFlameAura = euAura >= 0.28 && euAura < 0.78
    const auraEnv = hasFlameAura
        ? euAura < 0.34
            ? easeOutCubic((euAura - 0.28) / 0.06)
            : euAura > 0.64
              ? 1 - easeOutCubic((euAura - 0.64) / 0.14)
              : 1
        : 0
    const burstSpike =
        hasFlameAura && euAura >= 0.32 && euAura < 0.46
            ? Math.sin(((euAura - 0.32) / 0.14) * Math.PI) * 0.28
            : 0

    const bx = Math.round(life.flyerX) + (hasFlameAura && auraEnv > 0.75 ? Math.round(Math.sin(t * 52) * 0.55) : 0)
    const by = Math.round(life.flyerY)
    const yaw = life.flyerYaw
    const absYaw = Math.min(1, Math.abs(yaw))
    const sYaw = absYaw * absYaw * (3 - 2 * absYaw)
    const turnDir: 1 | -1 = Math.abs(yaw) < 0.04 ? d : yaw >= 0 ? 1 : -1
    const isDive = !life.encounterActive && phase === "dive" && life.flyerAge / Math.max(0.5, life.flyerDur) < 0.78

    // Perspective Demonic Magic Circle Geometry Directly Beneath the Floating Figure's Feet
    const circleCenterY = by + 11
    const circlePower = Math.min(1.2, auraEnv + burstSpike)
    const circleRx = Math.round(13 + circlePower * 6)
    const circleRy = Math.max(5, Math.round(circleRx * 0.36))

    const drawMagicCircleFloor = () => {
        if (!hasFlameAura || auraEnv <= 0.04) return
        const baseAlpha = auraEnv * 0.92
        const rotCW = t * 1.85
        const rotCCW = -t * 1.35

        // Helper to rasterize crisp glowing elliptical segments across the magic circle plane
        const drawEllipseLine = (
            x0: number,
            y0: number,
            x1: number,
            y1: number,
            col: number,
            alpha: number,
            glowCol?: number
        ) => {
            const dist = Math.hypot(x1 - x0, y1 - y0)
            const steps = Math.max(4, Math.ceil(dist * 1.35))
            for (let s = 0; s <= steps; s++) {
                const f = s / steps
                const px = Math.round(x0 + (x1 - x0) * f)
                const py = Math.round(y0 + (y1 - y0) * f)
                if (glowCol !== undefined) {
                    blendSkyPx(px, py + 1, glowCol, alpha * 0.38)
                }
                blendSkyPx(px, py, col, alpha)
            }
        }

        // 0. Elliptical crimson aura floor glow pool beneath the figure's feet
        for (let dy = -circleRy - 1; dy <= circleRy + 1; dy++) {
            for (let dx = -circleRx - 2; dx <= circleRx + 2; dx++) {
                const normD = Math.hypot(dx / Math.max(1, circleRx), dy / Math.max(1, circleRy))
                if (normD > 1.08) continue
                const radialFade = (1 - normD / 1.08) * auraEnv
                if (normD < 0.25) {
                    blendSkyPx(bx + dx, circleCenterY + dy, C.auraMid, radialFade * 0.55)
                } else {
                    blendSkyPx(bx + dx, circleCenterY + dy, C.auraAbyss, radialFade * 0.42)
                }
            }
        }

        // 1. Inner concentric rings + pulsing center summoning seal
        const ringSamples = 72
        for (let i = 0; i < ringSamples; i++) {
            const ang = (i / ringSamples) * Math.PI * 2
            const cosA = Math.cos(ang)
            const sinA = Math.sin(ang)

            // Middle inner ring (0.68 R)
            const mx = Math.round(bx + cosA * (circleRx * 0.68))
            const my = Math.round(circleCenterY + sinA * (circleRy * 0.68))
            blendSkyPx(mx, my, C.auraBright, baseAlpha * 0.78)

            // Center core binding ring (0.24 R) directly beneath feet
            if (i % 2 === 0) {
                const cx0 = Math.round(bx + cosA * (circleRx * 0.24))
                const cy0 = Math.round(circleCenterY + sinA * (circleRy * 0.24))
                blendSkyPx(cx0, cy0, C.auraCore, baseAlpha * 0.88)
            }

            // Back half of outer ring & rune band (drawn behind cloak/flames; front half drawn cleanly in pass 3)
            if (sinA < 0) {
                const ox = Math.round(bx + cosA * circleRx)
                const oy = Math.round(circleCenterY + sinA * circleRy)
                const rimPulse = Math.sin(ang * 5 - t * 9) * 0.3 + 0.7
                blendSkyPx(ox, oy - 1, C.auraMid, baseAlpha * 0.45)
                blendSkyPx(ox, oy, rimPulse > 0.82 ? C.auraCore : C.auraBright, baseAlpha * 0.78)

                const rxInner = Math.round(bx + cosA * (circleRx * 0.84))
                const ryInner = Math.round(circleCenterY + sinA * (circleRy * 0.84))
                blendSkyPx(rxInner, ryInner, C.auraMid, baseAlpha * 0.62)
            }
        }

        // 2. Counter-rotating inscribed demonic square/diamond sigil (4 vertices at 0.68 R)
        for (let q = 0; q < 4; q++) {
            const a0 = rotCCW + (q / 4) * Math.PI * 2
            const a1 = rotCCW + (((q + 1) % 4) / 4) * Math.PI * 2
            drawEllipseLine(
                bx + Math.cos(a0) * (circleRx * 0.68),
                circleCenterY + Math.sin(a0) * (circleRy * 0.68),
                bx + Math.cos(a1) * (circleRx * 0.68),
                circleCenterY + Math.sin(a1) * (circleRy * 0.68),
                C.auraMid,
                baseAlpha * 0.72
            )
        }

        // 3. Rotating inverted demonic 5-pointed pentagram star across the full interior (0.82 R)
        for (let v = 0; v < 5; v++) {
            const a0 = rotCW + (v / 5) * Math.PI * 2
            const a1 = rotCW + (((v + 2) % 5) / 5) * Math.PI * 2
            drawEllipseLine(
                bx + Math.cos(a0) * (circleRx * 0.82),
                circleCenterY + Math.sin(a0) * (circleRy * 0.82),
                bx + Math.cos(a1) * (circleRx * 0.82),
                circleCenterY + Math.sin(a1) * (circleRy * 0.82),
                C.auraBright,
                baseAlpha * 0.86,
                C.auraMid
            )
        }

        // Bright pulsing core dot directly under figure's feet
        blendSkyPx(bx, circleCenterY, C.auraCore, baseAlpha)
        blendSkyPx(bx - 1, circleCenterY, C.auraBright, baseAlpha * 0.72)
        blendSkyPx(bx + 1, circleCenterY, C.auraBright, baseAlpha * 0.72)
    }

    const drawMagicCircleFront = () => {
        if (!hasFlameAura || auraEnv <= 0.05) return
        const frontAlpha = auraEnv * 0.96
        const rotCW = t * 1.85
        const rotGlyph = -t * 1.4

        // Front half of triple concentric outer rings + soft scarlet glow
        const steps = 76
        for (let i = 0; i < steps; i++) {
            const ang = (i / steps) * Math.PI * 2
            const sinA = Math.sin(ang)
            if (sinA < 0) continue
            const cosA = Math.cos(ang)

            const ox = Math.round(bx + cosA * circleRx)
            const oy = Math.round(circleCenterY + sinA * circleRy)
            const rimPulse = Math.sin(ang * 5 - t * 9) * 0.3 + 0.7
            blendSkyPx(ox, oy + 1, C.auraMid, frontAlpha * 0.52)
            blendSkyPx(ox, oy, rimPulse > 0.78 ? C.auraCore : C.auraBright, frontAlpha)

            // Secondary rune border track (0.85 R)
            const ix = Math.round(bx + cosA * (circleRx * 0.85))
            const iy = Math.round(circleCenterY + sinA * (circleRy * 0.85))
            blendSkyPx(ix, iy, C.auraBright, frontAlpha * 0.78)
        }

        // Rotating demonic glyphs spaced along the outer rune track (both front & upper arcs visible at edges)
        for (let g = 0; g < 12; g++) {
            const ga = rotGlyph + (g / 12) * Math.PI * 2
            const gx = Math.round(bx + Math.cos(ga) * (circleRx * 0.92))
            const gy = Math.round(circleCenterY + Math.sin(ga) * (circleRy * 0.92))
            const isFrontOrSide = Math.sin(ga) >= -0.25 || Math.abs(Math.cos(ga)) > 0.75
            if (!isFrontOrSide) continue
            const gPulse = Math.sin(t * 7 + g * 1.1) > 0.15
            blendSkyPx(gx, gy, gPulse ? C.auraCore : C.auraBright, frontAlpha * 0.9)
            blendSkyPx(gx + (g % 2 === 0 ? 1 : -1), gy, C.auraMid, frontAlpha * 0.55)
        }

        // Five glowing pentagram vertex node flares orbiting the perimeter
        for (let v = 0; v < 5; v++) {
            const va = rotCW + (v / 5) * Math.PI * 2
            const vx = Math.round(bx + Math.cos(va) * circleRx)
            const vy = Math.round(circleCenterY + Math.sin(va) * circleRy)
            const nodeAlpha = Math.sin(va) >= -0.15 ? frontAlpha : frontAlpha * 0.65
            blendSkyPx(vx, vy, C.auraCore, nodeAlpha)
            blendSkyPx(vx, vy - 1, C.auraBright, nodeAlpha * 0.75)
            blendSkyPx(vx - 1, vy, C.auraMid, nodeAlpha * 0.55)
            blendSkyPx(vx + 1, vy, C.auraMid, nodeAlpha * 0.55)
        }
    }

    // 1. Intricate Demonic Magic Circle Floor & Swirling Curved Crimson Flame Aura Behind the Figure
    if (hasFlameAura && auraEnv > 0.03) {
        drawMagicCircleFloor()

        const scroll = t * 18
        const totalH = Math.round(28 + circlePower * 10)
        const topY = circleCenterY - totalH
        const botY = circleCenterY + 1
        const maxScanX = circleRx + 6

        for (let py = topY; py <= botY; py++) {
            const dy = py - by
            const hProg = Math.max(0, Math.min(1, (circleCenterY - py) / Math.max(1, totalH))) // 0 at magic circle base, 1 at top spires

            // Curved cathedral-arch pillar spine wrapping symmetrically inward from the magic circle edges
            const pillarCurveX = (circleRx - 1.2) * Math.pow(Math.max(0.08, 1 - hProg * 0.80), 0.72)
            // Organic S-curve wind ripple warping the pillars into flickering demonic flame ribbons
            const ribbonSway =
                Math.sin(hProg * 7.5 - scroll * 0.75) * (1.3 + hProg * 1.9) +
                Math.cos(hProg * 12.0 - scroll * 1.1) * 0.75

            // Pillar thickness tapers from roaring circle perimeter to sharp whipping wisps at top
            const pillarHalfW = (3.4 + Math.sin(hProg * Math.PI * 0.9) * 1.8) * (1 - Math.pow(hProg, 1.35) * 0.82) * (0.55 + 0.45 * circlePower)

            for (let dx = -maxScanX; dx <= maxScanX; dx++) {
                const absDx = Math.abs(dx)
                const side = dx < 0 ? -1 : 1

                const sideCurl = side * ribbonSway + Math.sin(dy * 0.25 + scroll * 0.6 + side * 1.4) * 1.15
                const pillarCenterX = pillarCurveX + sideCurl * 0.55
                const distFromPillar = Math.abs(absDx - pillarCenterX)

                const outerHookWave = Math.sin(dy * 0.36 - scroll * 1.05 + absDx * 0.42) + Math.cos(dy * 0.62 - scroll * 1.35) * 0.65
                const pillarW = pillarHalfW + outerHookWave * (1.25 - hProg * 0.4)

                // Central roaring flame collar rises slightly above the magic circle floor (hProg >= 0.08) so the pentagram shines cleanly beneath
                const centerMaxW = (4.6 + (1 - hProg) * 4.8) * (0.55 + 0.45 * circlePower)
                const centerSpire =
                    Math.sin(dx * 0.65 - dy * 0.22 - scroll * 0.95) * 1.8 +
                    Math.cos(dx * 1.25 + dy * 0.32 - scroll * 1.3) * 1.1
                const inCenterFlame =
                    hProg >= 0.08 && hProg < 0.74 && absDx < centerMaxW + centerSpire && dy > -18 - centerSpire * 1.6

                const inPillarFlame = distFromPillar < pillarW && !(hProg > 0.84 && outerHookWave < -0.15)
                if (!inPillarFlame && !inCenterFlame) continue

                const swirlField =
                    Math.sin(dx * 0.44 - dy * 0.30 - scroll * 0.92) * 0.55 +
                    Math.cos(absDx * 0.62 + dy * 0.38 - scroll * 1.22) * 0.45

                const pillarHeat = inPillarFlame ? Math.max(0, 1 - distFromPillar / Math.max(0.8, pillarW)) : 0
                const centerFade = inCenterFlame ? Math.min(1, (hProg - 0.08) / 0.14) : 0
                const centerHeat = inCenterFlame ? Math.max(0, 1 - absDx / Math.max(1, centerMaxW + centerSpire)) * 0.85 * centerFade : 0
                const baseHeat = Math.max(pillarHeat, centerHeat)

                const flameTone = baseHeat + swirlField * 0.36 - hProg * 0.16
                if (flameTone < 0.06) continue

                let col = C.auraAbyss
                let alpha = 0.86 * auraEnv
                if (flameTone > 0.82 && hProg < 0.55) {
                    col = C.auraCore
                    alpha = 0.95 * auraEnv
                } else if (flameTone > 0.56) {
                    col = C.auraBright
                    alpha = 0.90 * auraEnv
                } else if (flameTone > 0.32) {
                    col = C.auraMid
                    alpha = 0.86 * auraEnv
                } else if (flameTone > 0.16) {
                    col = C.auraDark
                    alpha = 0.88 * auraEnv
                } else {
                    col = C.auraAbyss
                    alpha = 0.82 * auraEnv
                }

                blendSkyPx(bx + dx, py, col, alpha)
            }
        }
    }

    // 2. Render Crisp Foreground Figure & Cloak (with subtle peak power-up vibration)
    renderCreaturePose(plotPx, bx, by, yaw, life.cloakTrail, life.cloakLift, isDive, false)

    // 3. Front Glowing Arc of Demonic Magic Circle + Rising Energy Streaks & Sparks
    if (hasFlameAura && auraEnv > 0.08) {
        drawMagicCircleFront()

        // Vertical demonic energy streaks & glowing droplets shooting upward from the magic circle rim along the pillars
        const sparkScroll = t * 26
        for (let k = 0; k < 12; k++) {
            const side = k % 2 === 0 ? -1 : 1
            const rise = (sparkScroll + k * 5.1) % 35
            const hProg = Math.min(1, rise / 35)
            const archX = (circleRx - 1.0) * Math.pow(Math.max(0.1, 1 - hProg * 0.82), 0.72)
            const laneJitter = ((k * 3) % 5) - 2
            const sx = Math.round(bx + side * (archX + laneJitter * 0.9) + Math.sin(t * 8 + k) * 0.8)
            const sy = Math.round(circleCenterY - rise)
            const streakLen = k % 3 === 0 ? 4 : k % 2 === 0 ? 3 : 2
            const fade = Math.min(1, rise < 4 ? rise / 4 : (35 - rise) / 10) * auraEnv
            const col = k % 4 === 0 ? C.auraCore : C.auraBright
            for (let s = 0; s < streakLen; s++) {
                blendSkyPx(sx, sy - s, s === 0 && k % 3 === 0 ? C.auraCore : col, fade * 0.85 * (1 - s * 0.22))
            }
        }

        // Detached glowing rune embers drifting upward around the magic circle perimeter
        for (let w = 0; w < 8; w++) {
            const ang = t * 3.5 + (w / 8) * Math.PI * 2
            const ox = Math.round(bx + Math.cos(ang) * (circleRx * 0.90))
            const oy = Math.round(circleCenterY + Math.sin(ang) * (circleRy * 0.90) - ((t * 10 + w * 2.3) % 6))
            blendSkyPx(ox, oy, w % 2 === 0 ? C.auraCore : C.auraBright, 0.84 * auraEnv)
            blendSkyPx(ox, oy - 1, C.auraMid, 0.58 * auraEnv)
        }
    }

    // 4. Subtle Shadow Mist Motes Drifting Gently Beneath the Levitating Cloak Hem
    for (let m = 0; m < 3; m++) {
        const mPhase = (t * 0.95 + m * 0.34) % 1
        const frontMoteX = bx + (m - 1) * 2.2 + Math.sin(t * 2.1 + m * 2.1) * 1.2
        const sideMoteX = bx - turnDir * (1 + m * 1.8) + Math.sin(t * 2.2 + m * 2.1) * 1.4
        const mx = Math.round(frontMoteX + (sideMoteX - frontMoteX) * sYaw)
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

    if (!life.bloodTransDone) {
        if (skyImg) actx.putImageData(skyImg, 0, 0)
        if (hzImg) actx.putImageData(hzImg, 0, hzTop)
        return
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
    const blendGlobalPx = (pxX: number, pxY: number, col: number, alpha: number) => {
        if (pxX < 0 || pxX >= artW || pxY < 0 || pxY >= artH || alpha <= 0.02) return
        const a = Math.min(1, alpha)
        const inv = 1 - a
        const sr = col & 0xff
        const sg = (col >>> 8) & 0xff
        const sb = (col >>> 16) & 0xff
        let buf: Uint32Array | null = null
        let idx = 0
        if (pxY >= waterTop) {
            buf = out
            idx = (pxY - waterTop) * artW + pxX
        } else if (pxY >= hzTop) {
            if (!hzOut) return
            buf = hzOut
            idx = (pxY - hzTop) * artW + pxX
        } else {
            if (!skyOut) return
            buf = skyOut
            idx = pxY * artW + pxX
        }
        const dst = buf[idx]
        const dr = dst & 0xff
        const dg = (dst >>> 8) & 0xff
        const db = (dst >>> 16) & 0xff
        buf[idx] =
            ((255 << 24) |
                (Math.round(db * inv + sb * a) << 16) |
                (Math.round(dg * inv + sg * a) << 8) |
                Math.round(dr * inv + sr * a)) >>>
            0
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
        const reflSpan = thickTier === 2 ? 5 : 3
        for (let dy = 1; dy <= 6; dy++) {
            const rShift = Math.round(Math.sin(t * 2.5 + dy + phase) * 1.1)
            for (let rx = -Math.max(1, reflSpan - Math.floor(dy / 2)); rx <= Math.max(1, reflSpan - Math.floor(dy / 2)); rx++) {
                plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
            }
        }

        const baseHalf = thickTier === 2 ? Math.max(2, Math.round(2.9 * scale)) : Math.max(1, Math.round(1.8 * scale))

        for (let s = 0; s <= wholeLen; s++) {
            const frac = s / Math.max(1, wholeLen)
            const tipWhip = frac > 0.68 ? Math.pow((frac - 0.68) / 0.32, 1.5) * curlSign * 2.4 * scale : 0
            const wave =
                curlSign * bendAmp * Math.sin(frac * 2.35 + phase * 0.4) +
                Math.sin(t * freq + phase - frac * 3.6) * ((1.1 + frac * 3.4) * scale) -
                tipWhip
            const px = anchorX + Math.round(wave)
            const py = anchorY - s
            if (py < 0) continue

            // Muscular armored taper from thick abyssal trunk down to barbed whip tip
            const taper = baseHalf * (1 - Math.pow(frac, 1.32))
            const rad = Math.max(0, Math.round(taper))

            plot(px - rad - 1, py, P.outline)
            plot(px + rad + 1, py, P.outline)

            if (rad === 0) {
                plot(px, py, frac > 0.88 ? P.bodyRim : P.bodyMid)
                if (s === wholeLen && wholeLen > 6) {
                    // Hooked terminal claw barb
                    plot(px - curlSign, py, P.boneLight)
                    plot(px - curlSign, py + 1, P.outline)
                }
            } else {
                for (let dx = -rad; dx <= rad; dx++) {
                    let col = P.bodyMid
                    if (dx * curlSign < 0 && Math.abs(dx) === rad) col = P.bodyRim
                    else if (dx * curlSign < 0 && Math.abs(dx) === Math.max(1, rad - 1)) col = P.bodyLight
                    else if (dx * curlSign > 0 && Math.abs(dx) === rad) col = P.bodyDeep
                    else if (dx * curlSign > 0) col = P.bodyDark
                    else if (dx === 0 && (s % 5 === 0) && rad >= 2) col = P.bodySpot
                    else if (((px + py + dx) & 3) === 0 && rad >= 2) col = P.bodyDark
                    plot(px + dx, py, col)
                }

                // Serrated chitinous dorsal barbs along the outer spine
                if (s % 5 === 2 && frac > 0.12 && frac < 0.84) {
                    const barbX = px + curlSign * (rad + 1)
                    plot(barbX, py, P.boneDark)
                    plot(barbX + curlSign, py - 1, rad >= 2 ? P.boneLight : P.bodyRim)
                    plot(barbX + curlSign, py, P.outline)
                }

                // Cupped rim-shaded sucker rings along the inner curl
                if (s % 4 === 1 && frac > 0.06 && frac < 0.86) {
                    const sx = px - curlSign * Math.max(1, rad)
                    plot(sx, py, s % 8 === 1 ? P.sucker : P.suckerDim)
                    if (rad >= 2) {
                        plot(sx - curlSign, py, P.outline)
                        plot(sx, py + 1, P.suckerDim)
                        plot(sx + curlSign, py, P.bodyDeep)
                    }
                }
            }
        }

        drawWaterlineFoam(anchorX, anchorY, baseHalf + 4, 1.0)
    }

    const drawKrakenRoarEffects = (
        centerX: number,
        mouthY: number,
        roarProg: number,
        strength: number
    ) => {
        if (roarProg <= 0 || roarProg >= 1 || strength <= 0.05) return

        // 1. Expanding elliptical acoustic shockwave rings blasting out of the Kraken's gaping maw
        const maxRad = Math.round(32 * scale * (0.72 + strength * 0.35))
        for (let w = 0; w < 3; w++) {
            const wavePhase = roarProg * 3.1 - w * 0.32
            if (wavePhase <= 0 || wavePhase >= 1.35) continue
            const wp = wavePhase % 1
            const radX = Math.max(4, Math.round(4 * scale + wp * maxRad))
            const radY = Math.max(3, Math.round(radX * 0.76))
            const waveFade = (1 - wp * 0.78) * strength
            if (waveFade <= 0.08) continue

            const steps = Math.max(24, Math.round(radX * 4.4))
            for (let s = 0; s < steps; s++) {
                const ang = (s / steps) * Math.PI * 2
                // Break lower underwater half softly while beaming wide across horizon & crimson sky
                if (Math.sin(ang) > 0.52 && (s & 1) === 0) continue
                const rx = centerX + Math.round(Math.cos(ang) * radX)
                const ry = mouthY + Math.round(Math.sin(ang) * radY)
                if (ry > waterY + 2) continue

                const isArcCrest = (s + Math.floor(t * 22)) % 7 !== 0
                if (!isArcCrest && wp > 0.45) continue

                const col =
                    wp < 0.25
                        ? P.eyeBright
                        : wp < 0.55
                          ? P.eyeGlow
                          : wp < 0.8
                            ? P.foamLight
                            : P.foamMid
                blendGlobalPx(rx, ry, col, waveFade * (wp < 0.35 ? 0.92 : 0.74))

                // Subtle trailing shockwave thickness & dark pressure wake
                if (wp < 0.65 && (s & 1) === 0) {
                    const ix = centerX + Math.round(Math.cos(ang) * Math.max(2, radX - 1))
                    const iy = mouthY + Math.round(Math.sin(ang) * Math.max(2, radY - 1))
                    if (iy <= waterY) {
                        blendGlobalPx(ix, iy, wp < 0.3 ? P.foamMid : P.reflDark, waveFade * 0.42)
                    }
                }
            }
        }

        // 2. Blasting crimson sonic spray droplets & spittle jetting outward from the maw
        const sprayCount = 14
        for (let d = 0; d < sprayCount; d++) {
            const dPhase = (roarProg * 3.6 + d * 0.17) % 1
            const arcAng = -Math.PI * 0.86 + ((d * 7) % sprayCount) / (sprayCount - 1) * (Math.PI * 0.72)
            const dist = (3 + dPhase * 22 * strength) * scale
            const sx = centerX + Math.round(Math.cos(arcAng) * dist)
            const sy = mouthY + Math.round(Math.sin(arcAng) * dist * 0.82 + dPhase * dPhase * 5 * scale)
            if (sy <= waterY + 1) {
                const dropCol = d % 3 === 0 ? P.eyeBright : d % 3 === 1 ? P.foamLight : P.foamMid
                blendGlobalPx(sx, sy, dropCol, (1 - dPhase) * strength * 0.9)
            }
        }

        // 3. Expanding foaming shock-ripples racing left and right along the sea surface
        const rippleSpan = Math.round((8 + ((roarProg * 2.4) % 1) * 28 * strength) * scale)
        const rippleAlpha = (1 - ((roarProg * 2.4) % 1) * 0.65) * strength
        for (const rSign of [-1, 1] as const) {
            const rBase = centerX + rSign * rippleSpan
            blendGlobalPx(rBase, waterY, P.foamLight, rippleAlpha)
            blendGlobalPx(rBase - rSign, waterY, P.foamMid, rippleAlpha * 0.8)
            blendGlobalPx(rBase - rSign * 2, waterY - 1, P.foamLight, rippleAlpha * 0.75)
            blendGlobalPx(rBase - rSign * 4, waterY, P.foamDark, rippleAlpha * 0.6)
        }
    }

    const drawHead = (
        cx: number,
        hy: number,
        emergeRatio: number,
        flareEyes: boolean,
        lookDir: -1 | 0 | 1,
        isBlinking: boolean,
        roarLevel = 0
    ) => {
        if (emergeRatio <= 0.04) return

        const roar = Math.max(0, Math.min(1, roarLevel))
        const headCx = cx + (roar > 0.12 ? Math.round(Math.sin(t * 48) * roar * 1.1) : 0)

        const headH = Math.max(18, Math.round((27 + roar * 2.5) * scale))
        const headHalfMax = Math.max(7, Math.round((10.2 + roar * 0.9) * scale))
        const vr = Math.round(headH * Math.max(0, Math.min(1, emergeRatio)))
        if (vr <= 3) return

        // Colossal abyssal shadow reflection beneath the monster head
        const maxReflW = headHalfMax + 3
        for (let dy = 1; dy <= Math.round(8 * scale); dy++) {
            const wShift = Math.round(Math.sin(t * 2.2 + dy * 1.1) * 1.3)
            const hw = Math.max(3, maxReflW - Math.floor(dy * 1.05))
            for (let dx = -hw; dx <= hw; dx++) {
                if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 4) continue
                plot(headCx + dx + wShift, hy + dy, dy <= 3 ? P.reflDark : P.reflMid)
            }
        }

        const headTop = hy - vr
        const eyeRowTop = Math.round(headH * (0.50 - roar * 0.04))
        const eyeRowBot = eyeRowTop + Math.max(2, Math.round(2.4 * scale))
        const eyeCenter = Math.max(3, Math.round(headHalfMax * 0.48))
        const eyeHalfW = Math.max(1, Math.round(1.7 * scale))
        const subEyeRow = Math.round(headH * (0.42 - roar * 0.04))
        const subEyeX = Math.max(5, Math.round(headHalfMax * 0.76))
        const mouthTopRf = 0.74 - roar * 0.18
        const roarPulse = Math.sin(t * 28) > 0

        for (let row = 0; row <= vr && row <= headH; row++) {
            const py = headTop + row
            if (py < 0 || py > hy) continue
            const rf = row / headH

            // Jagged armored leviathan silhouette with muscular cheek flare & unhinging roaring jaw
            let hwF = 0
            if (rf < 0.14) hwF = 0.14 + (rf / 0.14) * 0.44
            else if (rf < 0.42) hwF = 0.58 + ((rf - 0.14) / 0.28) * 0.42
            else if (rf < 0.68) hwF = 1.0 - ((rf - 0.42) / 0.26) * (0.08 - roar * 0.06)
            else hwF = 0.92 - ((rf - 0.68) / 0.32) * (0.24 - roar * 0.14)

            // Slight craggy brow/cheek ridges along outer edge
            const crag = rf > 0.2 && rf < 0.75 && row % 5 === 0 ? 1 : 0
            const hw = Math.max(1, Math.round(hwF * headHalfMax) + crag)

            plot(headCx - hw - 1, py, P.outline)
            plot(headCx + hw + 1, py, P.outline)

            // Jagged dorsal bone crown spire at apex
            if (row === 0) {
                for (let dx = -hw; dx <= hw; dx++) plot(headCx + dx, py, P.outline)
                plot(headCx, py - 2, P.outline)
                plot(headCx, py - 1, P.boneLight)
                plot(headCx - 1, py - 1, P.outline)
                plot(headCx + 1, py - 1, P.outline)
                continue
            }

            // Swept-back horned lateral mantle fins flare outward aggressively while roaring (rf = 0.18..0.46)
            if (rf >= 0.18 && rf <= 0.46) {
                const finProg = (rf - 0.18) / 0.28
                const finWave = Math.sin(finProg * Math.PI)
                const spike = Math.round(finProg * 5) % 2 === 0 ? 1 : 0
                const finExt = Math.max(1, Math.round(finWave * (4.8 + roar * 2.2) * scale) + spike)
                plot(headCx - hw - finExt - 1, py, P.outline)
                plot(headCx + hw + finExt + 1, py, P.outline)
                for (let fx = 1; fx <= finExt; fx++) {
                    const isTip = fx === finExt
                    plot(headCx - hw - fx, py, isTip ? (spike ? P.boneLight : P.bodyRim) : fx <= 2 ? P.bodyDark : P.bodyLight)
                    plot(headCx + hw + fx, py, isTip ? (spike ? P.boneDark : P.bodyLight) : fx <= 2 ? P.bodyDeep : P.bodyMid)
                }
            }

            // Deep flesh texture, armored ridge plates, roaring crimson gill vents & unhinged gaping maw
            for (let dx = -hw; dx <= hw; dx++) {
                const absDx = Math.abs(dx)
                let col = P.bodyMid
                if (dx <= -hw + 1 || row <= 2) col = P.bodyLight
                else if (dx >= hw - 1) col = P.bodyDeep
                else if (dx >= hw - 3) col = P.bodyDark
                else if (((dx * 3 + row * 5) & 7) === 0 && rf < mouthTopRf) col = P.bodyDark

                // Central jagged dorsal spine ridge & wet moonlight sheen
                if (rf >= 0.08 && rf <= 0.44) {
                    if (absDx <= 1 && (row % 3 === 0)) col = P.bodyDeep
                    else if (dx === -1 && (row % 3 === 1)) col = P.bodyRim
                    else if (absDx === Math.round(hw * 0.48) && (row % 4 === 0)) col = P.bodySpot
                }

                // Asymmetric diagonal monster scar across left brow & flaring cheek gill slits
                if (rf >= 0.26 && rf <= 0.48 && dx === -Math.round(hw * 0.35 + (rf - 0.26) * 4)) {
                    col = P.outline
                }
                if (rf >= 0.50 && rf <= 0.72 && absDx >= hw - 3 && absDx <= hw - 1 && row % 3 === 0) {
                    col = roar > 0.25 ? (roarPulse ? P.eyeGlow : P.foamMid) : P.eyeSocket
                }

                // Unhinged gaping abyssal maw, jagged curved fangs, & blazing sonic throat core while roaring
                if (rf >= mouthTopRf) {
                    const jawProg = (rf - mouthTopRf) / Math.max(0.08, 1 - mouthTopRf)
                    const mawHW = Math.round((2.4 + roar * 3.0) * scale * (1 - jawProg * (0.35 - roar * 0.18)))
                    if (absDx <= mawHW) {
                        if (roar > 0.18) {
                            const coreDist = Math.max(absDx / Math.max(1, mawHW), Math.abs(jawProg - 0.50) * 1.9)
                            const isUpperFang =
                                jawProg < 0.28 && (absDx === Math.max(1, mawHW - 1) || absDx === Math.max(1, Math.round(mawHW * 0.45)))
                            const isLowerFang =
                                jawProg > 0.70 && (absDx === Math.max(1, mawHW - 1) || absDx === Math.max(1, Math.round(mawHW * 0.5)))
                            if (isUpperFang || isLowerFang) {
                                col = jawProg > 0.55 ? P.boneDark : P.boneLight
                            } else if (coreDist < 0.42 * roar) {
                                col = roarPulse ? P.eyeBright : P.eyeGlow
                            } else if (coreDist < 0.72) {
                                col = roarPulse ? P.eyeGlow : P.foamMid
                            } else {
                                col = P.outline
                            }
                        } else {
                            // Standard resting parrot-beak & fang maw
                            if (absDx <= 1 && jawProg > 0.25 && jawProg < 0.85) {
                                col = jawProg < 0.55 ? P.outline : P.bodyDeep
                            } else if (
                                (row % 3 === 1 && absDx === Math.max(1, Math.round(1.6 * scale))) ||
                                (jawProg > 0.3 && jawProg < 0.65 && absDx === 0)
                            ) {
                                col = jawProg > 0.5 ? P.boneDark : P.boneLight
                            } else {
                                col = P.bodyDeep
                            }
                        }
                    } else if (absDx % 3 === 0) {
                        col = P.bodyDeep
                    } else if (absDx % 3 === 1) {
                        col = P.bodyDark
                    }
                }

                plot(headCx + dx, py, col)
            }

            // Secondary high pit-eyes (sub-ocelli) for eldritch multi-eyed dread
            if (row >= subEyeRow && row <= subEyeRow + 1 && vr > subEyeRow + 1) {
                const subCol = isBlinking
                    ? P.outline
                    : row === subEyeRow
                      ? roar > 0.25
                          ? P.eyeBright
                          : P.eyeGlow
                      : P.eyeSocket
                plot(headCx - subEyeX, py, subCol)
                plot(headCx + subEyeX, py, subCol)
                plot(headCx - subEyeX - 1, py, P.outline)
                plot(headCx + subEyeX + 1, py, P.outline)
            }

            // Heavy scowling brow plates angling downward toward the nose ridge
            if (row >= eyeRowTop - 2 && row <= eyeRowTop && vr >= eyeRowTop) {
                for (let ex = -eyeHalfW - 1; ex <= eyeHalfW + 1; ex++) {
                    const browDipL = ex >= 0 ? 1 : 0
                    const browDipR = ex <= 0 ? 1 : 0
                    if (row === eyeRowTop - 1 + browDipL || (row === eyeRowTop - 2 && ex < 0)) {
                        plot(headCx - eyeCenter + ex, py, ex === -eyeHalfW ? P.bodyRim : P.outline)
                    }
                    if (row === eyeRowTop - 1 + browDipR || (row === eyeRowTop - 2 && ex > 0)) {
                        plot(headCx + eyeCenter + ex, py, ex === eyeHalfW ? P.bodyRim : P.outline)
                    }
                }
            }

            // Main abyssal predator eyes with deep sockets & glowing vertical slit pupils
            if (row >= eyeRowTop && row <= eyeRowBot && vr >= eyeRowBot) {
                for (let ex = -eyeHalfW; ex <= eyeHalfW; ex++) {
                    if (isBlinking) {
                        plot(headCx - eyeCenter + ex, py, P.outline)
                        plot(headCx + eyeCenter + ex, py, P.outline)
                    } else {
                        const atOuter = Math.abs(ex) === eyeHalfW && (row === eyeRowTop || row === eyeRowBot)
                        const isSlit = ex === lookDir && row >= eyeRowTop && row <= eyeRowBot
                        const isBrightIris = Math.abs(ex - lookDir) === 1 && row > eyeRowTop && row < eyeRowBot
                        let col = P.eyeGlow
                        if (atOuter) col = P.eyeSocket
                        else if (isSlit) col = flareEyes || roar > 0.2 ? P.eyeBright : P.eyeSlit
                        else if (isBrightIris && (flareEyes || roar > 0.25)) col = P.eyeBright
                        plot(headCx - eyeCenter + ex, py, col)
                        plot(headCx + eyeCenter + ex, py, col)
                    }
                }
            }
        }

        // Writhing facial jaw-barbels thrashing aggressively outward while roaring
        if (vr >= headH * 0.76) {
            const barbLen = Math.max(2, Math.round((3.5 + roar * 1.2) * scale))
            const swayFreq = 4.5 + roar * 11.5
            const swayAmp = 0.8 + roar * 1.8
            for (const bSign of [-1, 1] as const) {
                const bx0 = headCx + bSign * Math.round(headHalfMax * (0.55 + roar * 0.16))
                for (let k = 0; k < barbLen; k++) {
                    const sway = Math.round(Math.sin(t * swayFreq + bSign + k * 0.8) * swayAmp) + Math.round(bSign * roar * (k * 0.45))
                    plot(bx0 + sway, hy - barbLen + k, k === 0 ? P.outline : P.bodyDark)
                    plot(bx0 + sway + bSign, hy - barbLen + k, P.outline)
                }
            }
        }

        drawWaterlineFoam(headCx, hy, headHalfMax + 4, 1)
    }

    const drawTargetedTentacle = (
        anchorX: number,
        anchorY: number,
        tipX: number,
        tipY: number,
        reach: number,
        tremorAmp: number,
        curlSign: 1 | -1,
        sliceElapsed = -1
    ) => {
        if (reach <= 0.03 && sliceElapsed < 0) return
        const ctrlX = (anchorX + tipX) * 0.5 + curlSign * 16 * scale
        const ctrlY = (anchorY + tipY) * 0.5 - 4 * scale
        const dist = Math.hypot(tipX - anchorX, tipY - anchorY)
        const steps = Math.max(24, Math.round(dist * 1.45))
        const effectiveReach = sliceElapsed >= 0 ? 1 : Math.min(1, reach)
        const maxS = Math.max(2, Math.round(steps * effectiveReach))
        const baseHalf = Math.max(2, Math.round(2.9 * scale))

        type SpinePt = {
            px: number
            py: number
            nx: number
            ny: number
            rad: number
            frac: number
            sIdx: number
        }

        const spine: SpinePt[] = []
        for (let s = 0; s <= maxS; s++) {
            const f = s / steps
            const inv = 1 - f
            const wave = Math.sin(t * 3.4 - f * 5.0) * (1.2 + f * 2.5) * scale
            const tremor = tremorAmp > 0 ? Math.sin(t * 34 + f * 9.0) * tremorAmp : 0
            const fxPos = inv * inv * anchorX + 2 * inv * f * ctrlX + f * f * tipX + wave * 0.45 + tremor
            const fyPos = inv * inv * anchorY + 2 * inv * f * ctrlY + f * f * tipY
            const py = Math.round(fyPos)
            if (py < 0) continue

            const tx = 2 * inv * (ctrlX - anchorX) + 2 * f * (tipX - ctrlX)
            const ty = 2 * inv * (ctrlY - anchorY) + 2 * f * (tipY - ctrlY)
            const tLen = Math.hypot(tx, ty) || 1
            const nx = (-ty / tLen) * curlSign
            const ny = (tx / tLen) * curlSign

            const localFrac = s / Math.max(1, steps)
            const taper = baseHalf * (1 - Math.pow(localFrac, 1.32)) * Math.min(1, 0.45 + effectiveReach * 0.55)
            const rad = Math.max(0, Math.round(taper))
            spine.push({
                px: Math.round(fxPos),
                py,
                nx,
                ny,
                rad,
                frac: localFrac,
                sIdx: s,
            })
        }

        const renderTentacleSegment = (
            pts: SpinePt[],
            drawHookTip: boolean,
            bleedStartCap: boolean,
            bleedEndCap: boolean
        ) => {
            if (pts.length === 0) return

            // Pass 1: Outer dark silhouette border envelope
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                const oR = pt.rad + 1
                const oR2 = oR * oR + 0.35
                for (let oy = -oR; oy <= oR; oy++) {
                    for (let ox = -oR; ox <= oR; ox++) {
                        if (ox * ox + oy * oy <= oR2) {
                            plot(pt.px + ox, pt.py + oy, P.outline)
                        }
                    }
                }
            }

            // Pass 2: Muscular crimson cephalopod flesh & cylindrical cross-section shading
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                if (pt.rad === 0) {
                    plot(pt.px, pt.py, pt.frac > 0.85 ? P.bodyRim : P.bodyMid)
                    continue
                }
                const r2 = pt.rad * pt.rad + 0.35
                for (let oy = -pt.rad; oy <= pt.rad; oy++) {
                    for (let ox = -pt.rad; ox <= pt.rad; ox++) {
                        if (ox * ox + oy * oy > r2) continue
                        const nProj = ox * pt.nx + oy * pt.ny
                        let col = P.bodyMid
                        if (nProj <= -(pt.rad - 0.55)) col = P.bodyRim
                        else if (nProj < -0.25) col = P.bodyLight
                        else if (nProj >= pt.rad - 0.55) col = P.bodyDeep
                        else if (nProj > 0.25) col = P.bodyDark
                        else if (pt.sIdx % 6 === 0 && pt.rad >= 2) col = P.bodySpot
                        else if (((pt.px + pt.py + ox) & 3) === 0 && pt.rad >= 2) col = P.bodyDark
                        plot(pt.px + ox, pt.py + oy, col)
                    }
                }
            }

            // Pass 3: Serrated chitinous dorsal barbs & cupped suckers
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                if (pt.rad >= 1) {
                    if (pt.sIdx % 6 === 2 && pt.frac > 0.12 && pt.frac < 0.86) {
                        const bx0 = pt.px + Math.round(pt.nx * (pt.rad + 1))
                        const by0 = pt.py + Math.round(pt.ny * (pt.rad + 1))
                        plot(bx0, by0, P.boneDark)
                        plot(bx0 + curlSign, by0 - 1, pt.rad >= 2 ? P.boneLight : P.bodyRim)
                        plot(bx0 + curlSign, by0, P.outline)
                    }
                    if (pt.sIdx % 5 === 1 && pt.frac > 0.06 && pt.frac < 0.88) {
                        const sx = pt.px - Math.round(pt.nx * Math.max(1, pt.rad))
                        const sy = pt.py - Math.round(pt.ny * Math.max(1, pt.rad))
                        plot(sx, sy, pt.sIdx % 10 === 1 ? P.sucker : P.suckerDim)
                        if (pt.rad >= 2) {
                            plot(sx - curlSign, sy, P.outline)
                            plot(sx, sy + 1, P.suckerDim)
                        }
                    }
                }
            }

            if (drawHookTip && pts.length > 4) {
                const last = pts[pts.length - 1]
                plot(last.px - curlSign, last.py - 1, P.boneLight)
                plot(last.px - curlSign * 2, last.py, P.boneDark)
                plot(last.px - curlSign, last.py, P.outline)
            }

            const drawSeveredCap = (capPt: SpinePt, isTopStump: boolean) => {
                const capR = Math.max(1, capPt.rad)
                for (let oy = -capR; oy <= capR; oy++) {
                    for (let ox = -capR; ox <= capR; ox++) {
                        if (ox * ox + oy * oy > capR * capR + 0.2) continue
                        const isCore = ox === 0 && oy === 0
                        plot(capPt.px + ox, capPt.py + oy, isCore ? P.boneLight : ox + oy <= 0 ? P.bodyRim : P.bodySpot)
                    }
                }
                // Dripping crimson blood droplets from the severed cross-section
                const dripShift = Math.floor(t * 14) % 4
                plot(capPt.px, capPt.py + (isTopStump ? 2 + dripShift : 1 + dripShift), P.eyeGlow)
                plot(capPt.px + curlSign, capPt.py + 1 + ((dripShift + 1) % 3), P.bodySpot)
            }

            if (bleedStartCap && pts.length > 1) {
                drawSeveredCap(pts[0], false)
            }
            if (bleedEndCap && pts.length > 1) {
                drawSeveredCap(pts[pts.length - 1], true)
            }
        }

        if (sliceElapsed < 0) {
            // Intact full-length Kraken tentacle (also restored on next encounter)
            for (let dy = 1; dy <= 6; dy++) {
                const rShift = Math.round(Math.sin(t * 2.5 + dy) * 1.1)
                for (let rx = -4; rx <= 4; rx++) {
                    if (dy > 3 && Math.abs(rx) > 2) continue
                    plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
                }
            }
            renderTentacleSegment(spine, reach > 0.35, false, false)
            drawWaterlineFoam(anchorX, anchorY, baseHalf + 4, 1.0)
            return
        }

        // Severed Tentacle Sequence: Clean slice -> bleeding stump recoils + upper clawed piece falls into blood sea!
        const cutIdx = Math.max(6, Math.min(spine.length - 6, Math.round(spine.length * 0.56)))
        const cutPt = spine[cutIdx]

        // 1. Lower severed stump recoiling rapidly back down into the sea over 2.0s
        const stumpRetract = Math.max(0, 1 - easeOutCubic(Math.min(1, sliceElapsed / 2.0)))
        const stumpCount = Math.round(cutIdx * stumpRetract)
        if (stumpCount >= 2) {
            for (let dy = 1; dy <= 6; dy++) {
                const rShift = Math.round(Math.sin(t * 2.5 + dy) * 1.1)
                for (let rx = -4; rx <= 4; rx++) {
                    if (dy > 3 && Math.abs(rx) > 2) continue
                    plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
                }
            }
            renderTentacleSegment(spine.slice(0, stumpCount), false, false, true)
            drawWaterlineFoam(anchorX, anchorY, baseHalf + 4, 1.0)
        }

        // 2. Upper severed chunk tumbling downward under gravity and crashing into the blood waves
        const fallDropY = 0.5 * 68 * sliceElapsed * sliceElapsed
        const fallKnockX = -curlSign * 9 * Math.min(1.6, sliceElapsed)
        const rotAng = -curlSign * Math.min(1.55, sliceElapsed * 1.25)
        const cosR = Math.cos(rotAng)
        const sinR = Math.sin(rotAng)
        const upperTransformed: SpinePt[] = []
        for (let i = cutIdx; i < spine.length; i++) {
            const orig = spine[i]
            const dx0 = orig.px - cutPt.px
            const dy0 = orig.py - cutPt.py
            const rx = dx0 * cosR - dy0 * sinR
            const ry = dx0 * sinR + dy0 * cosR
            const npx = Math.round(cutPt.px + fallKnockX + rx)
            const npy = Math.round(cutPt.py + fallDropY + ry)
            if (npy < 0 || npy > anchorY) continue
            upperTransformed.push({
                px: npx,
                py: npy,
                nx: orig.nx * cosR - orig.ny * sinR,
                ny: orig.nx * sinR + orig.ny * cosR,
                rad: orig.rad,
                frac: orig.frac,
                sIdx: orig.sIdx,
            })
        }
        if (upperTransformed.length >= 2) {
            renderTentacleSegment(upperTransformed, true, true, false)
        }
        const cutFallY = cutPt.py + fallDropY
        if (cutFallY >= anchorY - 8 && cutFallY <= anchorY + 14) {
            const sp = Math.max(0.05, Math.min(0.95, (cutFallY - (anchorY - 8)) / 22))
            drawSplash(Math.round(cutPt.px + fallKnockX), anchorY, sp, Math.round(7 * scale))
        }

        // 3. Blinding demonic slash arc & blood spray right at the sever point during first 0.42s
        if (sliceElapsed < 0.42) {
            const slashU = sliceElapsed / 0.42
            const slashAlpha = 1 - slashU
            const C = SKY_CREATURE_PALETTE
            if (sliceElapsed < 0.24) {
                const sProg = sliceElapsed / 0.24
                const span = Math.round(9 + sProg * 6)
                for (let k = -span; k <= span; k++) {
                    const sx = Math.round(cutPt.px + k * cutPt.nx)
                    const sy = Math.round(cutPt.py + k * cutPt.ny - Math.cos((k / span) * Math.PI * 0.5) * 2)
                    blendGlobalPx(sx, sy, Math.abs(k) < span * 0.55 ? C.auraCore : C.auraBright, (1 - sProg) * 0.95)
                    blendGlobalPx(sx, sy + 1, C.auraMid, (1 - sProg) * 0.6)
                }
            }
            for (let b = 0; b < 10; b++) {
                const ang = (b / 10) * Math.PI * 2 + 0.35
                const spd = 18 + (b % 3) * 11
                const bx0 = Math.round(cutPt.px + Math.cos(ang) * spd * sliceElapsed)
                const by0 = Math.round(cutPt.py + Math.sin(ang) * spd * sliceElapsed + 0.5 * 42 * sliceElapsed * sliceElapsed)
                blendGlobalPx(bx0, by0, b % 3 === 0 ? P.eyeGlow : P.bodySpot, slashAlpha * 0.92)
            }
        }
    }

    // Choreography: Kraken vs Floating Figure Encounter OR Standard Kraken Cycle
    if (life.encounterActive) {
        const eu = Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
        const fx = Math.round(life.flyerX)
        const fy = Math.round(life.flyerY)
        const grabSide: 1 | -1 = kx >= fx ? -1 : 1
        const recoilTremor = eu >= 0.44 && eu < 0.72 ? (1 - (eu - 0.44) / 0.28) * 2.0 : 0

        if (eu < 0.86) {
            // Kraken head surges up staring at the figure, then flinches & sinks back down under its aura
            let headRatio = 0.80
            if (eu < 0.18) {
                headRatio = easeOutCubic(eu / 0.18) * 0.80
            } else if (eu >= 0.44 && eu < 0.62) {
                headRatio = 0.80 - ((eu - 0.44) / 0.18) * 0.34
            } else if (eu >= 0.62) {
                headRatio = 0.46 * (1 - easeOutCubic((eu - 0.62) / 0.24))
            }
            const headTremorX = recoilTremor > 0 ? Math.round(Math.sin(t * 30) * recoilTremor * 0.6) : 0
            const flareEyes = eu >= 0.10 && eu < 0.48
            const isBlink = (eu > 0.45 && eu < 0.52) || (eu > 0.64 && eu < 0.70)
            const lookDir: -1 | 0 | 1 = eu < 0.46 ? grabSide : 0

            // Two supporting flanking tentacles emerge & retreat alongside the main attack
            const flankEnv =
                eu < 0.22
                    ? easeOutCubic(eu / 0.22)
                    : eu >= 0.46
                      ? Math.max(0, 1 - easeOutCubic((eu - 0.46) / 0.30))
                      : 1
            if (flankEnv > 0.05) {
                drawTentacle(kx - Math.round(24 * scale), waterY, Math.round(flankEnv * 30 * scale), 4.2 * scale, 2.8, 0.7, -1, 2)
                drawTentacle(kx + Math.round(24 * scale), waterY, Math.round(flankEnv * 28 * scale), 4.0 * scale, 2.6, 2.4, 1, 2)
            }

            const lungeRoar = eu >= 0.14 && eu < 0.34 ? Math.sin(((eu - 0.14) / 0.20) * Math.PI) * 0.65 : 0
            drawHead(kx + headTremorX, waterY, headRatio, flareEyes, lookDir, isBlink, lungeRoar)

            if (lungeRoar > 0.2) {
                const roarMouthY = waterY - Math.round(28 * scale * headRatio * 0.24)
                drawKrakenRoarEffects(kx + headTremorX, roarMouthY, (eu - 0.14) / 0.20, lungeRoar * 0.75)
            }

            // Massive sky-reaching tentacle tries to snatch the figure, gets sliced off cleanly at eu = 0.44, & falls into the sea!
            const reach = eu < 0.30 ? easeOutCubic(eu / 0.30) : eu < 0.44 ? 1 : 0
            const sliceElapsed = eu >= 0.44 ? (eu - 0.44) * life.encounterDur : -1
            if (reach > 0.02 || (sliceElapsed >= 0 && sliceElapsed < 2.8)) {
                const anchorX = kx + grabSide * Math.round(12 * scale)
                const tipX = fx - grabSide * 4
                const tipY = fy + 2
                drawTargetedTentacle(anchorX, waterY, tipX, tipY, reach, recoilTremor, grabSide, sliceElapsed)
            }

            if (eu < 0.24) {
                drawSplash(kx, waterY, eu / 0.24, Math.round(7 * scale))
            } else if (eu >= 0.66 && eu < 0.86) {
                drawSplash(kx + grabSide * Math.round(10 * scale), waterY, (eu - 0.66) / 0.20, Math.round(8 * scale))
            }
        } else {
            // Defeated Kraken slips smoothly away laterally under the blood waves
            const moveDir = life.krakenTargetX >= life.krakenNormX ? 1 : -1
            for (let dy = 1; dy <= 5; dy++) {
                const hw = Math.max(3, Math.round(12 * scale) - dy * 2)
                for (let dx = -hw; dx <= hw; dx++) {
                    plot(kx + dx, waterY + dy, dy <= 2 ? P.reflDark : P.reflMid)
                }
            }
            for (let w = 0; w < 4; w++) {
                const wx = kx - moveDir * Math.round((8 + w * 6) * scale)
                plot(wx, waterY + (w & 1), w === 0 ? P.foamMid : P.foamDark)
            }
            drawWaterlineFoam(kx, waterY, Math.round(8 * scale), 0.6)
        }
    } else if (mode === "idle") {
        // Deep-sea stalking: wide submerged shadow, spiked dorsal crest plates, fleeting submerged eye glint & lazy curling tip
        const shadowW = Math.round(15 * scale)
        for (let dy = 1; dy <= Math.round(6 * scale); dy++) {
            const rShift = Math.round(Math.sin(t * 1.8 + dy) * 1.2)
            const hw = Math.max(3, shadowW - Math.floor(dy * 1.8))
            for (let dx = -hw; dx <= hw; dx++) {
                if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 3) continue
                plot(kx + dx + rShift, waterY + dy, dy <= 2 ? P.reflDark : P.reflMid)
            }
        }
        // Subtle twin crimson eye glints pulsing faintly beneath the surface
        const glint = Math.sin(u * Math.PI * 3)
        if (glint > 0.55) {
            const eOff = Math.round(3 * scale)
            plot(kx - eOff, waterY + 2, P.bodySpot)
            plot(kx + eOff, waterY + 2, P.bodySpot)
        }
        // Jagged dorsal bone-spined crest breaking the waves
        const breath = Math.max(0, Math.sin(u * Math.PI * 2))
        const crestH = Math.round(breath * 5 * scale)
        if (crestH >= 1) {
            const crestHW = Math.max(2, Math.round(5 * scale))
            for (let r = 0; r < crestH; r++) {
                const hw = Math.max(1, crestHW - r)
                const py = waterY - r
                plot(kx - hw - 1, py, P.outline)
                plot(kx + hw + 1, py, P.outline)
                for (let dx = -hw; dx <= hw; dx++) {
                    plot(kx + dx, py, r === crestH - 1 ? P.boneDark : r >= crestH - 2 ? P.bodyLight : P.bodyDark)
                }
            }
            // Secondary dorsal fin spike trailing behind main crest
            const moveDir = life.krakenTargetX >= life.krakenNormX ? 1 : -1
            const finX = kx - moveDir * Math.round(7 * scale)
            for (let r = 0; r < Math.max(1, crestH - 1); r++) {
                plot(finX, waterY - r, r === crestH - 2 ? P.boneLight : P.bodyMid)
                plot(finX - 1, waterY - r, P.outline)
                plot(finX + 1, waterY - r, P.outline)
            }
        }
        // Lazy slow-swaying barbed tentacle tip midway through idle
        if (u > 0.35 && u < 0.78) {
            const tu = (u - 0.35) / 0.43
            const tEnv = tu < 0.25 ? tu / 0.25 : tu > 0.75 ? (1 - tu) / 0.25 : 1
            drawTentacle(
                kx + Math.round(12 * scale),
                waterY,
                Math.round(tEnv * 9 * scale),
                2.4 * scale,
                1.8,
                1.1,
                1,
                1
            )
        }
        const moveDir = life.krakenTargetX >= life.krakenNormX ? 1 : -1
        const wakeTick = Math.floor(t * 2.5) % 4
        for (let w = 0; w < 4; w++) {
            const wx = kx - moveDir * (Math.round((8 + w * 6 + wakeTick) * scale))
            plot(wx, waterY + (w & 1), w === 0 ? P.foamMid : P.foamDark)
        }
        drawWaterlineFoam(kx, waterY, Math.round(9 * scale), 0.65)
    } else if (mode === "peek") {
        // Huge horned cephalopod head rises ~68% out, 4 glowing eyes scan & blink, twin barbed tentacles coil
        const env = u < 0.22 ? easeOutCubic(u / 0.22) : u > 0.76 ? easeOutCubic((1 - u) / 0.24) : 1
        const scanPhase = Math.sin(u * Math.PI * 3.0)
        const lookDir: -1 | 0 | 1 = scanPhase < -0.35 ? -1 : scanPhase > 0.35 ? 1 : 0
        const isBlink = (u > 0.45 && u < 0.50) || (u > 0.66 && u < 0.70)

        const sideLen = Math.round(env * 16 * scale)
        if (sideLen > 2) {
            drawTentacle(kx - Math.round(19 * scale), waterY, sideLen, 3.2 * scale, 2.1, 0.4, -1, 1)
            drawTentacle(kx + Math.round(19 * scale), waterY, sideLen - 2, 3.2 * scale, 2.4, 2.1, 1, 1)
        }
        drawHead(kx, waterY, env * 0.70, false, lookDir, isBlink)
        if (u < 0.28) drawSplash(kx, waterY, u / 0.28, Math.round(6 * scale))
    } else if (mode === "tentacles") {
        // Five titanic writhing barbed tentacles tower into the crimson sky
        const tentacleDefs: Array<{ dx: number; maxH: number; bend: number; freq: number; phase: number; sign: 1 | -1; thick: 1 | 2; delay: number }> = [
            { dx: -25 * scale, maxH: 27 * scale, bend: 4.4 * scale, freq: 2.6, phase: 0.2, sign: -1, thick: 1, delay: 0.08 },
            { dx: -13 * scale, maxH: 37 * scale, bend: 5.0 * scale, freq: 2.9, phase: 1.4, sign: -1, thick: 2, delay: 0.0 },
            { dx: 0 * scale, maxH: 33 * scale, bend: 4.2 * scale, freq: 2.4, phase: 2.7, sign: 1, thick: 2, delay: 0.14 },
            { dx: 14 * scale, maxH: 41 * scale, bend: 5.4 * scale, freq: 3.1, phase: 0.9, sign: 1, thick: 2, delay: 0.04 },
            { dx: 26 * scale, maxH: 26 * scale, bend: 4.0 * scale, freq: 2.8, phase: 3.8, sign: 1, thick: 1, delay: 0.18 },
        ]
        drawWaterlineFoam(kx, waterY, Math.round(25 * scale), 0.95)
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
        // Sinister stalking tentacle + low spiky crown crest sliding along the churned waves
        const env = u < 0.25 ? u / 0.25 : u > 0.75 ? (1 - u) / 0.25 : 1
        const creepX = kx + Math.round(Math.sin(u * Math.PI * 2) * 8 * scale)
        drawHead(kx - Math.round(8 * scale), waterY, env * 0.24, false, 1, false)
        drawTentacle(creepX, waterY, Math.round(5 + env * 12 * scale), 3.2 * scale, 2.8, 1.2, 1, 1)
    } else if (mode === "roar") {
        // Leviathan rears high out of the crimson sea, unhinges its abyssal jaw, & unleashes a sonic roar across the sky!
        const env = u < 0.18 ? easeOutCubic(u / 0.18) : u > 0.80 ? easeOutCubic((1 - u) / 0.20) : 1
        const armEnv = u < 0.16 ? easeOutCubic(u / 0.16) : u > 0.82 ? easeOutCubic((1 - u) / 0.18) : 1
        const roarLevel =
            u < 0.16
                ? 0
                : u < 0.24
                  ? easeOutCubic((u - 0.16) / 0.08)
                  : u < 0.72
                    ? 0.90 + Math.sin((u - 0.24) * Math.PI * 6) * 0.10
                    : u < 0.82
                      ? 1 - easeOutCubic((u - 0.72) / 0.10)
                      : 0

        // Flanking tentacles flare outward in roaring dominance
        const splay = Math.round(roarLevel * 4 * scale)
        drawTentacle(kx - Math.round(23 * scale) - splay, waterY, Math.round(armEnv * 31 * scale), 4.8 * scale, 3.2, 0.3, -1, 2)
        drawTentacle(kx + Math.round(23 * scale) + splay, waterY, Math.round(armEnv * 31 * scale), 4.8 * scale, 3.3, 2.2, 1, 2)
        drawTentacle(kx - Math.round(13 * scale), waterY, Math.round(armEnv * 17 * scale), 2.8 * scale, 3.8, 1.4, -1, 1)
        drawTentacle(kx + Math.round(13 * scale), waterY, Math.round(armEnv * 17 * scale), 2.8 * scale, 3.6, 3.1, 1, 1)

        const emergeH = env * 0.94
        drawHead(kx, waterY, emergeH, roarLevel > 0.12, 0, false, roarLevel)

        if (u >= 0.20 && u < 0.78) {
            const roarProg = (u - 0.20) / 0.58
            const roarMouthY = waterY - Math.round(29 * scale * emergeH * 0.24)
            drawKrakenRoarEffects(kx, roarMouthY, roarProg, Math.min(1, roarLevel * 1.05))
        }
        if (u < 0.28) {
            drawSplash(kx - Math.round(14 * scale), waterY, u / 0.28, Math.round(6 * scale))
            drawSplash(kx + Math.round(14 * scale), waterY, u / 0.28, Math.round(6 * scale))
        }
    } else if (mode === "rise") {
        // Full colossal Kraken emerges: giant horned spiky dome + blazing 4 slit eyes + 4 towering tentacles + front jaw arms
        const env = u < 0.22 ? easeOutCubic(u / 0.22) : u > 0.78 ? easeOutCubic((1 - u) / 0.22) : 1
        const armEnv = u < 0.18 ? easeOutCubic(u / 0.18) : u > 0.80 ? easeOutCubic((1 - u) / 0.20) : 1
        const riseRoar = u >= 0.38 && u < 0.64 ? Math.sin(((u - 0.38) / 0.26) * Math.PI) * 0.85 : 0

        // Outer colossal framing tentacles towering above the horizon
        drawTentacle(kx - Math.round(27 * scale), waterY, Math.round(armEnv * 44 * scale), 5.6 * scale, 2.5, 0.5, -1, 2)
        drawTentacle(kx + Math.round(27 * scale), waterY, Math.round(armEnv * 43 * scale), 5.6 * scale, 2.7, 2.3, 1, 2)
        // Inner reaching arms
        drawTentacle(kx - Math.round(15 * scale), waterY, Math.round(armEnv * 32 * scale), 3.8 * scale, 3.1, 1.7, -1, 2)
        drawTentacle(kx + Math.round(15 * scale), waterY, Math.round(armEnv * 33 * scale), 3.8 * scale, 2.9, 3.5, 1, 2)

        const lookPulse = Math.sin(u * Math.PI * 2.5)
        const lookDir: -1 | 0 | 1 = riseRoar > 0.2 ? 0 : lookPulse < -0.35 ? -1 : lookPulse > 0.35 ? 1 : 0
        drawHead(kx, waterY, env, true, lookDir, false, riseRoar)

        if (riseRoar > 0.15) {
            const roarMouthY = waterY - Math.round(28 * scale * env * 0.24)
            drawKrakenRoarEffects(kx, roarMouthY, (u - 0.38) / 0.26, riseRoar)
        }

        // Shorter foreground mandible arms framing the gaping beak
        if (armEnv > 0.25) {
            drawTentacle(kx - Math.round(9 * scale), waterY + 1, Math.round(armEnv * 11 * scale), 2.1 * scale, 3.4, 0.9, -1, 1)
            drawTentacle(kx + Math.round(9 * scale), waterY + 1, Math.round(armEnv * 11 * scale), 2.1 * scale, 3.6, 2.6, 1, 1)
        }

        if (u < 0.34) {
            drawSplash(kx - Math.round(20 * scale), waterY, u / 0.34, Math.round(5 * scale))
            drawSplash(kx + Math.round(20 * scale), waterY, u / 0.34, Math.round(5 * scale))
        }
    } else if (mode === "slam") {
        // Colossal Kraken rears horned head & slams a massive barbed tentacle across the sea
        const headEnv = u < 0.18 ? u / 0.18 : u > 0.82 ? (1 - u) / 0.18 : 1
        drawHead(kx + Math.round(6 * scale), waterY, headEnv * 0.68, u > 0.22 && u < 0.68, -1, false)

        drawTentacle(kx + Math.round(19 * scale), waterY, Math.round(headEnv * 17 * scale), 3.0 * scale, 2.6, 1.9, 1, 1)

        const targetX = kx - Math.round(16 * scale)
        if (u < 0.42) {
            const cu = easeOutCubic(u / 0.42)
            drawTentacle(targetX + Math.round(4 * scale), waterY, Math.round(10 + cu * 34 * scale), 5.2 * scale, 3.6, 0.8, -1, 2)
        } else if (u < 0.56) {
            const su = (u - 0.42) / 0.14
            const whipLen = Math.max(3, Math.round((1 - su) * 42 * scale))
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

    // Fading Crimson-Black Pixel Smoke Animation Erupting Around the Intimidated & Retreating Kraken
    for (let i = 0; i < life.krakenSmoke.length; i++) {
        const s = life.krakenSmoke[i]
        const p = Math.max(0, Math.min(1, s.age / Math.max(0.1, s.life)))
        if (p >= 1) continue
        const envAlpha = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.15)
        if (envAlpha <= 0.04) continue

        const cx = Math.round(s.x)
        const cy = Math.round(s.y)
        const rad = Math.max(1, Math.round(s.radius))
        const r2 = (s.radius + 0.35) * (s.radius + 0.35)
        const dissolveStep = Math.floor(p * 6)

        for (let oy = -rad; oy <= rad; oy++) {
            for (let ox = -rad; ox <= rad; ox++) {
                // Lumpy billowing pixel cloud edge modulation
                const lump = ((ox * 3 + oy * 5 + s.seed) & 3) === 0 ? 0.65 : 0
                const d2 = ox * ox + oy * oy
                if (d2 > r2 - lump) continue

                const px = cx + ox
                const py = cy + oy

                // Ordered retro pixel-art smoke dissolve in later half of puff life
                const bayer = ((px & 1) << 1) | ((px ^ py) & 1)
                if (p > 0.72 && bayer !== (s.seed & 3)) continue
                else if (p > 0.46 && ((px + py + s.seed + dissolveStep) & 3) === 0) continue

                const normD = Math.sqrt(d2) / Math.max(1, s.radius)
                const litTopLeft = ox + oy < -rad * 0.35
                let col = P.bodyDeep
                if (s.ember && p < 0.36 && normD < 0.38 && ((px + s.seed) & 1) === 0) {
                    col = p < 0.18 ? P.eyeGlow : P.foamMid
                } else if (litTopLeft && normD > 0.42) {
                    col = p < 0.45 ? P.bodyMid : P.foamDark
                } else if (normD > 0.72) {
                    col = P.outline
                } else if (((px ^ py) + s.seed) & 1) {
                    col = P.bodyDark
                }

                const radialAlpha = Math.max(0.2, 1 - normD * 0.48)
                blendGlobalPx(px, py, col, envAlpha * radialAlpha * 0.90)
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

    // Floating Figure's Demonic Sonic Waves, Acoustic Shock Fronts & Pressure Burst Over the Kraken
    if (life.encounterActive) {
        const eu = Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
        if (eu >= 0.30 && eu < 0.74) {
            const fx = Math.round(life.flyerX)
            const fy = Math.round(life.flyerY)
            const C = SKY_CREATURE_PALETTE
            const maxSpan = Math.max(48, Math.round(artW * 0.36))

            // 1. Four staggered harmonic sonic shockwave rings with bright scarlet crests, void wakes & acoustic ripples
            const waveConfigs: ReadonlyArray<{ start: number; span: number; reachMul: number; peakAlpha: number; harms: number }> = [
                { start: 0.30, span: 0.20, reachMul: 0.78, peakAlpha: 0.80, harms: 12 },
                { start: 0.36, span: 0.24, reachMul: 1.05, peakAlpha: 0.92, harms: 16 },
                { start: 0.43, span: 0.22, reachMul: 0.92, peakAlpha: 0.76, harms: 14 },
                { start: 0.50, span: 0.22, reachMul: 0.72, peakAlpha: 0.58, harms: 18 },
            ]

            for (let w = 0; w < waveConfigs.length; w++) {
                const cfg = waveConfigs[w]
                if (eu < cfg.start || eu > cfg.start + cfg.span) continue
                const wu = (eu - cfg.start) / cfg.span
                const ringR = 8 + easeOutCubic(wu) * maxSpan * cfg.reachMul
                const ringFade = (wu < 0.12 ? wu / 0.12 : 1 - (wu - 0.12) / 0.88) * cfg.peakAlpha
                if (ringFade <= 0.04) continue

                const bandHalf = 3.4
                const minR = Math.max(5, Math.floor(ringR - bandHalf - 1.5))
                const maxR = Math.ceil(ringR + bandHalf + 1.5)
                const minR2 = minR * minR
                const maxR2 = maxR * maxR

                const paintAnnulusPx = (dx: number, dy: number) => {
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    const ang = Math.atan2(dy, dx)
                    // Oscillating acoustic harmonic modulation warping the ring into pulsing sound waves
                    const acousticRipple = Math.sin(ang * cfg.harms + t * 28 + w * 1.9) * 1.15
                    const subRipple = Math.cos(ang * (cfg.harms * 2) - t * 36) * 0.45
                    const signedDelta = dist - (ringR + acousticRipple + subRipple)

                    if (signedDelta < -3.0 || signedDelta > 2.4) return

                    // Bright leading shock crest (+0.0..+2.0), crisp core edge, dark vacuum wake behind (-2.8..-0.6)
                    const ditherBit = ((fx + dx + fy + dy) & 1) === 0
                    if (signedDelta >= -0.55) {
                        const crestNorm = Math.max(0, 1 - Math.abs(signedDelta - 0.45) / 1.95)
                        const crackle = Math.sin(ang * (cfg.harms - 2) - t * 24 + w) * 0.25 + 0.75
                        const a = crestNorm * ringFade * crackle
                        const col =
                            signedDelta > -0.1 && signedDelta < 0.85 && crackle > 0.72
                                ? C.auraCore
                                : signedDelta < 1.25
                                  ? C.auraBright
                                  : C.auraMid
                        blendGlobalPx(fx + dx, fy + dy, col, a)
                    } else if (ditherBit || signedDelta > -1.8) {
                        // Dark abyssal pressure trough trailing directly inside the sonic wave front
                        const wakeNorm = Math.max(0, 1 - Math.abs(signedDelta + 1.6) / 1.5)
                        blendGlobalPx(fx + dx, fy + dy, C.auraAbyss, wakeNorm * ringFade * 0.62)
                    }
                }

                for (let dy = -maxR; dy <= maxR; dy++) {
                    const outerX = Math.floor(Math.sqrt(Math.max(0, maxR2 - dy * dy)))
                    const innerX = Math.abs(dy) < minR ? Math.floor(Math.sqrt(Math.max(0, minR2 - dy * dy))) + 1 : 0
                    if (innerX === 0) {
                        for (let dx = -outerX; dx <= outerX; dx++) {
                            paintAnnulusPx(dx, dy)
                        }
                    } else {
                        for (let dx = -outerX; dx <= -innerX; dx++) {
                            paintAnnulusPx(dx, dy)
                        }
                        for (let dx = innerX; dx <= outerX; dx++) {
                            paintAnnulusPx(dx, dy)
                        }
                    }
                }
            }

            // 2. Directional Sonic Concussion Arcs Racing Downward Toward the Kraken & Severed Tentacle
            const aimDx = kx - fx
            const aimDy = Math.max(12, waterY - fy)
            const aimLen = Math.hypot(aimDx, aimDy) || 1
            const dirX = aimDx / aimLen
            const dirY = aimDy / aimLen
            const perpX = -dirY
            const perpY = dirX

            for (let arc = 0; arc < 3; arc++) {
                const arcStart = 0.34 + arc * 0.06
                const arcSpan = 0.16
                if (eu < arcStart || eu > arcStart + arcSpan) continue
                const au = (eu - arcStart) / arcSpan
                const travel = 12 + easeOutCubic(au) * aimLen * 1.05
                const arcSpread = 6 + au * 18
                const arcAlpha = (1 - au) * 0.88
                const arcSteps = Math.max(14, Math.round(arcSpread * 2.2))

                for (let i = -arcSteps; i <= arcSteps; i++) {
                    const uArc = i / arcSteps // -1..+1
                    const bow = (1 - uArc * uArc) * (3.5 + au * 4.5)
                    const ripple = Math.sin(uArc * 10 + t * 32 + arc) * 0.65
                    const distAlong = travel + bow + ripple
                    const lat = uArc * arcSpread
                    const px = Math.round(fx + dirX * distAlong + perpX * lat)
                    const py = Math.round(fy + dirY * distAlong + perpY * lat)
                    const edgeFade = 1 - Math.abs(uArc) * 0.55
                    blendGlobalPx(px, py, Math.abs(uArc) < 0.45 ? C.auraCore : C.auraBright, arcAlpha * edgeFade)
                    blendGlobalPx(Math.round(px - dirX), Math.round(py - dirY), C.auraMid, arcAlpha * edgeFade * 0.55)
                }

                // Sea-surface sonic depression glints when the downward blast reaches waterTop..waterY
                const impactY = fy + dirY * travel
                if (impactY >= waterTop - 2 && impactY <= waterY + 8) {
                    const surfX = Math.round(fx + dirX * travel)
                    const surfY = Math.max(waterTop, Math.min(artH - 2, Math.round(impactY)))
                    const surfW = Math.round(10 + au * 18)
                    for (let sx = -surfW; sx <= surfW; sx += 2) {
                        const sFade = (1 - Math.abs(sx) / surfW) * arcAlpha
                        blendGlobalPx(surfX + sx, surfY, Math.abs(sx) < surfW * 0.4 ? P.foamLight : P.foamMid, sFade * 0.85)
                    }
                }
            }

            // 3. Radiating Demonic Sonic Pressure Tendrils Whipping Outward Across the Sky
            const burstEnv = eu < 0.36 ? (eu - 0.30) / 0.06 : eu > 0.60 ? (0.74 - eu) / 0.14 : 1
            for (let r = 0; r < 12; r++) {
                const baseAng = (r / 12) * Math.PI * 2 + Math.sin(t * 10 + r) * 0.18
                const boltLen = Math.round((15 + ((r * 7 + Math.floor(t * 22)) % 14)) * burstEnv)
                for (let step = 8; step <= boltLen; step++) {
                    const jitter = Math.sin(step * 1.6 + t * 28 + r) * 1.25
                    const px = Math.round(fx + Math.cos(baseAng) * step - Math.sin(baseAng) * jitter)
                    const py = Math.round(fy + Math.sin(baseAng) * step + Math.cos(baseAng) * jitter)
                    const col = step < boltLen - 3 ? C.auraBright : step % 2 === 0 ? C.auraMid : C.auraCore
                    blendGlobalPx(px, py, col, (1 - step / Math.max(9, boltLen + 2)) * 0.78 * burstEnv)
                }
            }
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
    const { artW, waterTop, rows, src, nightSrc, mx, my, maxTransDist, cRing, cRingIn, img, out } = scene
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

    const isTransitioning = scene.isBlood && !life.bloodTransDone && nightSrc !== null
    const transU = isTransitioning ? Math.max(0, Math.min(1, life.bloodTransAge / Math.max(0.5, life.bloodTransDur))) : 1
    const waveFront = isTransitioning ? ((transU - 0.10) / 0.78) * 1.24 : 2.0
    const globalFade = isTransitioning ? transU * transU * (3 - 2 * transU) * 0.65 : 1.0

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
            if (isTransitioning && nightSrc) {
                const nd = Math.hypot(x - mx, (y - my) * 1.12) / maxTransDist
                const diff = waveFront - nd
                const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
                const smoothBand = band * band * (3 - 2 * band)
                const bv = BAYER[(x & 1) + ((y & 1) << 1)]
                const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - bv) * 0.20))
                const alpha = Math.max(globalFade * 0.42, dithered)
                const nPx = nightSrc[ro + sx]
                const bPx = src[ro + sx]
                let col = alpha >= 0.99 ? bPx : alpha <= 0.01 ? nPx : mixPacked(nPx, bPx, alpha)
                if (Math.abs(diff) < 0.015 && hash(x, y, Math.floor(t * 20) + 7) < 0.38) {
                    col = mixPacked(col, ((x ^ r) & 1) === 0 ? cRing : cRingIn, 0.72)
                }
                out[ro + x] = col
            } else {
                out[ro + x] = src[ro + sx]
            }
        }
    }
    if (scene.isDay) {
        drawDayFisherman(scene, t, adv, life)
    } else if (scene.isBlood) {
        drawBloodKraken(scene, actx, t, adv, life)
    } else {
        drawNightOceanLife(scene, actx, t, adv, life, ptr)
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
        skipBloodTransition = false,
        onBloodTransitionComplete,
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
        skipBloodTransition,
        onBloodTransitionComplete,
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

        const crimsonGrainCanvas = document.createElement("canvas")
        crimsonGrainCanvas.width = 160
        crimsonGrainCanvas.height = 160
        const cgctx = crimsonGrainCanvas.getContext("2d")
        if (cgctx) {
            const cgimg = cgctx.createImageData(160, 160)
            for (let i = 0; i < cgimg.data.length; i += 4) {
                const v = Math.random()
                cgimg.data[i] = Math.round(90 + v * 165)
                cgimg.data[i + 1] = Math.round(v * 28)
                cgimg.data[i + 2] = Math.round(8 + v * 46)
                cgimg.data[i + 3] = 255
            }
            cgctx.putImageData(cgimg, 0, 0)
        }
        const crimsonGrainPattern = ctx.createPattern(crimsonGrainCanvas, "repeat")

        const abRedCanvas = document.createElement("canvas")
        const abRedCtx = abRedCanvas.getContext("2d")
        const abCyanCanvas = document.createElement("canvas")
        const abCyanCtx = abCyanCanvas.getContext("2d")

        const initIsBlood = liveRef.current.mode !== "day" && liveRef.current.variant === "blood"
        const initSkipBlood = Boolean(liveRef.current.skipBloodTransition)
        const skyLife: SkyLifeState = {
            isDay: liveRef.current.mode === "day",
            isBlood: initIsBlood,
            artW: 0,
            hzTop: 0,
            meteors: [],
            nextMeteorIn: 1.4,
            birds: [],
            nextCatchIn: 5.0,
            catchAge: -1,
            krakenMode: initIsBlood && !initSkipBlood ? "idle" : "peek",
            krakenAge: 0,
            krakenDur: KRAKEN_SEQUENCE[0].dur,
            krakenCycleIdx: 0,
            krakenNormX: 0.72,
            krakenTargetX: 0.36,
            krakenNormY: 0.55,
            krakenTargetY: 0.45,
            krakenBubbles: [],
            krakenBubblePulseIn: 0.35,
            krakenSmoke: [],
            flyerPhase: initIsBlood && !initSkipBlood ? "absent" : "enter",
            flyerAge: 0,
            flyerDur: 3.6,
            flyerX: -18,
            flyerY: 42,
            flyerPrevX: -18,
            flyerPrevY: 42,
            flyerVx: 0,
            flyerYaw: 1,
            flyerYawVel: 0,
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
            flyerTrail: [],
            flyerTrailAcc: 0,
            encounterActive: false,
            encounterAge: 0,
            encounterDur: 8.4,
            encounterCooldown: 9.0,
            encounterRetreatBubbleDone: false,
            encounterSmokeAcc: 0,
            screenShakeAmp: 0,
            moonPhase: 0,
            moonPhaseTarget: 0,
            bloodTransAge: 0,
            bloodTransDur: 3.8,
            bloodTransDone: !initIsBlood || initSkipBlood,
            bloodTransBubbleAt55: false,
            bloodTransAwakened: initIsBlood && initSkipBlood,
            ptrY: 0.5,
            constellationGlow: [0, 0, 0],
            bioRipples: [],
            bioSparkles: [],
            bioWakeAcc: 0,
            boatNormX: 0.24,
            boatDir: 1,
            whalePhase: "submerged",
            whaleAge: 0,
            whaleDur: 2.5,
            whaleNextIn: 4.5,
            whaleNormX: 0.68,
            whaleNormY: 0.35,
            whaleDir: -1,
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
            const h = root.offsetHeight || 1
            const target = e.target as HTMLElement
            const ox = target === root || target === canvas ? e.offsetX : ptr.x * w
            const oy = target === root || target === canvas ? e.offsetY : skyLife.ptrY * h
            ptr.x = ox / w
            skyLife.ptrY = Math.max(0, Math.min(1, oy / h))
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
                if (scene.isBlood && skyLife.bloodTransDone && cy >= scene.waterTop) {
                    if (skyLife.encounterActive) {
                        skyLife.encounterActive = false
                        skyLife.encounterCooldown = 14.0
                        skyLife.screenShakeAmp = 0
                    }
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
                    const nextAttack: KrakenMode =
                        skyLife.krakenMode === "slam"
                            ? "roar"
                            : skyLife.krakenMode === "roar"
                              ? "rise"
                              : "slam"
                    skyLife.krakenMode = nextAttack
                    skyLife.krakenAge = 0
                    skyLife.krakenDur = nextAttack === "slam" ? 3.2 : nextAttack === "roar" ? 4.8 : 6.0
                    spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, true)
                } else if (!scene.isBlood && cy >= scene.waterTop) {
                    // Clicking the Night Pixel sea triggers expanding bioluminescent ripples & summons a breaching whale!
                    if (skyLife.bioRipples.length < 8) {
                        skyLife.bioRipples.push({
                            x: cx,
                            y: cy,
                            age: 0,
                            life: 1.6,
                            maxR: Math.max(14, Math.round(scene.artW * 0.16)),
                        })
                    }
                    for (let k = 0; k < 10 && skyLife.bioSparkles.length < 48; k++) {
                        const ang = (k / 10) * Math.PI * 2 + Math.random() * 0.4
                        const spd = 8 + Math.random() * 14
                        skyLife.bioSparkles.push({
                            x: cx + (Math.random() - 0.5) * 4,
                            y: cy + (Math.random() - 0.5) * 2,
                            vx: Math.cos(ang) * spd,
                            vy: Math.sin(ang) * spd * 0.42,
                            age: 0,
                            life: 0.75 + Math.random() * 0.45,
                            tone: k % 3 === 0 ? 0 : k % 3 === 1 ? 1 : 2,
                        })
                    }
                    skyLife.whaleNormX = Math.max(0.12, Math.min(0.88, rx))
                    skyLife.whaleNormY = Math.max(0.14, Math.min(0.82, (cy - scene.waterTop) / Math.max(1, scene.rows)))
                    skyLife.whaleDir = rx < 0.5 ? 1 : -1
                    skyLife.whalePhase = "breach"
                    skyLife.whaleAge = 0
                    skyLife.whaleDur = 2.5
                } else {
                    spawnMeteor(cx, Math.min(scene.hzTop * 0.45, cy), true)
                    if (!scene.isBlood && scene.constellationAnchors.length > 0) {
                        // Sky click pulses the nearest constellation cluster brightly
                        let bestIdx = 0
                        let bestDist = Infinity
                        for (let g = 0; g < scene.constellationAnchors.length; g++) {
                            const anc = scene.constellationAnchors[g]
                            const d = Math.hypot(cx - anc.cx, cy - anc.cy)
                            if (d < bestDist) {
                                bestDist = d
                                bestIdx = g
                            }
                        }
                        skyLife.constellationGlow[bestIdx] = 1.0
                    }
                    if (scene.isBlood && skyLife.bloodTransDone) {
                        const hitMoon = Math.hypot(cx - scene.mx, cy - scene.my) <= scene.moonR + 4
                        if (hitMoon) {
                            // Clicking the Blood Moon advances cleanly through lunar phases with an eclipse flare!
                            skyLife.moonPhaseTarget += Math.PI / 4
                            spawnMeteor(scene.mx + (Math.random() - 0.5) * scene.moonR, Math.max(4, scene.my - scene.moonR), true)
                            return
                        }
                        if (skyLife.encounterActive) {
                            skyLife.encounterActive = false
                            skyLife.encounterCooldown = 14.0
                            skyLife.screenShakeAmp = 0
                        }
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

            // Update sky life state (shooting stars + aurora/whales/lantern boat in night mode, Kraken in blood moon, birds + fisherman in day)
            if (skyLife.isDay !== scene.isDay || skyLife.isBlood !== scene.isBlood) {
                skyLife.isDay = scene.isDay
                skyLife.isBlood = scene.isBlood
                skyLife.meteors = []
                skyLife.birds = scene.isDay ? seedDayBirds(scene.artW, scene.hzTop) : []
                skyLife.bioRipples = []
                skyLife.bioSparkles = []
                skyLife.bioWakeAcc = 0
                skyLife.whalePhase = "submerged"
                skyLife.whaleAge = 0
                skyLife.whaleNextIn = 3.5
                skyLife.constellationGlow = [0, 0, 0]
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
                skyLife.krakenSmoke = []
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
                skyLife.encounterActive = false
                skyLife.encounterAge = 0
                skyLife.encounterDur = 8.4
                skyLife.encounterCooldown = 9.0
                skyLife.encounterRetreatBubbleDone = false
                skyLife.encounterSmokeAcc = 0
                skyLife.screenShakeAmp = 0
                skyLife.moonPhase = 0
                skyLife.moonPhaseTarget = 0
                const shouldSkipBlood = Boolean(live.skipBloodTransition)
                skyLife.bloodTransAge = 0
                skyLife.bloodTransDur = 3.8
                skyLife.bloodTransDone = !scene.isBlood || shouldSkipBlood
                skyLife.bloodTransBubbleAt55 = false
                skyLife.bloodTransAwakened = scene.isBlood && shouldSkipBlood
                if (scene.isBlood && !shouldSkipBlood) {
                    // Hold Kraken & sky figure submerged until the Crimson Tide washes over sea & sky
                    skyLife.flyerPhase = "absent"
                    skyLife.flyerDur = 999
                    skyLife.krakenMode = "idle"
                    skyLife.krakenDur = 8.0
                }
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
                    // Advance Blood Moon lunar phases continuously (~28s orbital cycle) + smooth click-step interpolation
                    skyLife.moonPhaseTarget += (realDt * (Math.PI * 2)) / 28
                    skyLife.moonPhase += (skyLife.moonPhaseTarget - skyLife.moonPhase) * Math.min(1, realDt * 7.5)

                    // Advance Night Pixel -> Blood Moon transition (only ticks while visible in viewport!)
                    if (!skyLife.bloodTransDone) {
                        skyLife.bloodTransAge += realDt
                        const tu = Math.max(0, Math.min(1, skyLife.bloodTransAge / Math.max(0.5, skyLife.bloodTransDur)))
                        // Subtle tremor as the crimson eclipse & tide wave wash across sky and sea
                        skyLife.screenShakeAmp =
                            tu >= 0.14 && tu < 0.48
                                ? 0.55 * Math.sin(((tu - 0.14) / 0.34) * Math.PI)
                                : Math.max(0, skyLife.screenShakeAmp - realDt * 4)

                        if (skyLife.bloodTransAge >= skyLife.bloodTransDur) {
                            skyLife.bloodTransDone = true
                            skyLife.bloodTransAwakened = true
                            skyLife.screenShakeAmp = 0

                            // Only now that the Blood Moon is fully active, awaken both Kraken and Cloaked Figure!
                            skyLife.krakenMode = "peek"
                            skyLife.krakenAge = 0
                            skyLife.krakenDur = KRAKEN_SEQUENCE[0].dur
                            skyLife.krakenCycleIdx = 0
                            skyLife.krakenBubbles = []
                            skyLife.krakenSmoke = []
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, true)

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
                            live.onBloodTransitionComplete?.()
                        }
                    } else {
                    // Encounter chance between Kraken and Floating Figure when both occupy open sky/sea
                    if (!skyLife.encounterActive) {
                        skyLife.encounterCooldown -= realDt
                        const flyerReady =
                            (skyLife.flyerPhase === "hover" ||
                                skyLife.flyerPhase === "idle" ||
                                skyLife.flyerPhase === "circle") &&
                            skyLife.flyerX >= scene.artW * 0.18 &&
                            skyLife.flyerX <= scene.artW * 0.82
                        if (skyLife.encounterCooldown <= 0) {
                            if (flyerReady && Math.random() < 0.55) {
                                skyLife.encounterActive = true
                                skyLife.encounterAge = 0
                                skyLife.encounterDur = 8.4
                                skyLife.encounterRetreatBubbleDone = false
                                skyLife.encounterSmokeAcc = 0
                                skyLife.screenShakeAmp = 0
                                skyLife.flyerPhase = "hover"
                                skyLife.flyerAge = 0
                                skyLife.flyerDur = 9.2
                                skyLife.flyerStartX = skyLife.flyerX
                                skyLife.flyerStartY = skyLife.flyerY
                                skyLife.flyerTargetX = Math.max(26, Math.min(scene.artW - 26, skyLife.flyerX))
                                skyLife.flyerTargetY = Math.max(20, Math.min(scene.hzTop * 0.50, skyLife.flyerY))
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 9, true)
                            } else {
                                skyLife.encounterCooldown = 2.0
                            }
                        }
                    }

                    if (skyLife.encounterActive) {
                        const prevEu = Math.max(0, Math.min(1, skyLife.encounterAge / Math.max(0.5, skyLife.encounterDur)))
                        skyLife.encounterAge += realDt
                        const eu = Math.max(0, Math.min(1, skyLife.encounterAge / Math.max(0.5, skyLife.encounterDur)))

                        // Screen-shake surges intensely when the Kraken is intimidated, whips back & crashes into retreat
                        if (eu >= 0.44 && eu < 0.88) {
                            const recoilPhase = eu < 0.60 ? (eu - 0.44) / 0.16 : 1 - (eu - 0.60) / 0.28
                            const hitPeak = eu < 0.56 ? 2.25 : 1.75 * Math.max(0, recoilPhase)
                            skyLife.screenShakeAmp = Math.max(0, eu < 0.47 ? ((eu - 0.44) / 0.03) * 2.25 : hitPeak)
                        } else if (eu >= 0.34 && eu < 0.44) {
                            // Initial tremble as the demonic aura & magic circle ignite
                            skyLife.screenShakeAmp = 0.75 * ((eu - 0.34) / 0.10)
                        } else {
                            skyLife.screenShakeAmp = Math.max(0, skyLife.screenShakeAmp - realDt * 4.5)
                        }

                        // Pixel-smoke eruption bursts when the Kraken recoils & retreats beneath the waves
                        if (prevEu < 0.46 && eu >= 0.46) {
                            spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 14, 22, true)
                        }
                        if (eu >= 0.52 && eu < 0.90) {
                            skyLife.encounterSmokeAcc += realDt
                            while (skyLife.encounterSmokeAcc >= 0.065) {
                                skyLife.encounterSmokeAcc -= 0.065
                                spawnKrakenSmokeBurst(
                                    skyLife,
                                    scene.artW,
                                    scene.artH,
                                    scene.waterTop,
                                    eu < 0.74 ? 4 : 2,
                                    eu < 0.70 ? 18 : 10,
                                    eu < 0.66
                                )
                            }
                        }

                        // Kraken surges beneath/beside the figure during grab, then retreats to opposite side
                        const flyerNorm = Math.max(0.12, Math.min(0.88, skyLife.flyerX / Math.max(1, scene.artW)))
                        if (eu < 0.50) {
                            const sideOffset = flyerNorm >= 0.5 ? -0.05 : 0.05
                            skyLife.krakenTargetX = Math.max(0.12, Math.min(0.88, flyerNorm + sideOffset))
                            skyLife.krakenTargetY = 0.06
                        } else {
                            skyLife.krakenTargetX = flyerNorm >= 0.5 ? 0.16 : 0.84
                            skyLife.krakenTargetY = 0.65
                        }

                        const dx = skyLife.krakenTargetX - skyLife.krakenNormX
                        const dy = skyLife.krakenTargetY - skyLife.krakenNormY
                        const dist = Math.hypot(dx, dy)
                        const roamSpeed = eu < 0.45 ? 0.28 : 0.16
                        if (dist > 0.005) {
                            const step = Math.min(dist, roamSpeed * realDt)
                            skyLife.krakenNormX += (dx / dist) * step
                            skyLife.krakenNormY += (dy / dist) * step
                        }

                        if (!skyLife.encounterRetreatBubbleDone && eu >= 0.68) {
                            skyLife.encounterRetreatBubbleDone = true
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 11, true)
                            spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 16, 15, false)
                        }

                        // Figure braces, ascends subtly while radiating its intimidating aura, then settles calmly
                        const auraRise = eu >= 0.32 && eu < 0.72 ? Math.sin(((eu - 0.32) / 0.40) * Math.PI) * -4.2 : 0
                        const tenseBob = Math.sin(t * 2.6) * 0.8
                        skyLife.flyerX = skyLife.flyerTargetX
                        skyLife.flyerY = Math.max(14, skyLife.flyerTargetY + tenseBob + auraRise)

                        stepCloakPhysics(skyLife, realDt, t)
                        skyLife.flyerPrevX = skyLife.flyerX
                        skyLife.flyerPrevY = skyLife.flyerY

                        if (skyLife.encounterAge >= skyLife.encounterDur) {
                            skyLife.encounterActive = false
                            skyLife.encounterCooldown = 20 + Math.random() * 14
                            skyLife.screenShakeAmp = 0
                            skyLife.krakenMode = "idle"
                            skyLife.krakenAge = 0
                            skyLife.krakenDur = 8.0
                            skyLife.krakenCycleIdx = 1
                            skyLife.flyerPhase = "hover"
                            skyLife.flyerAge = 0
                            skyLife.flyerDur = 6.5
                            skyLife.flyerStartX = skyLife.flyerX
                            skyLife.flyerStartY = skyLife.flyerY
                            skyLife.flyerTargetX = skyLife.flyerX
                            skyLife.flyerTargetY = skyLife.flyerY
                        }
                    } else {
                        const ku = skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur)
                        const roarShake =
                            skyLife.krakenMode === "roar" && ku >= 0.20 && ku < 0.78
                                ? 1.35 * Math.sin(((ku - 0.20) / 0.58) * Math.PI)
                                : skyLife.krakenMode === "rise" && ku >= 0.38 && ku < 0.64
                                  ? 0.75 * Math.sin(((ku - 0.38) / 0.26) * Math.PI)
                                  : 0
                        skyLife.screenShakeAmp = Math.max(Math.max(0, skyLife.screenShakeAmp - realDt * 4.5), roarShake)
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

                        const prevKu = skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur)
                        const prevSlamPhase = skyLife.krakenMode === "slam" && prevKu < 0.56
                        const prevPreRoar = skyLife.krakenMode === "roar" && prevKu < 0.22
                        skyLife.krakenAge += realDt
                        const nextKu = skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur)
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
                            nextKu >= 0.56
                        ) {
                            // Extra splash & bubble eruption right on tentacle impact!
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 11, true)
                        } else if (
                            prevPreRoar &&
                            skyLife.krakenMode === "roar" &&
                            nextKu >= 0.22
                        ) {
                            // Water churn & bubble eruption right as the Kraken bellows its sonic roar!
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 12, true)
                        }
                    }

                    // Periodic bubble emission rising from the Kraken's tentacles (calmer rhythm during idle)
                    skyLife.krakenBubblePulseIn -= realDt
                    if (skyLife.krakenBubblePulseIn <= 0) {
                        const isIdle = skyLife.krakenMode === "idle" && !skyLife.encounterActive
                        const isHighActivity =
                            skyLife.encounterActive ||
                            skyLife.krakenMode === "roar" ||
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

                    for (let i = skyLife.krakenSmoke.length - 1; i >= 0; i--) {
                        const s = skyLife.krakenSmoke[i]
                        s.age += realDt
                        const p = s.age / Math.max(0.1, s.life)
                        if (p >= 1) {
                            skyLife.krakenSmoke.splice(i, 1)
                            continue
                        }
                        s.x += s.vx * realDt
                        s.y += s.vy * realDt
                        s.vx *= Math.max(0, 1 - 1.5 * realDt)
                        s.vy *= Math.max(0, 1 - 1.2 * realDt)
                        s.radius = s.maxRadius * Math.max(0.3, easeOutCubic(Math.min(1, p * 1.9)))
                    }

                    if (!skyLife.encounterActive) {
                        // Mysterious Wingless Cloaked Levitating Figure Choreography + Calm Pacing (no teleport glitches)
                        skyLife.flyerAge += realDt
                        const fu = Math.max(0, Math.min(1, skyLife.flyerAge / Math.max(0.2, skyLife.flyerDur)))
                        const prevX = skyLife.flyerX
                        if (skyLife.flyerPhase === "enter") {
                            const easeF = easeOutCubic(fu)
                            skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * easeF
                            skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * easeF + Math.sin(fu * Math.PI) * -4
                        } else if (skyLife.flyerPhase === "idle") {
                            // Slow eerie levitating drift across a gentle horizontal arc with subtle weightless vertical bob
                            const spanX = Math.max(10, scene.artW * 0.085)
                            const spanY = Math.max(3, scene.hzTop * 0.045)
                            skyLife.flyerX = skyLife.flyerTargetX + Math.sin(fu * Math.PI * 2) * spanX * skyLife.flyerDir
                            skyLife.flyerY =
                                skyLife.flyerTargetY +
                                Math.sin(fu * Math.PI * 2) * spanY +
                                Math.sin(fu * Math.PI * 6) * 1.35
                            const vx = (skyLife.flyerX - prevX) / Math.max(0.001, realDt)
                            if (Math.abs(vx) > 2.2) skyLife.flyerDir = vx >= 0 ? 1 : -1
                        } else if (skyLife.flyerPhase === "hover") {
                            // Haunting stationary mid-air levitation with subtle figure-eight bob & lateral sway
                            const swayX = Math.sin(fu * Math.PI * 2) * 2.2
                            const bobY = Math.sin(fu * Math.PI * 4) * 2.1 + Math.sin(fu * Math.PI * 6) * 0.45
                            skyLife.flyerX = skyLife.flyerTargetX + swayX
                            skyLife.flyerY = skyLife.flyerTargetY + bobY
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
                    }
                } else {
                    // Standard Night Pixel Updates: Constellations, Bioluminescent Ripples/Wake, Lantern Boat, & Breaching Whales
                    const ptrArtX = ptr.x * scene.artW
                    const ptrArtY = skyLife.ptrY * scene.artH
                    for (let g = 0; g < scene.constellationAnchors.length; g++) {
                        const anc = scene.constellationAnchors[g]
                        const d = Math.hypot(ptrArtX - anc.cx, ptrArtY - anc.cy)
                        const hoverTarget =
                            ptr.over > 0.1 && ptrArtY < scene.hzTop && d < scene.artW * 0.18
                                ? Math.max(0, 1 - d / (scene.artW * 0.18)) * 0.92
                                : 0
                        const prevG = skyLife.constellationGlow[g] ?? 0
                        const nextG = hoverTarget > prevG ? prevG + (hoverTarget - prevG) * Math.min(1, realDt * 8) : Math.max(hoverTarget, prevG - realDt * 0.65)
                        skyLife.constellationGlow[g] = nextG
                    }

                    // Drift Lantern Boat peacefully across midnight waters
                    skyLife.boatNormX += skyLife.boatDir * 0.015 * realDt
                    if (skyLife.boatNormX >= 0.84) {
                        skyLife.boatNormX = 0.84
                        skyLife.boatDir = -1
                    } else if (skyLife.boatNormX <= 0.16) {
                        skyLife.boatNormX = 0.16
                        skyLife.boatDir = 1
                    }

                    // Pointer-trail bioluminescent water wake sparkles
                    if (ptr.over > 0.15 && ptrArtY >= scene.waterTop) {
                        skyLife.bioWakeAcc += realDt
                        while (skyLife.bioWakeAcc >= 0.08 && skyLife.bioSparkles.length < 48) {
                            skyLife.bioWakeAcc -= 0.08
                            skyLife.bioSparkles.push({
                                x: ptrArtX + (Math.random() - 0.5) * 6,
                                y: ptrArtY + (Math.random() - 0.5) * 2,
                                vx: (Math.random() - 0.5) * 6,
                                vy: (Math.random() - 0.5) * 2.5,
                                age: 0,
                                life: 0.65 + Math.random() * 0.35,
                                tone: Math.random() < 0.3 ? 0 : 1,
                            })
                        }
                    } else {
                        skyLife.bioWakeAcc = 0
                    }

                    for (let i = skyLife.bioRipples.length - 1; i >= 0; i--) {
                        const rp = skyLife.bioRipples[i]
                        rp.age += realDt
                        if (rp.age >= rp.life) skyLife.bioRipples.splice(i, 1)
                    }
                    for (let i = skyLife.bioSparkles.length - 1; i >= 0; i--) {
                        const sp = skyLife.bioSparkles[i]
                        sp.age += realDt
                        sp.x += sp.vx * realDt
                        sp.y += sp.vy * realDt
                        if (sp.age >= sp.life) skyLife.bioSparkles.splice(i, 1)
                    }

                    // Autonomous Breaching Whale Lifecycle
                    if (skyLife.whalePhase === "submerged") {
                        skyLife.whaleNextIn -= realDt
                        if (skyLife.whaleNextIn <= 0) {
                            skyLife.whalePhase = "spout"
                            skyLife.whaleAge = 0
                            skyLife.whaleDur = 2.15
                            skyLife.whaleNormX = 0.18 + Math.random() * 0.64
                            skyLife.whaleNormY = 0.24 + Math.random() * 0.42
                            skyLife.whaleDir = skyLife.whaleNormX > 0.5 ? -1 : 1
                        }
                    } else {
                        skyLife.whaleAge += realDt
                        if (skyLife.whaleAge >= skyLife.whaleDur) {
                            const carryAge = Math.min(0.12, skyLife.whaleAge - skyLife.whaleDur)
                            if (skyLife.whalePhase === "spout") {
                                skyLife.whalePhase = "breach"
                                skyLife.whaleAge = carryAge
                                skyLife.whaleDur = 2.5
                            } else if (skyLife.whalePhase === "breach") {
                                skyLife.whalePhase = "splash"
                                skyLife.whaleAge = carryAge
                                skyLife.whaleDur = 1.35
                                const wScale =
                                    scene.artW < 150
                                        ? Math.max(0.95, Math.min(1.25, scene.artW / 95))
                                        : Math.min(1.75, Math.max(1.15, Math.min(scene.artW / 205, scene.artH / 138)))
                                const plungeX = Math.round(
                                    scene.artW * (0.15 + 0.70 * skyLife.whaleNormX) + 22 * wScale * skyLife.whaleDir
                                )
                                // Add glowing landing ripple where the whale plunged back in
                                if (skyLife.bioRipples.length < 8) {
                                    skyLife.bioRipples.push({
                                        x: Math.max(4, Math.min(scene.artW - 4, plungeX)),
                                        y: Math.min(
                                            scene.artH - 5,
                                            Math.max(
                                                scene.waterTop + 5,
                                                Math.round(scene.waterTop + scene.rows * (0.28 + 0.36 * skyLife.whaleNormY))
                                            )
                                        ),
                                        age: 0,
                                        life: 1.6,
                                        maxR: Math.max(14, Math.round(scene.artW * 0.14)),
                                    })
                                }
                            } else {
                                skyLife.whalePhase = "submerged"
                                skyLife.whaleAge = 0
                                skyLife.whaleNextIn = 9.5 + Math.random() * 6.5
                            }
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
            const texPx = cell * dpr
            const shakeAmp = !scene.isDay && scene.isBlood ? skyLife.screenShakeAmp : 0
            const hasShake = shakeAmp > 0.03
            const padPx = hasShake ? Math.ceil(shakeAmp) * texPx : 0
            const jitterX = hasShake ? Math.round((Math.sin(t * 68) * 0.65 + Math.cos(t * 107) * 0.35) * shakeAmp) * texPx : 0
            const jitterY = hasShake ? Math.round((Math.cos(t * 79) * 0.65 + Math.sin(t * 123) * 0.35) * shakeAmp) * texPx : 0
            const drawX = jitterX - padPx
            const drawY = jitterY - padPx
            const drawW = artW * texPx + padPx * 2
            const drawH = artH * texPx + padPx * 2

            ctx.drawImage(art, 0, 0, artW, artH, drawX, drawY, drawW, drawH)

            // Dynamic chromatic aberration + crimson grain shader during Night -> Blood Moon transition
            const isTransFx = !scene.isDay && scene.isBlood && !skyLife.bloodTransDone
            const transU = isTransFx
                ? Math.max(0, Math.min(1, skyLife.bloodTransAge / Math.max(0.5, skyLife.bloodTransDur)))
                : 0
            const transFxEnv = isTransFx
                ? Math.sin(transU * Math.PI) * (0.85 + 0.15 * Math.sin(t * 28))
                : 0

            if (transFxEnv > 0.02 && abRedCtx && abCyanCtx) {
                if (abRedCanvas.width !== artW || abRedCanvas.height !== artH) {
                    abRedCanvas.width = artW
                    abRedCanvas.height = artH
                    abCyanCanvas.width = artW
                    abCyanCanvas.height = artH
                }

                abRedCtx.globalCompositeOperation = "copy"
                abRedCtx.drawImage(art, 0, 0)
                abRedCtx.globalCompositeOperation = "multiply"
                abRedCtx.fillStyle = "#FF2038"
                abRedCtx.fillRect(0, 0, artW, artH)

                abCyanCtx.globalCompositeOperation = "copy"
                abCyanCtx.drawImage(art, 0, 0)
                abCyanCtx.globalCompositeOperation = "multiply"
                abCyanCtx.fillStyle = "#18C8FF"
                abCyanCtx.fillRect(0, 0, artW, artH)

                const splitTex = transFxEnv > 0.56 ? 2 : 1
                const shiftPx = splitTex * texPx
                const vertShiftPx = Math.round(Math.sin(t * 42) * transFxEnv * 0.65) * texPx

                ctx.save()
                ctx.imageSmoothingEnabled = false
                ctx.globalCompositeOperation = "screen"
                ctx.globalAlpha = Math.min(0.32, 0.28 * transFxEnv)
                ctx.drawImage(abRedCanvas, 0, 0, artW, artH, drawX - shiftPx, drawY + vertShiftPx, drawW, drawH)
                ctx.globalAlpha = Math.min(0.28, 0.24 * transFxEnv)
                ctx.drawImage(abCyanCanvas, 0, 0, artW, artH, drawX + shiftPx, drawY - vertShiftPx, drawW, drawH)
                ctx.restore()
            }

            const baseGrainAlpha = adv.grain > 0 ? Math.min(1, (adv.grain / 100) * 0.3) : 0
            const transGrainAlpha = transFxEnv > 0.02 ? transFxEnv * 0.20 : 0
            const totalGrainAlpha = Math.min(0.36, baseGrainAlpha + transGrainAlpha)
            if (totalGrainAlpha > 0.01 && grainPattern) {
                ctx.save()
                ctx.globalAlpha = totalGrainAlpha
                ctx.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160))
                ctx.fillStyle = grainPattern
                ctx.fillRect(-160, -160, cw + 160, ch + 160)
                ctx.restore()
            }
            if (transFxEnv > 0.02 && crimsonGrainPattern) {
                ctx.save()
                ctx.globalCompositeOperation = "screen"
                ctx.globalAlpha = transFxEnv * 0.14
                ctx.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160))
                ctx.fillStyle = crimsonGrainPattern
                ctx.fillRect(-160, -160, cw + 160, ch + 160)
                ctx.restore()
            }
            const vigAlpha = Math.min(0.85, (adv.vignette > 0 ? (adv.vignette / 100) * 0.85 : 0) + transFxEnv * 0.26)
            if (vigAlpha > 0.01) {
                const r = Math.sqrt(cw * cw + ch * ch) / 2
                const g = ctx.createRadialGradient(cw / 2, ch / 2, r * 0.35, cw / 2, ch / 2, r)
                g.addColorStop(0, "rgba(0,0,0,0)")
                g.addColorStop(1, transFxEnv > 0.05 && adv.vignette <= 0 ? `rgba(72,4,14,${vigAlpha})` : `rgba(0,0,0,${vigAlpha})`)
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

