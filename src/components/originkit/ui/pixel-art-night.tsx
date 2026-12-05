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

type WhalePhase = "submerged" | "spout" | "breach" | "splash"

type WhaleMove = "breach_leap" | "abyssal_prowl" | "lance_rise" | "tail_slap"

type ShipPresence = "entering" | "present" | "exiting" | "absent"

type ShipAnimMode = "cruise" | "lantern_surge" | "spectral_phase" | "broadside" | "anchor_drift"

type NightEncounterKind = "broadside_clash" | "surge_ambush" | "leviathan_escort" | "spectral_salute"

const NIGHT_ENCOUNTER_KINDS: ReadonlyArray<NightEncounterKind> = [
    "broadside_clash",
    "surge_ambush",
    "leviathan_escort",
    "spectral_salute",
]

type ShipCannonShot = {
    x: number
    y: number
    vx: number
    vy: number
    age: number
    life: number
    isSpectral: boolean
    shattered: boolean
    explodeAge: number
}

type ShipWisp = {
    x: number
    y: number
    vx: number
    vy: number
    age: number
    life: number
    tint: number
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

type KrakenMode = "idle" | "peek" | "roar" | "tentacles" | "lurk" | "rise" | "slam"

type EncounterKind =
    | "tentacle_snare"
    | "abyssal_duel"
    | "kraken_ambush"
    | "tense_standoff"
    | "abyssal_cataclysm"
    | "gate_barrage"
    | "abyssal_scythe"

const ENCOUNTER_KINDS: ReadonlyArray<EncounterKind> = [
    "tentacle_snare",
    "abyssal_duel",
    "kraken_ambush",
    "tense_standoff",
    "abyssal_cataclysm",
    "gate_barrage",
    "abyssal_scythe",
]

type KrakenPose = {
    headVis: number
    headOffX: number
    roar: number
    lOuterH: number
    lOuterDx: number
    lMidH: number
    lMidDx: number
    lMidThick: number
    cArmH: number
    rMidH: number
    rMidDx: number
    rMidThick: number
    rOuterH: number
    rOuterDx: number
    jawArmH: number
    lurkShadow: number
}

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

type WarpBlinkVfx = {
    fromX: number
    fromY: number
    toX: number
    toY: number
    yaw: number
    cloakTrail: number
    cloakLift: number
    dir: 1 | -1
    age: number
    life: number
    shatterAt: number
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
    krakenDir: 1 | -1
    krakenClickBoost: number
    krakenPose: KrakenPose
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
    flyerMoveDir: 1 | -1
    flyerStep: number
    cloakTrail: number
    cloakTrailVel: number
    cloakLift: number
    cloakLiftVel: number
    flyerTrail: FlyerTrailSample[]
    flyerTrailAcc: number
    encounterActive: boolean
    encounterKind: EncounterKind
    lastEncounterKind: EncounterKind | null
    encounterAge: number
    encounterDur: number
    encounterCooldown: number
    encounterOriginX: number
    encounterOriginY: number
    encounterDashDir: 1 | -1
    encounterRetreatBubbleDone: boolean
    encounterImpactDone: boolean
    encounterDodgeStage: number
    encounterSmokeAcc: number
    warpBlinks: WarpBlinkVfx[]
    screenShakeAmp: number
    moonPhase: number
    moonPhaseTarget: number
    bloodTransAge: number
    bloodTransDur: number
    bloodTransDone: boolean
    bloodTransBubbleAt55: boolean
    bloodTransAwakened: boolean
    bloodExitActive: boolean
    bloodExitAge: number
    bloodExitDur: number
    bloodExitScene: Scene | null
    ptrY: number
    constellationGlow: number[]
    bioRipples: BioRipple[]
    boatNormX: number
    boatDir: 1 | -1
    shipBobOffset: number
    shipBobVel: number
    shipRoll: number
    shipRollVel: number
    shipAnimMode: ShipAnimMode
    shipAnimAge: number
    shipAnimDur: number
    shipSpeedMul: number
    shipRecoilFlash: number
    shipShots: ShipCannonShot[]
    shipWisps: ShipWisp[]
    nightEncounterActive: boolean
    nightEncounterKind: NightEncounterKind
    lastNightEncounterKind: NightEncounterKind | null
    nightEncounterAge: number
    nightEncounterDur: number
    nightEncounterCooldown: number
    nightEncounterImpactDone: boolean
    nightEncounterShotMask: number
    shipPresence: ShipPresence
    shipPresenceAge: number
    shipPresenceDur: number
    shipAbsentIn: number
    whaleMove: WhaleMove
    lastWhaleMove: WhaleMove | null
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
    const isExitingBlood =
        !isDay &&
        !isBlood &&
        life.bloodExitActive &&
        life.bloodExitScene !== null &&
        life.bloodExitScene.artW === artW &&
        life.bloodExitScene.hzTop === hzTop
    const exitU = isExitingBlood ? Math.max(0, Math.min(1, life.bloodExitAge / Math.max(0.5, life.bloodExitDur))) : 1
    const phaseTick = isBlood || isExitingBlood ? Math.floor((((life.moonPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 96) : 0
    const transTick = isTransitioning ? Math.floor(transU * 180) : isExitingBlood ? 1000 + Math.floor(exitU * 180) : -1

    const shift = ((Math.floor(t * 4.5) % tileW) + tileW) % tileW
    const starTick = isDay ? 0 : Math.floor(t * 4)
    const motionTick = isDay || !isBlood || isExitingBlood || life.meteors.length > 0 ? Math.floor(t * 18) : starTick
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

    // Staged Night -> Blood Moon eclipse metrics
    const cTransFlare = pack("#FFE4E6")
    const cTransRose = pack("#FB7185")
    const waveFront = isTransitioning ? ((transU - 0.14) / 0.72) * 1.24 : 2.0
    const waveFront2 = isTransitioning ? ((transU - 0.28) / 0.64) * 1.18 : 2.0
    const moonMorph = isTransitioning ? Math.max(0, Math.min(1, (transU - 0.04) / 0.36)) : 1.0
    const totalityEnv =
        isTransitioning && transU >= 0.14 && transU < 0.58
            ? Math.sin(((transU - 0.14) / 0.44) * Math.PI)
            : 0
    const globalFade = isTransitioning
        ? transU * transU * (3 - 2 * transU) * 0.72
        : 1.0
    const eclipseRingR =
        isTransitioning && transU >= 0.12 && transU < 0.74
            ? moonR + easeOutCubic(Math.min(1, (transU - 0.12) / 0.62)) * maxTransDist * 0.82
            : -10
    const eclipseRing2R =
        isTransitioning && transU >= 0.24 && transU < 0.86
            ? moonR + easeOutCubic(Math.min(1, (transU - 0.24) / 0.62)) * maxTransDist * 0.72
            : -10

    // Staged Blood Moon -> Night Pixel un-veil metrics
    const cCoolFlare = pack("#E0F2FE")
    const cCoolSilver = pack("#BAE6FD")
    const cCoolCyan = pack("#7DD3FC")
    const coolWave = isExitingBlood ? ((exitU - 0.14) / 0.72) * 1.24 : 2.0
    const coolWave2 = isExitingBlood ? ((exitU - 0.28) / 0.64) * 1.18 : 2.0
    const coolMoonMorph = isExitingBlood ? Math.max(0, Math.min(1, (exitU - 0.04) / 0.44)) : 1.0
    const coolEclipseEnv =
        isExitingBlood && exitU >= 0.08 && exitU < 0.56
            ? Math.sin(((exitU - 0.08) / 0.48) * Math.PI)
            : 0
    const coolGlobalFade = isExitingBlood
        ? exitU * exitU * (3 - 2 * exitU) * 0.78
        : 1.0
    const coolRingR =
        isExitingBlood && exitU >= 0.12 && exitU < 0.76
            ? moonR + easeOutCubic(Math.min(1, (exitU - 0.12) / 0.64)) * maxTransDist * 0.85
            : -10
    const coolRing2R =
        isExitingBlood && exitU >= 0.24 && exitU < 0.88
            ? moonR + easeOutCubic(Math.min(1, (exitU - 0.24) / 0.64)) * maxTransDist * 0.74
            : -10

    const exitBloodScene = isExitingBlood ? life.bloodExitScene : null
    const samplePhasedBloodMoonPx = (x: number, y: number, ct: number, maskVal: number): number => {
        const useExitMoon = isExitingBlood && exitBloodScene !== null
        const mCloud1 = useExitMoon ? exitBloodScene.cCloud1 : cCloud1
        const mCloud2 = useExitMoon ? exitBloodScene.cCloud2 : cCloud2
        const mCloud3 = useExitMoon ? exitBloodScene.cCloud3 : cCloud3
        const mRing = useExitMoon ? exitBloodScene.cRing : cRing
        const mRingIn = useExitMoon ? exitBloodScene.cRingIn : cRingIn
        const mOrbWisp = useExitMoon ? exitBloodScene.cOrbWisp : cOrbWisp
        const mMoonPal = useExitMoon ? exitBloodScene.bloodLunarPal : bloodLunarPal
        const mMoonFlare = useExitMoon ? exitBloodScene.cMoonFlare : cMoonFlare
        const mTerrain = useExitMoon ? exitBloodScene.moonTerrain : moonTerrain
        const mBoxX0 = useExitMoon ? exitBloodScene.moonBoxX0 : moonBoxX0
        const mBoxY0 = useExitMoon ? exitBloodScene.moonBoxY0 : moonBoxY0
        const mBoxW = useExitMoon ? exitBloodScene.moonBoxW : moonBoxW
        const mBoxH = useExitMoon ? exitBloodScene.moonBoxH : moonBoxH
        if ((ct === 1 || ct === 2 || ct === 3)) {
            return ct === 1 ? mCloud1 : ct === 2 ? mCloud2 : mCloud3
        }
        const dx = x + 0.5 - mx
        const dy = y + 0.5 - my
        const rSafe = Math.max(1, moonR)
        const d = Math.hypot(dx, dy)
        const nx = dx / rSafe
        const ny = dy / rSafe
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
        const exitPhaseAng = isExitingBlood ? life.moonPhase : phaseAngle
        const elx = Math.sin(exitPhaseAng)
        const ely = -0.18 * Math.sin(exitPhaseAng * 0.5)
        const elz = Math.cos(exitPhaseAng)
        const ndotl = nx * elx + ny * ely + nz * elz

        if (maskVal === 3) {
            // Dynamic outer limb rim: blazing scarlet/diamond-rose flare on eclipse totality
            if (totalityEnv > 0.15) {
                const rimAng = Math.atan2(dy, dx)
                const flareWave = 0.5 + 0.5 * Math.sin(t * 14 + rimAng * 4)
                return totalityEnv > 0.68 && flareWave > 0.55 ? cTransFlare : totalityEnv > 0.42 ? mRing : mRingIn
            }
            if (coolEclipseEnv > 0.15) {
                const rimAng = Math.atan2(dy, dx)
                const flareWave = 0.5 + 0.5 * Math.sin(t * 12 + rimAng * 4)
                return coolEclipseEnv > 0.56 && flareWave > 0.5 ? cCoolFlare : mRing
            }
            const sunlit = ndotl + 0.32
            if (eclipseCorona > 0.15) {
                const pulse = 0.5 + 0.5 * Math.sin(t * 6 + Math.atan2(dy, dx) * 3)
                return eclipseCorona > 0.55 || pulse > 0.45 ? mRing : mRingIn
            }
            if (sunlit > 0.35) return ((x ^ y) & 1) === 0 || sunlit > 0.62 ? mRing : mRingIn
            if (sunlit > 0.0) return mRingIn
            return mMoonPal[2]
        }

        if (ct === 4 && (x & 1) === 0) {
            return ndotl > 0.1 ? mOrbWisp : mMoonPal[1]
        }

        let terrain = 0
        if (
            mTerrain &&
            x >= mBoxX0 &&
            x < mBoxX0 + mBoxW &&
            y >= mBoxY0 &&
            y < mBoxY0 + mBoxH
        ) {
            terrain = mTerrain[(y - mBoxY0) * mBoxW + (x - mBoxX0)]
        }

        const bayerVal = BAYER[(x & 1) + ((y & 1) << 1)]
        let baseMoonCol: number
        if (ndotl > 0.14) {
            const litBoost = 0.55 + Math.min(1.0, ndotl * 1.15) * 1.25
            const shade = 1.6 + litBoost + terrain
            const idx = Math.max(2, Math.min(5, Math.floor(shade + bayerVal)))
            baseMoonCol =
                ndotl > 0.62 && terrain > 0.52 && d < rSafe * 0.86 && ((x + y) & 3) === 0
                    ? mMoonFlare
                    : mMoonPal[idx]
        } else if (ndotl > -0.22) {
            const term = (ndotl + 0.22) / 0.36
            const shade = term * 3.4 + terrain * 0.65
            const idx = Math.max(0, Math.min(4, Math.floor(shade + bayerVal)))
            baseMoonCol = mMoonPal[idx]
        } else {
            const earthshine = 0.35 + terrain * 0.42
            const idx = Math.max(0, Math.min(2, Math.floor(earthshine + bayerVal * 0.85)))
            baseMoonCol = mMoonPal[idx]
        }

        // Umbral eclipse shadow sweeps across the moon face during Stage 1 before unveiling Blood Moon
        if (isTransitioning && transU < 0.42) {
            const umbProg = Math.min(1, transU / 0.38)
            const umbCenter = (umbProg - 0.52) * 2.15
            const umbDist = Math.hypot(nx - umbCenter * 0.85, ny + umbCenter * 0.45)
            const umbShade = Math.max(0, Math.min(1, (0.98 - umbDist) / 0.22))
            if (umbShade > 0.08) {
                baseMoonCol = mixPacked(baseMoonCol, mMoonPal[0], umbShade * (1 - umbProg * 0.32) * 0.72)
            }
        }
        return baseMoonCol
    }

    const sampleNightPx = (x: number, y: number, p: number, ct: number, m: number): number => {
        if (!nightSkyBase) return skyBase[p]
        if (m === 0) return nightSkyBase[p]
        if (m === 1) return ct === 1 ? nCloud1 : ct === 2 ? nCloud2 : ct === 3 ? nCloud3 : nightSkyBase[p]
        return (ct === 1 || ct === 4) && (x & 1) === 0 ? nOrbWisp : nightSkyBase[p]
    }

    const computeBloodMixAt = (x: number, y: number, m: number): { alpha: number; spark: boolean; wake: boolean } => {
        if (!isTransitioning) return { alpha: 1, spark: false, wake: false }
        const b = BAYER[(x & 1) + ((y & 1) << 1)]
        if (m === 2 || m === 3) {
            // Moon orb blooms crimson from rim & umbral front into totality
            const dx = x + 0.5 - mx
            const dy = y + 0.5 - my
            const radialOut = Math.hypot(dx, dy) / Math.max(1, moonR)
            const threshold = moonMorph * 1.38 - 0.18
            const dVal = threshold - (1.0 - radialOut * 0.88)
            const band = Math.max(0, Math.min(1, (dVal + 0.16) / 0.32))
            const smoothBand = band * band * (3 - 2 * band)
            const dithered = Math.max(0, Math.min(1, smoothBand * 0.86 + (0.5 - b) * 0.18))
            const spark = Math.abs(dVal) < 0.032 && hash(x, y, starTick + 31) < 0.52
            return { alpha: Math.max(globalFade * 0.55, dithered), spark, wake: false }
        }
        const nd = Math.hypot(x - mx, (y - my) * 1.12) / maxTransDist
        const diff = waveFront - nd
        const diff2 = waveFront2 - nd
        const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
        const smoothBand = band * band * (3 - 2 * band)
        const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - b) * 0.20))
        const alpha = Math.max(globalFade * 0.44, dithered)
        const spark = Math.abs(diff) < 0.018 && hash(x, y, motionTick + 17) < 0.48
        const wake = Math.abs(diff2) < 0.014 && hash(x, y, motionTick + 53) < 0.36
        return { alpha, spark, wake }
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

                const { alpha, spark, wake } = computeBloodMixAt(x, y, m)
                const nightCol = sampleNightPx(x, y, p, ct, m)
                let col = alpha >= 0.99 ? bloodCol : alpha <= 0.01 ? nightCol : mixPacked(nightCol, bloodCol, alpha)

                if (spark && m !== 0) {
                    col = mixPacked(col, ((x ^ y) & 1) === 0 ? cTransFlare : cRing, 0.82)
                } else if (wake && m !== 0) {
                    col = mixPacked(col, cRingIn, 0.56)
                } else if (eclipseRingR > 0 && m !== 0) {
                    const distFromMoon = Math.hypot(x + 0.5 - mx, y + 0.5 - my)
                    const ringDist = Math.abs(distFromMoon - eclipseRingR)
                    const ring2Dist = eclipseRing2R > 0 ? Math.abs(distFromMoon - eclipseRing2R) : 99
                    if (ringDist <= 1.35) {
                        const ringStrength = ct === 0 ? 0.42 : 0.85
                        const ringCol = ringDist < 0.55 ? cTransFlare : cRing
                        col = mixPacked(col, ringCol, ringStrength * (1 - ringDist / 1.5))
                    } else if (ring2Dist <= 1.05 && ct !== 0) {
                        col = mixPacked(col, cRingIn, 0.62 * (1 - ring2Dist / 1.2))
                    }
                }

                // Pixel-crisp scarlet horizon rim pulse when the crimson wave crosses the skyline
                if (m === 0 && y >= hzTop - 2 && alpha > 0.35 && transU < 0.90) {
                    const rimPulse = Math.sin((transU - 0.35) * Math.PI * 1.8)
                    if (rimPulse > 0.05 && ((x + y + motionTick) & 1) === 0) {
                        col = mixPacked(col, cRingIn, Math.min(0.45, rimPulse * 0.42))
                    }
                }
                skyOut[p] = col
            } else {
                const nightCol =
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
                          : (ct === 1 || ct === 4) && (x & 1) === 0
                            ? cOrbWisp
                            : skyBase[p]

                if (!isExitingBlood || !exitBloodScene) {
                    skyOut[p] = nightCol
                    continue
                }

                const bm = exitBloodScene.skyMask[p]
                const bloodCol =
                    bm === 0
                        ? exitBloodScene.skyBase[p]
                        : bm === 1
                          ? ct === 1
                              ? exitBloodScene.cCloud1
                              : ct === 2
                                ? exitBloodScene.cCloud2
                                : ct === 3
                                  ? exitBloodScene.cCloud3
                                  : exitBloodScene.skyBase[p]
                          : samplePhasedBloodMoonPx(x, y, ct, bm)

                const b = BAYER[(x & 1) + ((y & 1) << 1)]
                let nightAlpha = 1
                let coolSpark = false
                let coolWake = false
                if (m === 2 || bm === 2 || bm === 3) {
                    const dx = x + 0.5 - mx
                    const dy = y + 0.5 - my
                    const radialOut = Math.hypot(dx, dy) / Math.max(1, moonR)
                    const threshold = coolMoonMorph * 1.38 - 0.16
                    const dVal = threshold - radialOut * 0.88
                    const band = Math.max(0, Math.min(1, (dVal + 0.18) / 0.34))
                    const smoothBand = band * band * (3 - 2 * band)
                    const dithered = Math.max(0, Math.min(1, smoothBand * 0.86 + (0.5 - b) * 0.18))
                    nightAlpha = Math.max(coolGlobalFade * 0.55, dithered)
                    coolSpark = Math.abs(dVal) < 0.036 && hash(x, y, starTick + 43) < 0.55
                } else {
                    const nd = Math.hypot(x - mx, (y - my) * 1.12) / maxTransDist
                    const diff = coolWave - nd
                    const diff2 = coolWave2 - nd
                    const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
                    const smoothBand = band * band * (3 - 2 * band)
                    const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - b) * 0.20))
                    nightAlpha = Math.max(coolGlobalFade * 0.44, dithered)
                    coolSpark = Math.abs(diff) < 0.018 && hash(x, y, motionTick + 19) < 0.52
                    coolWake = Math.abs(diff2) < 0.014 && hash(x, y, motionTick + 61) < 0.38
                }

                let col = nightAlpha >= 0.99 ? nightCol : nightAlpha <= 0.01 ? bloodCol : mixPacked(bloodCol, nightCol, nightAlpha)
                if (coolSpark && m !== 0) {
                    col = mixPacked(col, ((x ^ y) & 1) === 0 ? cCoolFlare : cCoolCyan, 0.84)
                } else if (coolWake && m !== 0) {
                    col = mixPacked(col, cRingIn, 0.58)
                } else if (coolRingR > 0 && m !== 0) {
                    const distFromMoon = Math.hypot(x + 0.5 - mx, y + 0.5 - my)
                    const ringDist = Math.abs(distFromMoon - coolRingR)
                    const ring2Dist = coolRing2R > 0 ? Math.abs(distFromMoon - coolRing2R) : 99
                    if (ringDist <= 1.35) {
                        const ringStrength = ct === 0 ? 0.46 : 0.88
                        const ringCol = ringDist < 0.55 ? cCoolFlare : cCoolCyan
                        col = mixPacked(col, ringCol, ringStrength * (1 - ringDist / 1.5))
                    } else if (ring2Dist <= 1.05 && ct !== 0) {
                        col = mixPacked(col, cRingIn, 0.62 * (1 - ring2Dist / 1.2))
                    }
                }
                if (m === 0 && y >= hzTop - 2 && nightAlpha > 0.35 && exitU < 0.90) {
                    const rimPulse = Math.sin((exitU - 0.35) * Math.PI * 1.8)
                    if (rimPulse > 0.05 && ((x + y + motionTick) & 1) === 0) {
                        col = mixPacked(col, cCoolCyan, Math.min(0.42, rimPulse * 0.40))
                    }
                }
                skyOut[p] = col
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

    // Eclipse totality cross-flare starburst + glowing crimson embers during Night -> Blood Moon transition
    if (isTransitioning) {
        if (totalityEnv > 0.04) {
            const flareLen = Math.round((moonR * 1.4 + 14) * totalityEnv)
            const flareVert = Math.round((moonR * 0.95 + 9) * totalityEnv)
            for (let step = Math.max(1, Math.round(moonR * 0.88)); step <= flareLen; step++) {
                const fNorm = 1 - (step - moonR * 0.88) / Math.max(1, flareLen - moonR * 0.88)
                const flareCol = fNorm > 0.62 ? cTransFlare : fNorm > 0.3 ? cRing : cRingIn
                const a = fNorm * totalityEnv * 0.82
                for (const sgn of [-1, 1] as const) {
                    const hx = Math.round(mx + sgn * step)
                    const hy = Math.round(my)
                    if (hx >= 0 && hx < artW && hy >= 0 && hy < hzTop && skyMask[hy * artW + hx] === 1) {
                        skyOut[hy * artW + hx] = mixPacked(skyOut[hy * artW + hx], flareCol, a)
                        if (step < flareLen * 0.5 && hy > 0 && hy + 1 < hzTop) {
                            skyOut[(hy - 1) * artW + hx] = mixPacked(skyOut[(hy - 1) * artW + hx], cRingIn, a * 0.45)
                            skyOut[(hy + 1) * artW + hx] = mixPacked(skyOut[(hy + 1) * artW + hx], cRingIn, a * 0.45)
                        }
                    }
                }
            }
            for (let step = Math.max(1, Math.round(moonR * 0.88)); step <= flareVert; step++) {
                const fNorm = 1 - (step - moonR * 0.88) / Math.max(1, flareVert - moonR * 0.88)
                const flareCol = fNorm > 0.55 ? cTransFlare : cRing
                const a = fNorm * totalityEnv * 0.72
                for (const sgn of [-1, 1] as const) {
                    const vx = Math.round(mx)
                    const vy = Math.round(my + sgn * step)
                    if (vx >= 0 && vx < artW && vy >= 0 && vy < hzTop && skyMask[vy * artW + vx] === 1) {
                        skyOut[vy * artW + vx] = mixPacked(skyOut[vy * artW + vx], flareCol, a)
                    }
                }
            }
        }

        // Ascending crisp pixel crimson embers rising from the horizon during the eclipse awakening
        if (transU >= 0.24 && transU < 0.96) {
            const emberEnv =
                transU < 0.38
                    ? (transU - 0.24) / 0.14
                    : transU > 0.78
                      ? 1 - (transU - 0.78) / 0.18
                      : 1
            const emberCount = Math.max(12, Math.round(artW * 0.14))
            for (let e = 0; e < emberCount; e++) {
                const phase = (transU * 1.45 + hash(e, 71, 13)) % 1
                const exBase = (0.04 + hash(e, 83, 19) * 0.92) * artW
                const ex = Math.round(exBase + Math.sin(t * 3.2 + e * 1.7) * 3.2)
                const ey = Math.round(hzTop - 2 - phase * hzTop * 0.88)
                if (ex < 1 || ex >= artW - 1 || ey < 1 || ey >= hzTop - 1) continue
                const p = ey * artW + ex
                if (skyMask[p] !== 1) continue
                const fade = Math.sin(phase * Math.PI) * emberEnv
                if (fade <= 0.12) continue
                const eCol = e % 4 === 0 ? cTransFlare : e % 2 === 0 ? cTransRose : cRing
                skyOut[p] = mixPacked(skyOut[p], eCol, fade * 0.88)
            }
        }
    }

    // Cleansing cool lunar starburst + dissipating embers during Blood Moon -> Night Pixel transition
    if (isExitingBlood) {
        if (coolEclipseEnv > 0.04) {
            const flareLen = Math.round((moonR * 1.35 + 12) * coolEclipseEnv)
            const flareVert = Math.round((moonR * 0.9 + 8) * coolEclipseEnv)
            for (let step = Math.max(1, Math.round(moonR * 0.88)); step <= flareLen; step++) {
                const fNorm = 1 - (step - moonR * 0.88) / Math.max(1, flareLen - moonR * 0.88)
                const flareCol = fNorm > 0.62 ? cCoolFlare : fNorm > 0.3 ? cCoolCyan : cRingIn
                const a = fNorm * coolEclipseEnv * 0.78
                for (const sgn of [-1, 1] as const) {
                    const hx = Math.round(mx + sgn * step)
                    const hy = Math.round(my)
                    if (hx >= 0 && hx < artW && hy >= 0 && hy < hzTop && skyMask[hy * artW + hx] === 1) {
                        skyOut[hy * artW + hx] = mixPacked(skyOut[hy * artW + hx], flareCol, a)
                    }
                }
            }
            for (let step = Math.max(1, Math.round(moonR * 0.88)); step <= flareVert; step++) {
                const fNorm = 1 - (step - moonR * 0.88) / Math.max(1, flareVert - moonR * 0.88)
                const flareCol = fNorm > 0.55 ? cCoolFlare : cCoolCyan
                const a = fNorm * coolEclipseEnv * 0.68
                for (const sgn of [-1, 1] as const) {
                    const vx = Math.round(mx)
                    const vy = Math.round(my + sgn * step)
                    if (vx >= 0 && vx < artW && vy >= 0 && vy < hzTop && skyMask[vy * artW + vx] === 1) {
                        skyOut[vy * artW + vx] = mixPacked(skyOut[vy * artW + vx], flareCol, a)
                    }
                }
            }
        }

        if (exitU >= 0.06 && exitU < 0.78) {
            const moteEnv = exitU < 0.20 ? (exitU - 0.06) / 0.14 : 1 - (exitU - 0.20) / 0.58
            const moteCount = Math.max(10, Math.round(artW * 0.12))
            for (let e = 0; e < moteCount; e++) {
                const phase = (exitU * 1.35 + hash(e, 67, 29)) % 1
                const exBase = (0.05 + hash(e, 91, 23) * 0.90) * artW
                const ex = Math.round(exBase + Math.sin(t * 2.8 + e * 1.9) * 2.8)
                const ey = Math.round(hzTop - 3 - phase * hzTop * 0.84)
                if (ex < 1 || ex >= artW - 1 || ey < 1 || ey >= hzTop - 1) continue
                const p = ey * artW + ex
                if (skyMask[p] !== 1) continue
                const fade = Math.sin(phase * Math.PI) * moteEnv
                if (fade <= 0.12) continue
                const mCol = exitU < 0.36 ? (e % 3 === 0 ? cTransFlare : cTransRose) : (e % 2 === 0 ? cCoolSilver : cCoolCyan)
                skyOut[p] = mixPacked(skyOut[p], mCol, fade * 0.82)
            }
        }
    }

    // Standard Night Pixel: Twinkling Interactive Constellations (dissolve smoothly as crimson sweeps or fade in smoothly on return)
    if (!isDay && (!isBlood || (isTransitioning && transU < 0.62)) && (!isExitingBlood || exitU >= 0.32)) {
        const constFade = isTransitioning
            ? Math.max(0, 1 - transU / 0.62)
            : isExitingBlood
              ? Math.max(0, Math.min(1, (exitU - 0.32) / 0.50))
              : 1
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
            const lineAlpha = (0.22 + pulse * 0.14 + glow * 0.52) * constFade
            for (let s = 2; s <= steps - 2; s += stride) {
                const lx = Math.round(lk.x1 + (dx * s) / steps)
                const ly = Math.round(lk.y1 + (dy * s) / steps)
                if (lx < 0 || ly < 0 || lx >= artW || ly >= hzTop) continue
                const p = ly * artW + lx
                if (skyMask[p] !== 1) continue
                const sx = lx >= shift ? lx - shift : lx - shift + tileW
                if (cloudTile[ly * tileW + sx] !== 0) continue
                const lineCol = isTransitioning && transU > 0.25 ? cTransRose : glow > 0.55 ? constGlow : constDim
                skyOut[p] = mixPacked(skyOut[p], lineCol, lineAlpha)
            }
        }
        for (let i = 0; i < constellationNodes.length; i++) {
            const nd = constellationNodes[i]
            const glow = Math.max(0, Math.min(1, life.constellationGlow[nd.group] ?? 0))
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + i * 1.1 + nd.group)
            const starCol =
                isTransitioning && transU > 0.25
                    ? mixPacked(constBright, cTransFlare, Math.min(1, (transU - 0.25) / 0.35))
                    : glow > 0.4 || pulse > 0.72
                      ? constBright
                      : constGlow
            if ((!isTransitioning && !isExitingBlood) || constFade > 0.25 || ((i + motionTick) & 1) === 0) {
                plotClear(nd.x, nd.y, starCol)
                if (glow > 0.28 || pulse > 0.8) {
                    plotClear(nd.x - 1, nd.y, isTransitioning ? cRing : constGlow)
                    plotClear(nd.x + 1, nd.y, isTransitioning ? cRing : constGlow)
                    plotClear(nd.x, nd.y - 1, isTransitioning ? cRing : constGlow)
                    plotClear(nd.x, nd.y + 1, isTransitioning ? cRing : constGlow)
                }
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

                const starMix = isExitingBlood
                    ? 1 -
                      Math.max(
                          coolGlobalFade * 0.42,
                          Math.max(0, Math.min(1, (coolWave - Math.hypot(s.x - mx, (s.y - my) * 1.12) / maxTransDist + 0.14) / 0.28))
                      )
                    : !isBlood
                      ? 0
                      : !isTransitioning
                        ? 1
                        : Math.max(
                              globalFade * 0.42,
                              Math.max(0, Math.min(1, (waveFront - Math.hypot(s.x - mx, (s.y - my) * 1.12) / maxTransDist + 0.14) / 0.28))
                          )
                const bMid = exitBloodScene ? exitBloodScene.cMid : cMid
                const bLight = exitBloodScene ? exitBloodScene.cLight : cLight
                const bRingIn = exitBloodScene ? exitBloodScene.cRingIn : cRingIn
                const bRing = exitBloodScene ? exitBloodScene.cRing : cRing
                const sMid = starMix >= 0.99 ? bMid : starMix <= 0.01 ? (isExitingBlood ? cMid : nMid) : mixPacked(isExitingBlood ? cMid : nMid, bMid, starMix)
                const sLight = starMix >= 0.99 ? bLight : starMix <= 0.01 ? (isExitingBlood ? cLight : nLight) : mixPacked(isExitingBlood ? cLight : nLight, bLight, starMix)
                const sRingIn = starMix >= 0.99 ? bRingIn : starMix <= 0.01 ? (isExitingBlood ? cRingIn : nRingIn) : mixPacked(isExitingBlood ? cRingIn : nRingIn, bRingIn, starMix)
                const sRing = starMix >= 0.99 ? bRing : starMix <= 0.01 ? (isExitingBlood ? cRing : nRing) : mixPacked(isExitingBlood ? cRing : nRing, bRing, starMix)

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
    whalePlateDeep: pack("#06091B"),
    whaleDark: pack("#0B102B"),
    whaleMid: pack("#172554"),
    whalePlateMid: pack("#1E295E"),
    whaleFinWeb: pack("#1E3A8A"),
    whaleArmorEdge: pack("#3730A3"),
    whalePlateHighlight: pack("#4F46E5"),
    whaleGlow: pack("#6366F1"),
    whaleRuneCyan: pack("#06B6D4"),
    whaleLight: pack("#38BDF8"),
    whaleRim: pack("#7DD3FC"),
    whaleAmethyst: pack("#7C3AED"),
    whaleCrystalAlt: pack("#A78BFA"),
    whaleCrystalCore: pack("#DDD6FE"),
    whaleBelly: pack("#93C5FD"),
    whaleBellyGlow: pack("#BFDBFE"),
    whaleBellyDark: pack("#1E1B4B"),
    whaleSpirit: pack("#BAE6FD"),
    whaleEye: pack("#F8FAFC"),
    shipOutline: pack("#050711"),
    shipWoodDeep: pack("#101424"),
    shipWoodDark: pack("#1B2236"),
    shipWoodMid: pack("#2D3754"),
    shipWoodRim: pack("#4A5980"),
    shipGoldDark: pack("#78350F"),
    shipGoldMid: pack("#C27803"),
    shipGoldBright: pack("#FBBF24"),
    shipSailVoid: pack("#1E293B"),
    shipSailDark: pack("#334155"),
    shipSailMid: pack("#64748B"),
    shipSailLight: pack("#94A3B8"),
    shipSailEdge: pack("#CBD5E1"),
    ghostDeep: pack("#0F766E"),
    ghostMid: pack("#14B8A6"),
    ghostBright: pack("#5EEAD4"),
    ghostCore: pack("#CCFBF1"),
    ghostVeil: pack("#042F2E"),
    ghostMist: pack("#115E59"),
    ghostClothDark: pack("#183642"),
    ghostClothMid: pack("#2C5D68"),
    ghostClothLight: pack("#63A8AE"),
    ghostGlowIce: pack("#99F6E4"),
    ghostHullShadow: pack("#0A2229"),
    ghostHullMid: pack("#18454D"),
    ghostHullRim: pack("#378287"),
    bonePale: pack("#E2E8F0"),
    boneShade: pack("#94A3B8"),
    boneGhost: pack("#A7F3D0"),
}

function getShipMetrics(
    artW: number,
    artH: number,
    waterTop: number,
    normX: number
) {
    const rows = Math.max(1, artH - waterTop)
    const shipScale =
        artW < 150
            ? Math.max(0.86, Math.min(1.18, artW / 108))
            : Math.min(1.68, Math.max(1.06, Math.min(artW / 162, artH / 106)))
    const shipX = Math.round(artW * normX)
    const shipY = Math.min(artH - 6, waterTop + Math.max(9, Math.round(rows * 0.48)))
    return { shipScale, shipX, shipY }
}

function startNightShipEncounter(
    life: SkyLifeState,
    scene: Scene,
    forcedKind?: NightEncounterKind
) {
    if (scene.isDay || scene.isBlood) return
    const candidates = NIGHT_ENCOUNTER_KINDS.filter((k) => k !== life.lastNightEncounterKind)
    const kind = forcedKind ?? candidates[Math.floor(Math.random() * candidates.length)]
    life.nightEncounterActive = true
    life.nightEncounterKind = kind
    life.lastNightEncounterKind = kind
    life.nightEncounterAge = 0
    life.nightEncounterImpactDone = false
    life.nightEncounterShotMask = 0
    life.shipShots = []
    life.shipRecoilFlash = 0
    life.screenShakeAmp = 0
    life.whaleMove = "breach_leap"

    // Keep the ship slightly inset so there's room for dramatic maneuvers beside it
    life.boatNormX = Math.max(0.24, Math.min(0.76, life.boatNormX))

    if (kind === "broadside_clash") {
        life.nightEncounterDur = 8.4
        // Ship turns to face the opposite side across the sea from the surfacing Leviathan
        life.boatDir = life.boatNormX <= 0.5 ? 1 : -1
        life.whaleDir = life.boatDir === 1 ? -1 : 1
        life.whaleNormX = life.boatDir === 1 ? Math.min(0.82, life.boatNormX + 0.34) : Math.max(0.18, life.boatNormX - 0.34)
        life.whaleNormY = 0.46
        life.whalePhase = "spout"
        life.whaleAge = 0
        life.whaleDur = 2.6
        life.shipAnimMode = "broadside"
        life.shipAnimAge = 0
        life.shipAnimDur = 8.4
    } else if (kind === "surge_ambush") {
        life.nightEncounterDur = 7.8
        life.whaleDir = life.boatDir
        // Coil right under/ahead of the Phantom Ship's keel and erupt alongside it
        life.whaleNormX = Math.max(0.22, Math.min(0.78, life.boatNormX + life.boatDir * 0.08))
        life.whaleNormY = 0.48
        life.whalePhase = "spout"
        life.whaleAge = 0
        life.whaleDur = 2.5
        life.shipAnimMode = "lantern_surge"
        life.shipAnimAge = 0
        life.shipAnimDur = 7.8
    } else if (kind === "leviathan_escort") {
        life.nightEncounterDur = 8.6
        // Point ship toward the side with plenty of sea to sail cleanly across
        life.boatDir = life.boatNormX > 0.55 ? -1 : 1
        life.whaleDir = life.boatDir
        life.whaleNormX = Math.max(0.20, Math.min(0.80, life.boatNormX + life.boatDir * 0.14))
        life.whaleNormY = 0.40
        life.whalePhase = "spout"
        life.whaleAge = 0
        life.whaleDur = 2.0
        life.shipAnimMode = "lantern_surge"
        life.shipAnimAge = 0
        life.shipAnimDur = 8.6
    } else {
        // spectral_salute: mystical communion face-off
        life.nightEncounterDur = 8.0
        life.boatDir = life.boatNormX <= 0.5 ? 1 : -1
        life.whaleDir = life.boatDir === 1 ? -1 : 1
        life.whaleNormX = life.boatDir === 1 ? Math.min(0.78, life.boatNormX + 0.24) : Math.max(0.22, life.boatNormX - 0.24)
        life.whaleNormY = 0.44
        life.whalePhase = "spout"
        life.whaleAge = 0
        life.whaleDur = 2.6
        life.shipAnimMode = "spectral_phase"
        life.shipAnimAge = 0
        life.shipAnimDur = 8.0
    }
}

function getLeviathanMetrics(
    artW: number,
    artH: number,
    waterTop: number,
    normX: number,
    normY: number,
    dir: 1 | -1
) {
    const rows = Math.max(1, artH - waterTop)
    const whaleScale =
        artW < 150
            ? Math.max(1.42, Math.min(2.05, artW / 60))
            : Math.min(2.95, Math.max(1.95, Math.min(artW / 110, artH / 76)))
    const wxBase = Math.round(artW * (0.24 + 0.52 * normX))
    const wyBase = Math.min(
        artH - 5,
        Math.max(waterTop + 5, Math.round(waterTop + rows * (0.34 + 0.34 * normY)))
    )
    const travelSpan = Math.min(artW * 0.52, 54 * whaleScale) * dir
    const launchDepth = 13.5 * whaleScale
    const arcHeight = Math.max(26, Math.min(Math.max(28, wyBase - 20), 34 * whaleScale))
    const launchX = Math.round(wxBase - 0.46 * travelSpan)
    const plungeX = Math.round(wxBase + 0.44 * travelSpan)
    return { whaleScale, wxBase, wyBase, travelSpan, launchDepth, arcHeight, launchX, plungeX }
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

    // 1. Expanding concentric water ripple rings across the water surface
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

    // 4. Armored Crystal Narwhal Leviathan Choreography (depth-sorted cleanly with the Phantom Pirate Ship)
    const drawLeviathanLayer = () => {
    if (life.whalePhase !== "submerged") {
        const wu = Math.max(0, Math.min(1, life.whaleAge / Math.max(0.2, life.whaleDur)))
        const dir = life.whaleDir
        const { whaleScale, wxBase, wyBase, travelSpan, launchDepth, arcHeight, launchX, plungeX } =
            getLeviathanMetrics(artW, artH, waterTop, life.whaleNormX, life.whaleNormY, dir)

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

        // Unified Mythical Astral-Armored Leviathan renderer shared cleanly across prowl & breach phases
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
            const bodyLen = Math.round(48 * whaleScale)
            const samples = 72

            type SpineNode = {
                cx: number
                cy: number
                rad: number
                f: number
            }
            const spineNodes: SpineNode[] = []
            for (let i = 0; i <= samples; i++) {
                const f = i / samples
                const localX = dir * (0.37 - f) * bodyLen
                const swimWave = Math.sin(f * 6.5 - t * 8.6) * (0.32 + f * 2.75) * whaleScale
                const localY = Math.sin(f * Math.PI) * -2.8 * whaleScale + swimWave
                const rx = centerX + localX * cosP - localY * sinP
                const ry = centerY + localX * sinP + localY * cosP

                let rad = 1.2
                if (f < 0.14) rad = 1.65 + Math.pow(f / 0.14, 0.72) * 4.25
                else if (f < 0.40) rad = 5.9 + Math.sin(((f - 0.14) / 0.26) * Math.PI) * 0.85
                else if (f < 0.88) rad = 5.9 - ((f - 0.40) / 0.48) * 4.30
                else rad = 1.60 - ((f - 0.88) / 0.12) * 0.45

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
                            if (py <= wyBase || py > wyBase + Math.round(8.5 * whaleScale) || py >= artH) continue
                            const depthFade = Math.max(0, 1 - (py - wyBase) / (9 * whaleScale))
                            const isRibGlow =
                                nd.f > 0.28 &&
                                nd.f < 0.60 &&
                                Math.abs(nd.f * 20 - Math.round(nd.f * 20)) < 0.24 &&
                                oy >= -1
                            blendPx(
                                nd.cx + ox,
                                py,
                                isRibGlow ? P.whaleSpirit : P.whaleOutline,
                                depthFade * underwaterGhostAlpha * (isRibGlow ? 0.56 : 0.68)
                            )
                        }
                    }
                }
            }

            // 1. Long Razor-Tapered Double-Helix Spiral Crystal Lance jutting from ornate armored brow collar
            const snoutNode = spineNodes[0]
            const hornLen = Math.round(23 * whaleScale)
            const drawSpiralLance = (isOutline: boolean) => {
                if (snoutNode.cy > wyBase + 2) return
                for (let h = 0; h <= hornLen; h++) {
                    const hf = h / Math.max(1, hornLen)
                    const forwardX = dir * (h * 1.0 + 0.5)
                    const upOffset = (-0.52 + hf * 0.16) * whaleScale
                    const hx = Math.round(snoutNode.cx + forwardX * cosP - upOffset * sinP)
                    const hy = Math.round(snoutNode.cy + forwardX * sinP + upOffset * cosP)
                    if (hy > wyBase) continue
                    const hRad = isOutline
                        ? hf < 0.18
                            ? Math.max(2, Math.round(1.9 * whaleScale))
                            : hf < 0.74
                              ? 2
                              : 1
                        : hf < 0.18
                          ? Math.max(1, Math.round(1.9 * whaleScale))
                          : hf < 0.58
                            ? 1
                            : 0
                    for (let oy = -hRad; oy <= hRad; oy++) {
                        for (let ox = -hRad; ox <= hRad; ox++) {
                            if (ox * ox + oy * oy > hRad * hRad + 0.35 || hy + oy > wyBase) continue
                            if (isOutline) {
                                plot(hx + ox, hy + oy, P.whaleOutline)
                            } else if (h <= 3) {
                                // Ornate armored horn base collar with glowing cyan rune stud
                                const isCollarRing = h === 2 && (Math.abs(ox) + Math.abs(oy)) <= 1
                                plot(hx + ox, hy + oy, isCollarRing ? P.whaleSpirit : h === 3 ? P.whaleRuneCyan : P.whaleArmorEdge)
                            } else {
                                const perp = ox * normX + oy * normY
                                const twist = Math.sin(h * 1.08 + perp * 1.45 - t * 3.8)
                                const col =
                                    hf > 0.84
                                        ? P.whaleEye
                                        : twist > 0.42
                                          ? P.whaleSpirit
                                          : twist > 0.05
                                            ? P.whaleLight
                                            : twist > -0.35
                                              ? P.whaleCrystalCore
                                              : twist > -0.68
                                                ? P.whaleCrystalAlt
                                                : P.whaleAmethyst
                                plot(hx + ox, hy + oy, col)
                            }
                        }
                    }
                }
                if (!isOutline) {
                    const tipX = Math.round(snoutNode.cx + dir * (hornLen + 1) * cosP)
                    const tipY = Math.round(snoutNode.cy + dir * (hornLen + 1) * sinP)
                    if (tipY <= wyBase && tipY >= 0) {
                        const pulse = 0.74 + 0.25 * Math.sin(t * 7.2)
                        blendPx(tipX, tipY, P.whaleEye, pulse)
                        blendPx(tipX + dir, tipY, P.whaleSpirit, pulse * 0.65)
                        blendPx(tipX, Math.max(0, tipY - 1), P.whaleCrystalAlt, pulse * 0.55)
                    }
                    // Tiny astral crystal dust motes trailing backward off the spiral lance
                    for (let sp = 0; sp < 4; sp++) {
                        const sf = ((t * 1.6 + sp * 0.27) % 1)
                        const distAlong = hornLen * (0.25 + sp * 0.18)
                        const mx = Math.round(snoutNode.cx + dir * distAlong * cosP - dir * sf * 3.2 * whaleScale)
                        const my = Math.round(snoutNode.cy + dir * distAlong * sinP - (0.9 + sf * 2.4) * whaleScale)
                        if (my <= wyBase && my >= 0) {
                            blendPx(mx, my, sp % 2 === 0 ? P.whaleSpirit : P.whaleCrystalAlt, (1 - sf) * 0.78)
                        }
                    }
                }
            }

            // 2. Scythe-Blade Crescent Tail Flukes with Central Astral Spine Vein, Caudal Keel Crest & Scalloped Inner Web
            const tailBase = spineNodes[spineNodes.length - 1]
            const keelNode = spineNodes[Math.round(samples * 0.87)]
            const tailWingSpan = Math.round(12.2 * whaleScale)
            const drawFlukePass = (isOutline: boolean) => {
                // Sharp armored dorsal keel finlet right ahead of the tail flukes
                if (keelNode && keelNode.cy <= wyBase + 2) {
                    const keelLen = Math.round(3.6 * whaleScale)
                    for (let h = 0; h <= keelLen; h++) {
                        const hf = h / Math.max(1, keelLen)
                        const backLean = -dir * hf * 2.4 * whaleScale
                        const upDist = -keelNode.rad * 0.68 - h * 0.82
                        const kx = Math.round(keelNode.cx + backLean * cosP - upDist * sinP)
                        const ky = Math.round(keelNode.cy + backLean * sinP + upDist * cosP)
                        if (ky > wyBase) continue
                        if (isOutline) {
                            plot(kx, ky - 1, P.whaleOutline)
                            plot(kx - dir, ky, P.whaleOutline)
                            plot(kx + dir, ky, P.whaleOutline)
                        } else {
                            plot(kx, ky, hf > 0.65 ? P.whaleSpirit : P.whaleRim)
                        }
                    }
                }

                if (tailBase.cy > wyBase + 6 * whaleScale) return
                for (const lobeSign of [-1, 1] as const) {
                    for (let k = 1; k <= tailWingSpan; k++) {
                        const kf = k / tailWingSpan
                        // Curved forward-bulge then sharp backward scythe sweep
                        const sweepBack = dir * (-bodyLen * 0.015 + Math.sin(kf * 1.55) * 1.3 * whaleScale - Math.pow(kf, 1.48) * 8.4 * whaleScale)
                        const spreadOut = lobeSign * k * 0.98
                        const fx = Math.round(tailBase.cx + sweepBack * cosP - spreadOut * sinP)
                        const fy = Math.round(tailBase.cy + sweepBack * sinP + spreadOut * cosP)
                        if (fy > wyBase) continue
                        const lRad = isOutline
                            ? Math.max(1, Math.round((1 - kf * 0.68) * 2.3 * whaleScale) + 1)
                            : Math.max(0, Math.round((1 - kf * 0.76) * 2.1 * whaleScale))
                        for (let oy = -lRad; oy <= lRad; oy++) {
                            for (let ox = -lRad; ox <= lRad; ox++) {
                                if (ox * ox + oy * oy > lRad * lRad + 0.3 || fy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(fx + ox, fy + oy, P.whaleOutline)
                                } else {
                                    const isVein = ox === 0 && oy === 0 && kf < 0.78
                                    const isJoint = Math.floor(kf * 4) !== Math.floor((kf - 0.08) * 4)
                                    const col =
                                        kf > 0.80
                                            ? P.whaleEye
                                            : isVein
                                              ? P.whaleSpirit
                                              : isJoint && kf < 0.60
                                                ? P.whaleRuneCyan
                                                : kf > 0.54
                                                  ? P.whaleRim
                                                  : kf > 0.30
                                                    ? P.whaleLight
                                                    : lobeSign < 0
                                                      ? P.whaleArmorEdge
                                                      : P.whaleMid
                                    plot(fx + ox, fy + oy, col)
                                }
                            }
                        }
                        // Richer translucent scalloped inner fin membrane + fin rays trailing behind fluke spine
                        if (!isOutline && k >= 2 && k <= tailWingSpan - 1) {
                            const rayDepth = Math.round(3.4 * whaleScale * (1 - kf * 0.50))
                            for (let rd = 1; rd <= rayDepth; rd++) {
                                const rf = rd / Math.max(1, rayDepth)
                                const webBack = sweepBack - dir * (rd * 1.15)
                                const webSpread = spreadOut * (1 - rf * 0.24)
                                const wx = Math.round(tailBase.cx + webBack * cosP - webSpread * sinP)
                                const wy = Math.round(tailBase.cy + webBack * sinP + webSpread * cosP)
                                if (wy <= wyBase && wy >= 0) {
                                    const isRay = k % 3 === 0
                                    const col = isRay ? P.whaleCrystalCore : rd === rayDepth ? P.whaleRim : P.whaleFinWeb
                                    blendPx(wx, wy, col, (1 - rf * 0.52) * (isRay ? 0.66 : 0.45))
                                }
                            }
                        }
                    }
                    // Graceful trailing astral ribbon streaming off sharp fluke tips
                    if (!isOutline) {
                        for (let tr = 1; tr <= 6; tr++) {
                            const tf = tr / 6
                            const ribBack = dir * (-8.2 * whaleScale - tr * 1.35 * whaleScale)
                            const ribOut = lobeSign * (tailWingSpan * 0.95 + Math.sin(t * 7.5 - tr * 1.0 + lobeSign) * 1.2 * whaleScale)
                            const rx = Math.round(tailBase.cx + ribBack * cosP - ribOut * sinP)
                            const ry = Math.round(tailBase.cy + ribBack * sinP + ribOut * cosP)
                            if (ry <= wyBase && ry >= 0) {
                                blendPx(rx, ry, tr <= 2 ? P.whaleSpirit : tr <= 4 ? P.whaleLight : P.whaleCrystalAlt, 0.78 * (1 - tf * 0.68))
                            }
                        }
                    }
                }
            }

            // 3. Crowned Helm Horns, Serrated Jaw & Cosmic Barbels, Spectral Dorsal Sail, 7 Crystal Spines, Wing-Blade Pectoral & Pelvic Fins
            const browNode = spineNodes[Math.round(samples * 0.10)]
            const jawNode = spineNodes[Math.round(samples * 0.12)]
            const pecNode = spineNodes[Math.round(samples * 0.28)]
            const pelvicNode = spineNodes[Math.round(samples * 0.68)]
            const pecLen = Math.round(15.2 * whaleScale)
            const crystalSpecs: ReadonlyArray<{ f: number; len: number; lean: number; subLen: number }> = [
                { f: 0.17, len: 5.0, lean: 2.3, subLen: 2.9 },
                { f: 0.27, len: 7.2, lean: 3.1, subLen: 4.0 },
                { f: 0.37, len: 9.2, lean: 3.8, subLen: 5.0 },
                { f: 0.48, len: 8.6, lean: 3.5, subLen: 4.6 },
                { f: 0.59, len: 6.9, lean: 2.9, subLen: 3.7 },
                { f: 0.70, len: 5.3, lean: 2.3, subLen: 2.8 },
                { f: 0.80, len: 3.8, lean: 1.7, subLen: 2.0 },
            ]

            const drawArmorAndCrystals = (isOutline: boolean) => {
                // Translucent spectral cosmic dorsal sail webbing linking the 7 dorsal crystal spines
                if (!isOutline) {
                    const sailStartIdx = Math.round(samples * 0.17)
                    const sailEndIdx = Math.round(samples * 0.80)
                    for (let si = sailStartIdx; si <= sailEndIdx; si++) {
                        const sNode = spineNodes[si]
                        if (!sNode || sNode.cy > wyBase + 2) continue
                        const sf = (si - sailStartIdx) / Math.max(1, sailEndIdx - sailStartIdx)
                        const archH = Math.sin(sf * Math.PI) * 4.4 * whaleScale + (1.6 + Math.sin(sf * 22 - t * 4.5) * 0.65) * whaleScale
                        const stepsH = Math.max(2, Math.round(archH))
                        for (let h = 1; h <= stepsH; h++) {
                            const hf = h / stepsH
                            const backLean = -dir * hf * 2.2 * whaleScale
                            const upDist = -sNode.rad * 0.72 - h * 0.92
                            const wx = Math.round(sNode.cx + backLean * cosP - upDist * sinP)
                            const wy = Math.round(sNode.cy + backLean * sinP + upDist * cosP)
                            if (wy > wyBase || wy < 0) continue
                            const isRay = (si % 3 === 0) && hf < 0.90
                            const col = hf > 0.84 ? P.whaleSpirit : isRay ? P.whaleCrystalAlt : hf > 0.50 ? P.whaleArmorEdge : P.whaleFinWeb
                            blendPx(wx, wy, col, hf > 0.84 ? 0.68 : isRay ? 0.56 : 0.42)
                        }
                    }
                }

                // Swept-back armored dragon-helm crown horns + cheek/temple spur
                if (browNode.cy <= wyBase + 2) {
                    const crestLen = Math.round(9.8 * whaleScale)
                    for (let h = 0; h <= crestLen; h++) {
                        const hf = h / Math.max(1, crestLen)
                        const backLean = -dir * (hf * 7.2 + hf * hf * 1.6) * whaleScale
                        const upDist = -browNode.rad * 0.68 - h * 0.78
                        const hx = Math.round(browNode.cx + backLean * cosP - upDist * sinP)
                        const hy = Math.round(browNode.cy + backLean * sinP + upDist * cosP)
                        if (hy > wyBase) continue
                        const rH = isOutline ? (hf < 0.5 ? 2 : 1) : hf < 0.45 ? 1 : 0
                        for (let oy = -rH; oy <= rH; oy++) {
                            for (let ox = -rH; ox <= rH; ox++) {
                                if (Math.abs(ox) + Math.abs(oy) > rH || hy + oy > wyBase) continue
                                plot(
                                    hx + ox,
                                    hy + oy,
                                    isOutline
                                        ? P.whaleOutline
                                        : hf > 0.78
                                          ? P.whaleEye
                                          : hf > 0.48
                                            ? P.whaleSpirit
                                            : ox * dir >= 0
                                              ? P.whaleRim
                                              : P.whalePlateHighlight
                                )
                            }
                        }
                    }

                    // Secondary temple/cheek helm horn arcing parallel beneath the primary crown crest
                    const templeLen = Math.round(6.0 * whaleScale)
                    for (let h = 0; h <= templeLen; h++) {
                        const hf = h / Math.max(1, templeLen)
                        const backLean = -dir * (1.2 + hf * 5.0) * whaleScale
                        const upDist = -browNode.rad * 0.16 - h * 0.58
                        const tx = Math.round(browNode.cx + backLean * cosP - upDist * sinP)
                        const ty = Math.round(browNode.cy + backLean * sinP + upDist * cosP)
                        if (ty > wyBase) continue
                        if (isOutline) {
                            plot(tx, ty - 1, P.whaleOutline)
                            plot(tx, ty + 1, P.whaleOutline)
                            plot(tx - dir, ty, P.whaleOutline)
                        } else {
                            plot(tx, ty, hf > 0.72 ? P.whaleSpirit : hf > 0.35 ? P.whaleRim : P.whaleArmorEdge)
                        }
                    }
                }

                // Sculpted armored lower mandible jaw, fang serrations, chin spike & flowing celestial barbels
                if (jawNode.cy <= wyBase + 2) {
                    const mandibleSteps = Math.round(8.2 * whaleScale)
                    for (let m = 0; m <= mandibleSteps; m++) {
                        const mf = m / Math.max(1, mandibleSteps)
                        const fwd = dir * (4.2 - mf * 7.8) * whaleScale
                        const downDist = jawNode.rad * (0.76 - mf * 0.10) + (m % 2 === 0 && mf < 0.72 ? 0.5 : 0)
                        const jx = Math.round(jawNode.cx + fwd * cosP - downDist * sinP)
                        const jy = Math.round(jawNode.cy + fwd * sinP + downDist * cosP)
                        if (jy > wyBase) continue
                        if (isOutline) {
                            plot(jx, jy + 1, P.whaleOutline)
                            plot(jx + dir, jy, P.whaleOutline)
                        } else {
                            plot(jx, jy, mf < 0.25 ? P.whaleRim : mf < 0.65 ? P.whalePlateHighlight : P.whaleMid)
                            if (m % 2 === 1 && jy - 1 <= wyBase && mf < 0.76) {
                                plot(jx, jy - 1, P.whaleEye)
                            }
                        }
                    }

                    const spurLen = Math.round(6.0 * whaleScale)
                    for (let h = 0; h <= spurLen; h++) {
                        const hf = h / Math.max(1, spurLen)
                        const backLean = -dir * hf * 4.4 * whaleScale
                        const downDist = jawNode.rad * 0.82 + h * 0.65
                        const jx = Math.round(jawNode.cx + backLean * cosP - downDist * sinP)
                        const jy = Math.round(jawNode.cy + backLean * sinP + downDist * cosP)
                        if (jy > wyBase) continue
                        if (isOutline) {
                            plot(jx, jy - 1, P.whaleOutline)
                            plot(jx, jy + 1, P.whaleOutline)
                            plot(jx - dir, jy, P.whaleOutline)
                        } else {
                            plot(jx, jy, hf > 0.72 ? P.whaleSpirit : hf > 0.4 ? P.whaleRim : P.whaleArmorEdge)
                        }
                    }

                    // Twin undulating celestial whisker barbels trailing off the snout/cheek corner
                    if (!isOutline) {
                        for (let bIdx = 0; bIdx < 2; bIdx++) {
                            const bLen = Math.round((10.5 - bIdx * 2.5) * whaleScale)
                            for (let b = 1; b <= bLen; b++) {
                                const bf = b / bLen
                                const backX = -dir * (b * 1.15)
                                const swayY = Math.sin(t * 6.5 - b * 0.68 + bIdx * 1.6) * (0.65 + bf * 1.65) * whaleScale
                                const dropY = jawNode.rad * (0.56 + bIdx * 0.24) + bf * (2.8 + bIdx * 1.3) * whaleScale + swayY
                                const bxW = Math.round(jawNode.cx + backX * cosP - dropY * sinP)
                                const byW = Math.round(jawNode.cy + backX * sinP + dropY * cosP)
                                if (byW <= wyBase && byW >= 0) {
                                    const bCol = bf < 0.28 ? P.whaleEye : bf < 0.55 ? P.whaleSpirit : bf < 0.80 ? P.whaleLight : P.whaleCrystalAlt
                                    blendPx(bxW, byW, bCol, 0.94 * (1 - bf * 0.52))
                                }
                            }
                        }
                    }
                }

                // 7 Faceted Crystal Dorsal Spines with Chiseled Armor Collars & Secondary Flanking Shards
                for (let c = 0; c < crystalSpecs.length; c++) {
                    const spec = crystalSpecs[c]
                    const sNode = spineNodes[Math.round(samples * spec.f)]
                    if (!sNode || sNode.cy > wyBase + 4) continue
                    const cLen = Math.round(spec.len * whaleScale)
                    for (let h = 0; h <= cLen; h++) {
                        const hf = h / Math.max(1, cLen)
                        const backLean = -dir * hf * spec.lean * whaleScale
                        const upDist = -sNode.rad * 0.66 - h * 0.94
                        const fx = Math.round(sNode.cx + backLean * cosP - upDist * sinP)
                        const fy = Math.round(sNode.cy + backLean * sinP + upDist * cosP)
                        if (fy > wyBase) continue
                        const rf = isOutline
                            ? hf < 0.55
                                ? 2
                                : 1
                            : hf < 0.34
                              ? Math.max(1, Math.round(1.1 * whaleScale))
                              : hf < 0.66
                                ? 1
                                : 0
                        for (let oy = -rf; oy <= rf; oy++) {
                            for (let ox = -rf; ox <= rf; ox++) {
                                if (Math.abs(ox) + Math.abs(oy) > rf || fy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(fx + ox, fy + oy, P.whaleOutline)
                                } else if (h <= 1) {
                                    plot(fx + ox, fy + oy, h === 0 ? P.whaleArmorEdge : P.whaleRuneCyan)
                                } else {
                                    const leadingFacet = ox * dir >= 0
                                    const col =
                                        hf > 0.80
                                            ? P.whaleEye
                                            : hf > 0.48 && leadingFacet
                                              ? P.whaleSpirit
                                              : leadingFacet
                                                ? P.whaleLight
                                                : hf < 0.32
                                                  ? P.whaleAmethyst
                                                  : P.whaleCrystalAlt
                                    plot(fx + ox, fy + oy, col)
                                }
                            }
                        }
                    }
                    const subLen = Math.round(spec.subLen * whaleScale)
                    for (let h = 0; h <= subLen; h++) {
                        const hf = h / Math.max(1, subLen)
                        const backLean = -dir * (1.6 + hf * spec.lean * 0.98) * whaleScale
                        const upDist = -sNode.rad * 0.58 - h * 0.74
                        const fx = Math.round(sNode.cx + backLean * cosP - upDist * sinP)
                        const fy = Math.round(sNode.cy + backLean * sinP + upDist * cosP)
                        if (fy > wyBase) continue
                        if (isOutline) {
                            plot(fx - 1, fy, P.whaleOutline)
                            plot(fx + 1, fy, P.whaleOutline)
                            plot(fx, fy - 1, P.whaleOutline)
                        } else {
                            plot(fx, fy, hf > 0.70 ? P.whaleSpirit : hf > 0.34 ? P.whaleCrystalCore : P.whaleAmethyst)
                        }
                    }
                }

                // Wing-Blade Articulated Pectoral Fin with Glowing Knuckle Joints, Elbow Spur & Translucent Fin Rays
                if (pecNode.cy <= wyBase) {
                    for (let p = 0; p <= pecLen; p++) {
                        const pf = p / Math.max(1, pecLen)
                        const backSweep = -dir * (Math.pow(pf, 1.24) * 8.2 * whaleScale)
                        const downExtend = pecNode.rad * 0.50 + p * 0.84
                        const pfx = Math.round(pecNode.cx + backSweep * cosP - downExtend * sinP)
                        const pfy = Math.round(pecNode.cy + backSweep * sinP + downExtend * cosP)
                        if (pfy > wyBase) continue
                        const rPec = isOutline
                            ? Math.max(1, Math.round((1 - pf * 0.62) * 2.2 * whaleScale) + 1)
                            : Math.max(0, Math.round((1 - pf * 0.70) * 2.0 * whaleScale))
                        for (let oy = -rPec; oy <= rPec; oy++) {
                            for (let ox = -rPec; ox <= rPec; ox++) {
                                if (ox * ox + oy * oy > rPec * rPec + 0.3 || pfy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(pfx + ox, pfy + oy, P.whaleOutline)
                                } else {
                                    const isFrontEdge = ox * dir > 0
                                    const isPlateJoint = Math.floor(pf * 6) !== Math.floor((pf - 0.08) * 6)
                                    plot(
                                        pfx + ox,
                                        pfy + oy,
                                        pf > 0.82
                                            ? P.whaleEye
                                            : isFrontEdge
                                              ? P.whaleRim
                                              : isPlateJoint
                                                ? P.whaleRuneCyan
                                                : P.whaleMid
                                    )
                                }
                            }
                        }

                        // Translucent scalloped trailing fin rays fanned cleanly behind the armored pectoral spine
                        if (!isOutline && p >= 2 && p <= pecLen - 2) {
                            const raySpan = Math.round((1 - pf * 0.42) * 4.8 * whaleScale)
                            for (let r = 1; r <= raySpan; r++) {
                                const rf = r / Math.max(1, raySpan)
                                const wBack = backSweep - dir * (r * 1.15)
                                const wDown = downExtend - r * 0.16
                                const wx = Math.round(pecNode.cx + wBack * cosP - wDown * sinP)
                                const wy = Math.round(pecNode.cy + wBack * sinP + wDown * cosP)
                                if (wy <= wyBase && wy >= 0) {
                                    const isRayLine = p % 3 === 0
                                    const wCol = isRayLine ? P.whaleLight : rf > 0.82 ? P.whaleRim : P.whaleFinWeb
                                    blendPx(wx, wy, wCol, (1 - rf * 0.62) * (isRayLine ? 0.72 : 0.48))
                                }
                            }
                        }
                    }
                }

                // Swept Rear Ventral / Pelvic Stabilizer Wing-Fin & Trailing Membrane Beneath Tail Trunk
                if (pelvicNode && pelvicNode.cy <= wyBase) {
                    const pelvicLen = Math.round(7.4 * whaleScale)
                    for (let p = 0; p <= pelvicLen; p++) {
                        const pf = p / Math.max(1, pelvicLen)
                        const backSweep = -dir * (Math.pow(pf, 1.15) * 5.2 * whaleScale)
                        const downExtend = pelvicNode.rad * 0.56 + p * 0.66
                        const pfx = Math.round(pelvicNode.cx + backSweep * cosP - downExtend * sinP)
                        const pfy = Math.round(pelvicNode.cy + backSweep * sinP + downExtend * cosP)
                        if (pfy > wyBase) continue
                        const rPel = isOutline ? 1 : pf < 0.48 ? 1 : 0
                        for (let oy = -rPel; oy <= rPel; oy++) {
                            for (let ox = -rPel; ox <= rPel; ox++) {
                                if (Math.abs(ox) + Math.abs(oy) > rPel || pfy + oy > wyBase) continue
                                if (isOutline) {
                                    plot(pfx + ox, pfy + oy, P.whaleOutline)
                                } else {
                                    plot(pfx + ox, pfy + oy, pf > 0.75 ? P.whaleEye : ox * dir > 0 ? P.whaleRim : P.whaleArmorEdge)
                                }
                            }
                        }
                        if (!isOutline && p >= 2 && p <= pelvicLen - 2) {
                            const rSpan = Math.round((1 - pf * 0.45) * 2.4 * whaleScale)
                            for (let r = 1; r <= rSpan; r++) {
                                const wx = Math.round(pelvicNode.cx + (backSweep - dir * r * 1.1) * cosP - (downExtend - r * 0.15) * sinP)
                                const wy = Math.round(pelvicNode.cy + (backSweep - dir * r * 1.1) * sinP + (downExtend - r * 0.15) * cosP)
                                if (wy <= wyBase && wy >= 0) {
                                    blendPx(wx, wy, p % 2 === 0 ? P.whaleCrystalAlt : P.whaleFinWeb, 0.50 * (1 - r / (rSpan + 1)))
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

            // PASS 2: 16 Beveled Armored Carapace Plates, Rune Studs, Throat Pleats, Constellation Pores & Tapered Astral Ribcage Hollow
            for (let i = 0; i < spineNodes.length; i++) {
                const nd = spineNodes[i]
                if (nd.cy - nd.rad > wyBase) continue
                const iRad = Math.max(1, Math.round(nd.rad))
                const f = nd.f
                const platePhase = f * 16
                const plateStep = Math.floor(platePhase)
                const plateFrac = platePhase - plateStep
                const armorSeam = (plateFrac < 0.10 || plateFrac > 0.90) && f > 0.13 && f < 0.90
                const plateEdgeHighlight = plateFrac >= 0.12 && plateFrac <= 0.24 && f > 0.13 && f < 0.90

                // Oval tapered hollow contour bounds
                const ribU = f >= 0.27 && f <= 0.61 ? (f - 0.44) / 0.17 : 2
                const ribHeightSpan = Math.abs(ribU) < 1 ? Math.sqrt(Math.max(0, 1 - ribU * ribU)) : 0
                const minRibProj = 0.20 - 0.40 * ribHeightSpan
                const maxRibProj = 0.20 + 0.45 * ribHeightSpan

                for (let oy = -iRad; oy <= iRad; oy++) {
                    for (let ox = -iRad; ox <= iRad; ox++) {
                        if (ox * ox + oy * oy > iRad * iRad + 0.35) continue
                        const py = nd.cy + oy
                        if (py > wyBase) continue

                        const dvProj = (ox * normX + oy * normY) / Math.max(1, iRad)
                        const inRibHollow = ribHeightSpan > 0.18 && dvProj > minRibProj && dvProj < maxRibProj
                        const isHollowRim =
                            !inRibHollow &&
                            ribHeightSpan > 0.06 &&
                            dvProj > minRibProj - 0.16 &&
                            dvProj < maxRibProj + 0.16 &&
                            ((f >= 0.255 && f <= 0.625 && (dvProj <= minRibProj || dvProj >= maxRibProj)) ||
                                Math.abs(ribU) > 0.84)

                        // Armored ventral throat/belly pleats & sculpted skull mask seam
                        const isThroatPleat = f >= 0.08 && f <= 0.31 && dvProj > 0.34 && ((oy + ox * dir) & 1) === 0
                        const isSkullMaskSeam = f > 0.140 && f < 0.175 && dvProj > -0.68 && dvProj < 0.46
                        const isFlankRuneStud =
                            plateFrac > 0.45 &&
                            plateFrac < 0.56 &&
                            Math.abs(dvProj + 0.38) < 0.08 &&
                            f > 0.22 &&
                            f < 0.82 &&
                            (plateStep & 1) === 0

                        let col = (plateStep & 1) === 0 ? P.whalePlateMid : P.whaleDark
                        if (inRibHollow) {
                            col = P.whaleVoid
                        } else if (isHollowRim) {
                            col = dvProj < 0 ? P.whaleLight : P.whaleGlow
                        } else if (isSkullMaskSeam) {
                            col = P.whaleOutline
                        } else if (isFlankRuneStud) {
                            col = P.whaleRuneCyan
                        } else if (armorSeam && dvProj < 0.52) {
                            col = P.whalePlateDeep
                        } else if (plateEdgeHighlight && dvProj < 0.34) {
                            col = dvProj < -0.25 ? P.whalePlateHighlight : P.whaleArmorEdge
                        } else if (dvProj < -0.72) {
                            col = dvProj < -0.86 ? P.whaleRim : P.whaleLight
                        } else if (dvProj < -0.34) {
                            col = P.whaleArmorEdge
                        } else if (isThroatPleat) {
                            col = dvProj > 0.72 ? P.whaleBellyGlow : dvProj > 0.52 ? P.whaleBelly : P.whaleBellyDark
                        } else if (dvProj > 0.54) {
                            col = f < 0.32 ? P.whaleBellyDark : P.whalePlateDeep
                        } else if (f < 0.21) {
                            col = dvProj < 0.16 ? P.whaleMid : P.whaleDark
                        }
                        plot(nd.cx + ox, py, col)
                    }
                }
            }

            // Glowing forehead diamond rune sigil + 5 curved luminescent gill vents on armored collar
            const runeNode = spineNodes[Math.round(samples * 0.06)]
            if (runeNode && runeNode.cy <= wyBase - 1) {
                const rx = Math.round(runeNode.cx - normX * runeNode.rad * 0.45)
                const ry = Math.round(runeNode.cy - normY * runeNode.rad * 0.45)
                if (ry <= wyBase - 1 && ry >= 1) {
                    plot(rx, ry, P.whaleEye)
                    plot(rx - dir, ry, P.whaleRuneCyan)
                    plot(rx + dir, ry, P.whaleSpirit)
                    plot(rx, ry - 1, P.whaleLight)
                }
            }
            for (let g = 0; g < 5; g++) {
                const gNode = spineNodes[Math.round(samples * (0.188 + g * 0.017))]
                if (!gNode || gNode.cy > wyBase) continue
                for (let k = -1; k <= 2; k++) {
                    const gx = Math.round(gNode.cx - dir * (k * 0.45) + normX * (k * 0.90 - 0.10))
                    const gy = Math.round(gNode.cy + normY * (k * 0.90 - 0.10))
                    if (gy <= wyBase - 1 && gy >= 0) {
                        plot(gx, gy, k === 0 ? P.whaleSpirit : k === 1 ? P.whaleRuneCyan : P.whaleArmorEdge)
                    }
                }
            }

            // Starlight constellation cluster glistening along the lower tail flank
            for (let s = 0; s < 7; s++) {
                const sf = 0.62 + s * 0.036
                const sNode = spineNodes[Math.round(samples * sf)]
                if (!sNode || sNode.cy > wyBase - 1) continue
                const offsetFrac = s % 2 === 0 ? 0.05 : 0.26
                const sx = Math.round(sNode.cx + normX * (sNode.rad * offsetFrac))
                const sy = Math.round(sNode.cy + normY * (sNode.rad * offsetFrac))
                if (sy <= wyBase - 1 && sy >= 0) {
                    const twinkle = 0.58 + 0.42 * Math.sin(t * 5.2 + s * 1.7)
                    blendPx(sx, sy, s % 3 === 0 ? P.whaleEye : s % 2 === 0 ? P.whaleSpirit : P.whaleRuneCyan, twinkle)
                }
            }

            // Ghostly Exposed Dorsal Vertebrae Spine + 7 Curved Segmented Ribs + Pulsing Multi-Ring Astral Nebula Core
            const coreNode = spineNodes[Math.round(samples * 0.42)]
            if (coreNode && coreNode.cy <= wyBase - 1) {
                const cxCore = Math.round(coreNode.cx + normX * coreNode.rad * 0.18)
                const cyCore = Math.round(coreNode.cy + normY * coreNode.rad * 0.18)
                if (cyCore <= wyBase - 1) {
                    const pulse = 0.72 + 0.28 * Math.sin(t * 7.8)
                    blendPx(cxCore, cyCore, P.whaleEye, pulse)
                    blendPx(cxCore - 1, cyCore, P.whaleCrystalCore, pulse * 0.90)
                    blendPx(cxCore + 1, cyCore, P.whaleCrystalCore, pulse * 0.90)
                    blendPx(cxCore, cyCore - 1, P.whaleLight, pulse * 0.90)
                    blendPx(cxCore, cyCore + 1, P.whaleLight, pulse * 0.90)
                    blendPx(cxCore - 2, cyCore, P.whaleAmethyst, pulse * 0.65)
                    blendPx(cxCore + 2, cyCore, P.whaleAmethyst, pulse * 0.65)
                    blendPx(cxCore - 1, cyCore - 1, P.whaleAmethyst, pulse * 0.68)
                    blendPx(cxCore + 1, cyCore + 1, P.whaleAmethyst, pulse * 0.68)
                    blendPx(cxCore - 1, cyCore + 1, P.whaleGlow, pulse * 0.58)
                    blendPx(cxCore + 1, cyCore - 1, P.whaleGlow, pulse * 0.58)
                }
            }
            const spineStartIdx = Math.round(samples * 0.28)
            const spineEndIdx = Math.round(samples * 0.59)
            for (let v = spineStartIdx; v <= spineEndIdx; v++) {
                const vNode = spineNodes[v]
                if (!vNode || vNode.cy > wyBase) continue
                const vx = Math.round(vNode.cx - normX * (vNode.rad * 0.09))
                const vy = Math.round(vNode.cy - normY * (vNode.rad * 0.09))
                if (vy <= wyBase - 1 && vy >= 0) {
                    plot(vx, vy, v % 2 === 0 ? P.whaleEye : P.whaleSpirit)
                }
            }
            const ribFracs = [0.295, 0.342, 0.390, 0.438, 0.486, 0.534, 0.580]
            for (let r = 0; r < ribFracs.length; r++) {
                const rf = ribFracs[r]
                const rNode = spineNodes[Math.round(samples * rf)]
                if (!rNode || rNode.cy > wyBase) continue
                const ribSteps = Math.max(5, Math.round(rNode.rad * 0.88))
                for (let k = 0; k <= ribSteps; k++) {
                    const kf = k / ribSteps
                    const arcBack = -dir * Math.sin(kf * Math.PI * 0.80) * 2.2 * whaleScale
                    const dropDist = (-0.09 + kf * 0.68) * rNode.rad
                    const rx = Math.round(rNode.cx + arcBack * cosP - dropDist * sinP)
                    const ry = Math.round(rNode.cy + arcBack * sinP + dropDist * cosP)
                    if (ry <= wyBase && ry >= 0) {
                        const col = kf < 0.25 ? P.whaleEye : kf < 0.62 ? P.whaleSpirit : P.whaleCrystalAlt
                        plot(rx, ry, col)
                    }
                }
            }

            drawSpiralLance(false)
            drawFlukePass(false)
            drawArmorAndCrystals(false)

            // Fierce glowing moonlit-cyan eye recessed cleanly beneath armored brow ridge + trailing wisp
            const eyeNode = spineNodes[Math.round(samples * 0.095)]
            if (eyeNode.cy <= wyBase) {
                const ex = Math.round(eyeNode.cx + normX * eyeNode.rad * 0.06)
                const ey = Math.round(eyeNode.cy + normY * eyeNode.rad * 0.06)
                if (ey <= wyBase - 1 && ey >= 1) {
                    const browX = Math.round(ex - normX)
                    const browY = Math.round(ey - normY)
                    if (browY >= 0 && browY <= wyBase) {
                        plot(browX, browY, P.whaleOutline)
                        plot(browX + dir, browY, P.whalePlateHighlight)
                    }
                    plot(ex - dir, ey, P.whaleGlow)
                    plot(ex, ey, P.whaleLight)
                    plot(ex + dir, ey, P.whaleEye)
                    plot(ex + dir, ey - 1 >= 0 ? ey - 1 : ey, P.whaleSpirit)
                    blendPx(ex - dir * 2, ey, P.whaleSpirit, 0.72)
                    blendPx(ex - dir * 3, ey, P.whaleCrystalAlt, 0.45)
                }
            }

            // Swirling ghostly ice-cyan & amethyst mist aura + falling seawater drips off breaching giant
            if (mistAlpha > 0.05) {
                for (let m = 0; m < 28; m++) {
                    const mFrac = 0.16 + (m / 28) * 0.66
                    const mn = spineNodes[Math.round(samples * mFrac)]
                    if (!mn) continue
                    const drift = (phaseProg * 2.9 + m * 0.19) % 1
                    const swirlX = Math.sin(t * 5.8 + m * 1.4) * 2.6 * whaleScale
                    const mx = Math.round(mn.cx - dir * drift * 9.5 * whaleScale + swirlX)
                    const my = Math.round(mn.cy - drift * 6.8 * whaleScale + (m % 2 === 0 ? -1 : 1) * 2.0)
                    if (my <= wyBase && my >= 0) {
                        const mistCol = m % 3 === 0 ? P.whaleEye : m % 2 === 0 ? P.whaleCrystalAlt : P.whaleSpirit
                        blendPx(mx, my, mistCol, (1 - drift) * 0.84 * mistAlpha)
                    }
                }
                // Falling glowing seawater droplets sheeting off chin, pectoral tip & tail flukes during breach
                const dripAnchors = [jawNode, pecNode, tailBase]
                for (let a = 0; a < dripAnchors.length; a++) {
                    const anc = dripAnchors[a]
                    if (!anc || anc.cy >= wyBase - 3) continue
                    for (let dIdx = 0; dIdx < 3; dIdx++) {
                        const dp = (phaseProg * 3.2 + a * 0.31 + dIdx * 0.27) % 1
                        const dx = anc.cx - dir * (a === 1 ? 4 : 2) * whaleScale + (dIdx - 1) * 2 * whaleScale
                        const dy = anc.cy + anc.rad * 0.8 + dp * dp * 14 * whaleScale
                        if (dy <= wyBase && dy >= 0) {
                            blendPx(Math.round(dx), Math.round(dy), dIdx === 0 ? P.whaleEye : P.bioBright, (1 - dp * 0.65) * 0.85 * mistAlpha)
                        }
                    }
                }
            }
        }

        // Shared continuous breach trajectory math so prowl(1.0) aligns 1:1 in pose AND velocity with breach(0.0)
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

        if (life.whaleMove === "abyssal_prowl") {
            // Menacing horizontal surface skim: dorsal crystal spines, spine glow & tail roll through surf without leaping
            const submergeLift = Math.sin(wu * Math.PI)
            const undulate = Math.sin(wu * Math.PI * 2.4)
            const centerX = wxBase + (wu - 0.5) * travelSpan * 1.16
            const centerY = wyBase + (7.8 - submergeLift * 5.1 + undulate * 1.05) * whaleScale
            const pitch = dir * (-0.06 + Math.cos(wu * Math.PI * 2.4) * 0.16)
            const prowlAlpha = Math.sin(wu * Math.PI)

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.94, 0.55 + prowlAlpha * 0.45)
            drawChurningSurf(
                Math.round(centerX + dir * 4 * whaleScale),
                wyBase,
                Math.round(18 * whaleScale),
                0.45 + prowlAlpha * 0.65
            )
            // Long frothy serpent-wake sparkling backward across the surface
            for (let wp = 0; wp < 12; wp++) {
                const wProg = (wu * 2.8 + wp * 0.14) % 1
                const wxWake = Math.round(centerX - dir * (4 + wProg * 20) * whaleScale)
                const wyWake = Math.round(wyBase - Math.sin(wProg * Math.PI) * (2.6 + (wp % 3) * 1.5) * whaleScale)
                if (wyWake <= wyBase && wyWake >= 0) {
                    blendPx(wxWake, wyWake, wp % 2 === 0 ? P.whaleEye : P.bioBright, (1 - wProg * 0.72) * prowlAlpha * 0.85)
                }
            }
        } else if (life.whaleMove === "lance_rise") {
            // Vertical Spyhop Rise: crystal spiral horn & glowing helm rise straight out of the deep and sink cleanly back
            const riseEnv = Math.sin(Math.pow(wu, 0.86) * Math.PI)
            const spireLift = Math.pow(riseEnv, 0.72)
            const peakCenterOffset = Math.max(
                11 * whaleScale,
                41 * whaleScale - Math.min(29 * whaleScale, Math.max(15 * whaleScale, wyBase * 0.58))
            )
            const maxClimb = 41 * whaleScale - peakCenterOffset
            const centerX = wxBase + Math.sin(wu * Math.PI * 1.5) * 1.6 * whaleScale
            const centerY = wyBase + 41 * whaleScale - spireLift * maxClimb
            const pitch = dir * (-Math.PI * 0.43 + Math.sin(wu * Math.PI) * 0.05)

            // Dark abyssal column shadow below rising spire
            if (spireLift > 0.08) {
                const colW = Math.max(5, Math.round(10 * whaleScale * spireLift))
                for (let dy = 1; dy <= Math.round(5.5 * whaleScale); dy++) {
                    for (let dx = -colW + dy; dx <= colW - dy; dx++) {
                        if (((dx + dy) & 3) === 0 && dy >= 2) continue
                        blendPx(Math.round(centerX) + dx, wyBase + dy, P.whaleOutline, 0.62 * spireLift)
                    }
                }
            }

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.88, 0.5 + spireLift * 0.5)
            drawChurningSurf(Math.round(centerX), wyBase, Math.round(14.5 * whaleScale), 0.42 + spireLift * 0.72)

            // Vertical spray beads cascading off the emerging crystal spire
            for (let sp = 0; sp < 10; sp++) {
                const sProg = (wu * 2.4 + sp * 0.17) % 1
                const side = sp % 2 === 0 ? 1 : -1
                const sx = Math.round(centerX + side * (2.5 + sProg * 7.5) * whaleScale)
                const sy = Math.round(wyBase - Math.sin(sProg * Math.PI) * (5.5 + (sp % 3) * 2.8) * spireLift * whaleScale)
                if (sy <= wyBase && sy >= 0) {
                    blendPx(sx, sy, sp % 3 === 0 ? P.whaleEye : P.whaleSpirit, (1 - sProg * 0.75) * spireLift * 0.88)
                }
            }
        } else if (life.whaleMove === "tail_slap") {
            // Abyssal Tail Slap: massive crescent tail flukes lift skyward, pause dripping starlight, and slam into surf
            const tailPlungeX = Math.round(wxBase - dir * 10 * whaleScale)
            if (wu < 0.76) {
                let tailElev = 0
                let tailAngle = dir * 0.14
                if (wu < 0.50) {
                    const liftP = wu / 0.50
                    const easeOut = 1 - Math.pow(1 - liftP, 2.2)
                    tailElev = easeOut
                    tailAngle = dir * (0.12 + easeOut * (Math.PI * 0.42 - 0.12))
                } else if (wu < 0.58) {
                    tailElev = 1.0
                    tailAngle = dir * (Math.PI * 0.42 + Math.sin(((wu - 0.50) / 0.08) * Math.PI) * 0.04)
                } else {
                    const slamP = (wu - 0.58) / 0.18
                    const slamEase = slamP * slamP
                    tailElev = 1 - slamEase
                    tailAngle = dir * (Math.PI * 0.42 - slamEase * (Math.PI * 0.42 - 0.06))
                }
                const centerX = wxBase + dir * (6 + tailElev * 5) * whaleScale
                const centerY = wyBase + (24 - tailElev * 8.5) * whaleScale
                drawLeviathanPose(centerX, centerY, tailAngle, wu, 0.92, 0.4 + tailElev * 0.6)
                drawChurningSurf(tailPlungeX, wyBase, Math.round((13 + tailElev * 5) * whaleScale), 0.45 + tailElev * 0.55)
            } else {
                const spU = (wu - 0.76) / 0.24
                drawOrganicSplash(tailPlungeX, wyBase, 0.15 + spU * 0.85, whaleScale * 1.42)
                drawChurningSurf(tailPlungeX, wyBase, Math.round(19 * whaleScale), Math.max(0.08, 1 - spU * 0.85) * 1.3)
            }
        } else if (life.whalePhase === "spout") {
            // Smooth surface-prowl -> underwater coil -> upward surge matching breach(0.0) position, pitch, and velocity
            const startBack = Math.min(artW * 0.36, 23 * whaleScale) * dir
            const centerX = xAtBreach(0) - startBack * (1 - (0.1 * wu + 0.9 * wu * wu))
            const breachStartPitch = breachPitchAt(0)
            let centerY = wyBase + 5.5 * whaleScale
            let pitch = dir * -0.30
            let mistAlpha = 0.65
            let surfX = Math.round(centerX + dir * 5 * whaleScale)
            let surfStrength = 0.78
            if (wu < 0.52) {
                const p = wu / 0.52
                centerY = wyBase + (5.5 - Math.sin(p * Math.PI) * 3.4) * whaleScale
                pitch = dir * (-0.30 + 0.52 * p)
                const skimFade = Math.sin(p * Math.PI)
                surfStrength = 0.48 + skimFade * 0.58
            } else {
                const q = (wu - 0.52) / 0.48
                const coilSmooth = q * q * (3 - 2 * q)
                const q2 = q * q
                const q3 = q2 * q
                const p0 = 5.5 * whaleScale
                const m0 = 9.5 * whaleScale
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
                surfStrength = 0.48 + 0.30 * coilSmooth
            }

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.90, mistAlpha)

            // Continuous churning wake tracking the surging horn smoothly into the breach burst
            drawChurningSurf(surfX, wyBase, Math.round(16 * whaleScale), surfStrength)
            if (wu < 0.75) {
                const skimFade = wu < 0.52 ? Math.sin((wu / 0.52) * Math.PI) : Math.max(0, 1 - (wu - 0.52) / 0.23)
                for (let sp = 0; sp < 10; sp++) {
                    const sProg = (wu * 2.5 + sp * 0.16) % 1
                    const sx = Math.round(surfX - dir * (2 + sProg * 14) * whaleScale)
                    const sy = Math.round(wyBase - Math.sin(sProg * Math.PI) * (4.2 + (sp % 3) * 2.4) * whaleScale)
                    if (sy <= wyBase && sy >= 0) {
                        blendPx(sx, sy, sProg < 0.4 ? P.whaleEye : P.bioBright, (1 - sProg * 0.75) * skimFade * 0.9)
                    }
                }
            }
            if (wu > 0.82) {
                drawOrganicSplash(launchX, wyBase, ((wu - 0.82) / 0.18) * 0.16, whaleScale * 1.15)
            }
        } else if (life.whalePhase === "breach") {
            const centerX = xAtBreach(wu)
            const centerY = yAtBreach(wu)
            const pitch = breachPitchAt(wu)
            const jumpArc = Math.sin(wu * Math.PI)

            // Underwater abyssal shadow fades in smoothly below airborne leviathan
            const shadowFade = Math.min(1, wu / 0.16)
            if (shadowFade > 0.02) {
                const shHW = Math.max(6, Math.round(18 * whaleScale * (1 - jumpArc * 0.34)))
                for (let dy = 1; dy <= Math.round(4.5 * whaleScale); dy++) {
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
                drawOrganicSplash(launchX, wyBase, 0.16 + (wu / 0.34) * 0.84, whaleScale * 1.15)
            }
            if (wu > 0.78) {
                drawOrganicSplash(plungeX, wyBase, ((wu - 0.78) / 0.22) * 0.24, whaleScale * 1.38)
            }

            drawLeviathanPose(centerX, centerY, pitch, wu, 0.90 - 0.20 * wu, 1.0)
            drawChurningSurf(Math.round(centerX), wyBase, Math.round(16.5 * whaleScale), 0.76 + jumpArc * 0.24)
        } else if (life.whalePhase === "splash") {
            // Dramatic high-energy dive splash crown & settling white-cyan surf where the leviathan plunged in
            drawOrganicSplash(plungeX, wyBase, 0.24 + wu * 0.76, whaleScale * 1.40)
            drawChurningSurf(plungeX, wyBase, Math.round(17 * whaleScale), Math.max(0.05, 1 - wu * 0.9) * 1.25)
        }
    }
    }

    // 5. Detailed Phantom Pirate Ship with Tattered Spectral Sails, Rigging, Soul-Lanterns & Cannon FX
    const { shipScale, shipX: bx, shipY: shipBaseY } = getShipMetrics(artW, artH, waterTop, life.boatNormX)
    const shipBobY = Math.round(Math.sin(omega * t * 0.46) * (0.75 * shipScale) + life.shipBobOffset)
    const by = Math.min(artH - 5, shipBaseY + shipBobY)
    const shipDir = life.boatDir
    const shipRoll = life.shipRoll

    const drawPhantomShipLayer = () => {
        if (life.shipPresence === "absent") return
        const presU = Math.max(0, Math.min(1, life.shipPresenceAge / Math.max(0.2, life.shipPresenceDur)))
        const smooth = (v: number) => {
            const c = Math.max(0, Math.min(1, v))
            return c * c * (3 - 2 * c)
        }
        const shipVis =
            life.shipPresence === "entering"
                ? smooth((presU - 0.14) / 0.74)
                : life.shipPresence === "exiting"
                  ? 1 - smooth((presU - 0.08) / 0.74)
                  : 1.0
        const appFog =
            life.shipPresence === "entering" || life.shipPresence === "exiting"
                ? Math.sin(presU * Math.PI)
                : 0

        const cosR = Math.cos(shipRoll)
        const sinR = Math.sin(shipRoll)
        const pivotLy = -2.0
        const tx = (lx: number, ly: number) => {
            const dyP = ly - pivotLy
            return Math.round(bx + ((lx * cosR + dyP * sinR) * shipDir) * shipScale)
        }
        const ty = (lx: number, ly: number) => {
            const dyP = ly - pivotLy
            return Math.round(by + (pivotLy - lx * sinR + dyP * cosR) * shipScale)
        }

        const flicker = 0.84 + 0.16 * (Math.sin(t * 9.3) * 0.6 + Math.cos(t * 15.1) * 0.4)
        const auraPulse = 0.86 + 0.14 * Math.sin(t * 2.2 + bx * 0.04)
        const isSurge = life.shipAnimMode === "lantern_surge" || life.whalePhase === "breach"
        const lanternBoost = life.shipAnimMode === "lantern_surge" ? 1.55 : isSurge ? 1.28 : 1.0
        const isPhase = life.shipAnimMode === "spectral_phase"
        const phaseU = isPhase ? Math.max(0, Math.min(1, life.shipAnimAge / Math.max(0.2, life.shipAnimDur))) : 0
        const phaseEnv = isPhase ? Math.sin(phaseU * Math.PI) : 0
        const baseStep = Math.max(0.24, 0.34 / shipScale)

        // Local sprite buffer guarantees each screen pixel is composited ONCE (no diagonal alpha-stacking or moire bands)
        const bufLeft = Math.max(0, bx - Math.round(35 * shipScale))
        const bufRight = Math.min(artW - 1, bx + Math.round(35 * shipScale))
        const bufTop = Math.max(0, by - Math.round(42 * shipScale))
        const bufBot = Math.min(artH - 1, by + Math.round(6 * shipScale))
        const bufW = bufRight - bufLeft + 1
        const bufH = bufBot - bufTop + 1
        if (bufW <= 0 || bufH <= 0) return
        const bufSize = bufW * bufH
        const shipColBuf = new Uint32Array(bufSize)
        const shipAlphaBuf = new Float32Array(bufSize)

        const plotShip = (pxX: number, pxY: number, col: number, alpha = 0.86) => {
            if (pxX < bufLeft || pxX > bufRight || pxY < bufTop || pxY > bufBot) return
            const bIdx = (pxY - bufTop) * bufW + (pxX - bufLeft)
            shipColBuf[bIdx] = col
            shipAlphaBuf[bIdx] = alpha
        }

        const sLine = (x0: number, y0: number, x1: number, y1: number, col: number, alpha = 1) => {
            let px0 = tx(x0, y0)
            let py0 = ty(x0, y0)
            const px1 = tx(x1, y1)
            const py1 = ty(x1, y1)
            const dx = Math.abs(px1 - px0)
            const dy = -Math.abs(py1 - py0)
            const sx = px0 < px1 ? 1 : -1
            const sy = py0 < py1 ? 1 : -1
            let err = dx + dy
            while (true) {
                plotShip(px0, py0, col, alpha)
                if (px0 === px1 && py0 === py1) break
                const e2 = 2 * err
                if (e2 >= dy) {
                    err += dy
                    px0 += sx
                }
                if (e2 <= dx) {
                    err += dx
                    py0 += sy
                }
            }
        }

        // Bowsprit, stern & crow's nest coordinates for halos & water reflections
        const bowSwing = Math.sin(t * 3.1 + shipRoll * 4.5) * 0.65
        const bowLanternX = tx(23.8 + bowSwing, -10.2)
        const bowLanternY = ty(23.8 + bowSwing, -10.2)
        const sternLanternX = tx(-17.4, -13.4)
        const sternLanternY = ty(-17.4, -13.4)
        const crowLanternX = tx(-1.5, -26.4)
        const crowLanternY = ty(-1.5, -26.4)

        // A. OUTER PHANTOM SHIP AURA & HAUNTED APPARITION VORTEX MIST (surges during ghostly entrance/exit)
        const auraHalfW = Math.round((25 + appFog * 7) * shipScale)
        const auraTop = Math.round((37 + appFog * 5) * shipScale)
        const auraBot = Math.round((5 + appFog * 3) * shipScale)
        const auraGain = (0.34 + phaseEnv * 0.24 + (isSurge ? 0.14 : 0) + appFog * 0.32) * auraPulse * Math.max(appFog * 0.82, shipVis)
        for (let oy = -auraTop; oy <= auraBot; oy++) {
            // Envelope narrows naturally near upper masts and flares wide around hull & mainsail
            const hf = (oy + auraTop) / Math.max(1, auraTop + auraBot)
            const shapeW = hf < 0.22 ? 0.48 : hf < 0.68 ? 0.86 : 1.08
            const rowHalf = Math.max(4, Math.round(auraHalfW * shapeW))
            const driftX = Math.round(Math.sin(t * 2.1 + oy * 0.22) * (1.8 * shipScale) - shipDir * (1 - hf) * 2.4)
            for (let ox = -rowHalf; ox <= rowHalf; ox++) {
                const py = by + oy
                const px = bx + ox + driftX
                const nx = Math.abs(ox) / Math.max(1, rowHalf)
                const ny = hf < 0.5 ? (0.5 - hf) * 1.45 : (hf - 0.5) * 1.55
                const d = Math.hypot(nx, ny * 0.72)
                if (d >= 1.02) continue
                const bv = BAYER[(px & 1) + ((py & 1) << 1)]
                const str = (1 - d) * auraGain
                if (str + (bv - 0.375) * 0.22 <= 0.12) continue
                const auraCol = d < 0.45 ? P.ghostMid : d < 0.74 ? P.ghostMist : P.ghostVeil
                blendPx(px, py, auraCol, Math.min(0.45, str * 0.95))
            }
        }

        // B. Ghostly St. Elmo's Aura Wisps / Spectral Flames rising gently from hull, rigging & mast tips
        const drawAuraFlameTongue = (ax: number, ay: number, reach: number, seed: number) => {
            if (shipVis <= 0.03) return
            const steps = Math.max(3, Math.round(reach * shipScale))
            for (let f = 0; f <= steps; f++) {
                const ff = f / steps
                const sx = Math.round(ax + Math.sin(t * 5.4 - ff * 3.5 + seed) * (1.2 + ff * 1.4) * shipScale - shipDir * ff * 1.6)
                const sy = Math.round(ay - f)
                const col = ff < 0.25 ? P.ghostCore : ff < 0.62 ? P.ghostBright : P.ghostMid
                blendPx(sx, sy, col, (1 - ff * 0.88) * 0.72 * auraPulse * shipVis)
            }
        }

        // Ambient soul-lantern halos (vivid spectral cyan/emerald with eerie gold cabin core)
        const drawLanternHalo = (lxPos: number, lyPos: number, rad: number, isSpectral: boolean) => {
            if (shipVis <= 0.03) return
            const effR = Math.round(rad * (1.0 + lanternBoost * 0.28))
            for (let oy = -effR; oy <= effR; oy++) {
                for (let ox = -effR; ox <= effR; ox++) {
                    const d = Math.hypot(ox, oy)
                    if (d > effR || d < 0.4) continue
                    const bv = BAYER[((lxPos + ox) & 1) + (((lyPos + oy) & 1) << 1)]
                    const str = (1 - d / effR) * flicker * Math.min(1.5, lanternBoost) * shipVis
                    if (str + (bv - 0.375) * 0.24 <= 0.14) continue
                    const col = isSpectral
                        ? d < effR * 0.38
                            ? P.ghostCore
                            : P.ghostBright
                        : d < effR * 0.36
                          ? P.ghostBright
                          : P.lanternGold
                    blendPx(lxPos + ox, lyPos + oy, col, str * (isSpectral ? 0.44 : 0.34))
                }
            }
        }
        drawLanternHalo(bowLanternX, bowLanternY, Math.max(6, Math.round(7.5 * shipScale)), true)
        drawLanternHalo(sternLanternX, sternLanternY, Math.max(5, Math.round(6.6 * shipScale)), false)
        drawLanternHalo(crowLanternX, crowLanternY, Math.max(4, Math.round(4.6 * shipScale)), true)

        // C. Calm Haunted Water Reflections + Rolling Cursed Sea-Fog Carpet Skimming Beneath the Ship
        const refDepth = Math.max(7, Math.round(10.5 * shipScale))
        const refBaseHalf = Math.max(8, Math.round(15.0 * shipScale))
        for (let dy = 1; dy <= refDepth; dy++) {
            const df = dy / refDepth
            const wShift = Math.round(Math.sin(t * 2.2 + dy * 1.1) * (1.2 * shipScale))
            const halfW = Math.max(2, Math.round(refBaseHalf * (1 - df * 0.62)))
            const bandAlpha = (0.58 + 0.18 * Math.sin(t * 2.6 + dy * 1.4)) * (1 - df * 0.55) * shipVis
            for (let dx = -halfW; dx <= halfW; dx++) {
                const refCol = (dy & 1) === 0 && Math.abs(dx) < halfW * 0.6 ? P.ghostMist : P.ghostHullShadow
                blendPx(bx + dx + wShift, by + dy, refCol, bandAlpha * 0.68)
            }
            if ((dy & 1) === 0 || dy <= 3) {
                const bowRefCol = dy <= 2 ? P.ghostCore : dy <= 5 ? P.ghostBright : P.ghostMid
                const sternRefCol = dy <= 2 ? P.ghostBright : P.lanternWarm
                blendPx(bowLanternX + wShift, by + dy, bowRefCol, (1 - df * 0.78) * 0.85 * flicker * Math.min(1.25, lanternBoost) * shipVis)
                blendPx(sternLanternX + wShift, by + dy, sternRefCol, (1 - df * 0.80) * 0.72 * flicker * Math.min(1.25, lanternBoost) * shipVis)
            }
        }

        // Dense Haunted Ectoplasmic Sea-Fog Bank curling off waterline and trailing stern (amplified on ghostly entrance/exit)
        const fogSpan = Math.round((23 + appFog * 8) * shipScale)
        const fogTick = Math.floor(t * 6)
        const fogAlphaBoost = Math.min(1.0, shipVis * 0.95 + appFog * 0.92)
        for (let dx = -fogSpan; dx <= fogSpan; dx++) {
            const nx = (dx + shipDir * 4) / fogSpan
            const edgeFade = Math.max(0, 1 - Math.abs(nx) * 0.92)
            if (edgeFade <= 0.04) continue
            const waveH = Math.sin(dx * 0.35 - t * 3.2) * 1.5 + hash(bx + dx + fogTick, by, 89) * (2.4 + appFog * 2.2)
            const fogTop = -Math.round((1.5 + waveH * 1.2) * edgeFade * shipScale)
            const fogBot = Math.round((1.4 + waveH * 0.6) * edgeFade * shipScale)
            for (let oy = fogTop; oy <= fogBot; oy++) {
                const py = by + oy
                if (py >= artH || py < waterTop - 3) continue
                const isRim = oy === fogTop
                const fCol = isRim && hash(bx + dx, py, fogTick) > 0.45 ? P.ghostBright : oy <= 0 ? P.ghostMid : P.ghostMist
                blendPx(bx + dx, py, fCol, edgeFade * (isRim ? 0.56 : 0.38) * auraPulse * fogAlphaBoost)
            }
        }

        // Trailing bioluminescent spectral stern V-wake
        const wakeReach = Math.round((22 + life.shipSpeedMul * 14) * shipScale)
        const sternWaterX = tx(-15.5, 0)
        for (let wk = 1; wk <= wakeReach; wk++) {
            const wf = wk / wakeReach
            const wx = sternWaterX - shipDir * wk
            const waveJit = Math.sin(t * 5.2 - wk * 0.42) * 1.2
            const spread = Math.round(wf * 3.4 * shipScale)
            if (((wk + Math.floor(t * 10)) & 1) === 0) {
                const wCol = wf < 0.25 ? P.ghostCore : wf < 0.62 ? P.ghostBright : P.ghostMid
                blendPx(wx, Math.round(by + waveJit), wCol, (1 - wf) * 0.82 * shipVis)
                if (spread >= 1) {
                    blendPx(wx, Math.round(by - spread + waveJit * 0.5), P.ghostMid, (1 - wf) * 0.50 * shipVis)
                    blendPx(wx, Math.round(by + spread + waveJit * 0.5), P.bioMid, (1 - wf) * 0.48 * shipVis)
                }
            }
        }

        // E. Standing Rigging Shrouds & Ratlines (weathered spectral-tinted ropes)
        sLine(-1.5, -33.6, 24.4, -12.3, P.ghostHullRim, 0.64) // main stay to bowsprit tip
        sLine(9.5, -25.6, 24.4, -12.3, P.ghostHullRim, 0.68) // forestay
        sLine(-1.5, -24.5, -6.5, -5.2, P.ghostHullShadow, 0.78) // main shrouds aft
        sLine(-1.5, -24.5, -2.5, -5.2, P.ghostHullShadow, 0.78) // main shrouds center
        sLine(-1.5, -24.5, 2.5, -5.2, P.ghostHullShadow, 0.78) // main shrouds fore
        sLine(9.5, -22.5, 6.2, -5.2, P.ghostHullShadow, 0.72) // fore shrouds aft
        sLine(9.5, -22.5, 11.8, -6.2, P.ghostHullShadow, 0.72) // fore shrouds fore
        sLine(-11.5, -25.2, -15.5, -9.8, P.ghostHullShadow, 0.72) // mizzen backstay
        sLine(-1.5, -30.5, -11.5, -24.5, P.ghostHullRim, 0.62) // main-to-mizzen stay
        sLine(-1.5, -29.8, 9.5, -24.5, P.ghostHullRim, 0.62) // main-to-fore stay

        // Horizontal ratline steps faintly visible along mainmast shrouds
        for (let rY = -20; rY <= -8; rY += 3) {
            const rf = (rY + 24.5) / 19.3
            sLine(-1.5 - rf * 4.8, rY, -1.5 + rf * 3.8, rY, P.ghostMist, 0.52)
        }

        // F. Helper for Semi-Translucent Ghostly Tattered Sails + Long Trailing Wind Ribbons + Skull Emblem
        const drawTatteredSail = (
            yTop: number,
            yBot: number,
            xCtrTop: number,
            xCtrBot: number,
            halfWTop: number,
            halfWBot: number,
            seed: number,
            hasEmblem = false
        ) => {
            const hSpan = Math.max(1, yBot - yTop)
            const windPulse = Math.sin(t * 2.8 + seed) * 0.55
            for (let ly = yTop; ly <= yBot; ly += baseStep) {
                const yf = (ly - yTop) / hSpan
                const ctrX = xCtrTop + (xCtrBot - xCtrTop) * yf
                const hw = halfWTop + (halfWBot - halfWTop) * yf
                const belly = Math.sin(yf * Math.PI) * (1.85 + windPulse)
                for (let rx = -hw - 0.5; rx <= hw + 0.5; rx += baseStep) {
                    const xf = rx / Math.max(1, hw)
                    const billow = (1 - xf * xf * 0.45) * belly
                    const lx = ctrX + rx + billow
                    const swayY = ly + Math.sin(xf * 3.1 + t * 3.3 + seed) * 0.35 * yf

                    // Ragged shredded bottom cuts & cannon/cursed tear holes letting stars shine through
                    if (yf > 0.72) {
                        const tatterCut = 0.74 + 0.26 * Math.abs(Math.sin(rx * 1.55 + seed * 3.1))
                        if (yf > tatterCut) continue
                    }
                    if (Math.hypot(rx - 0.9, ly - (yTop + hSpan * 0.46)) < 1.15 && seed !== 3) continue
                    if (Math.hypot(rx + 2.2, ly - (yTop + hSpan * 0.62)) < 0.95 && seed === 1) continue

                    const pxX = tx(lx, swayY)
                    const pxY = ty(lx, swayY)
                    if (pxY >= by + 1) continue

                    const isEdge = Math.abs(xf) > 0.82 || yf < 0.09 || yf > 0.78
                    let col = P.ghostClothMid
                    if (xf > 0.74 || yf > 0.80) {
                        col = xf > 0.86 ? P.ghostCore : P.ghostGlowIce
                    } else if (xf < -0.68) {
                        col = P.ghostClothDark
                    } else if (yf < 0.22) {
                        col = P.ghostClothLight
                    } else if (Math.abs(xf) < 0.20 && yf > 0.24 && yf < 0.70) {
                        col = P.ghostMist
                    }

                    // Crisp glowing Pirate Skull & Crossbones crest on the main square sail!
                    if (hasEmblem) {
                        const sx = rx
                        const sy = (yf - 0.42) * 7.2
                        const inSkull = Math.hypot(sx, sy + 0.2) < 1.45
                        const inJaw = Math.abs(sx) < 0.75 && sy >= 0.7 && sy < 1.5
                        const eyeL = Math.hypot(sx + 0.55, sy + 0.25) < 0.42
                        const eyeR = Math.hypot(sx - 0.55, sy + 0.25) < 0.42
                        const bone1 = Math.abs(sx - (sy - 0.4) * 1.1) < 0.34 && Math.abs(sx) < 2.2
                        const bone2 = Math.abs(sx + (sy - 0.4) * 1.1) < 0.34 && Math.abs(sx) < 2.2
                        if (eyeL || eyeR) {
                            col = P.shipOutline
                        } else if (inSkull || inJaw || bone1 || bone2) {
                            col = P.ghostCore
                        }
                    }

                    // Crisp uniform semi-translucent ghostly mist-cloth (~0.62..0.76 alpha)
                    const sAlpha = isEdge ? 0.62 : 0.76
                    plotShip(pxX, pxY, col, sAlpha)
                }
            }

            // Trailing wispy ghostly sail ribbons streaming backward off tattered sail corners
            for (const cornerY of [yTop + hSpan * 0.45, yBot - 0.5]) {
                const ribLen = Math.max(3, Math.round(4.6 * shipScale))
                const ribX0 = (cornerY === yBot - 0.5 ? xCtrBot : xCtrTop) - halfWBot * 0.92
                for (let r = 1; r <= ribLen; r++) {
                    const rf = r / ribLen
                    const wY = Math.sin(t * 5.8 - rf * 3.6 + seed + cornerY) * (0.7 + rf * 1.1)
                    const rx = tx(ribX0 - (r / shipScale) * 1.15, cornerY + wY)
                    const ry = ty(ribX0 - (r / shipScale) * 1.15, cornerY + wY)
                    plotShip(rx, ry, rf < 0.4 ? P.ghostGlowIce : P.ghostMid, (1 - rf) * 0.64)
                }
            }
        }

        // Triangular tattered bowsprit Jib Sail (translucent spectral mist cloth)
        for (let u = 0; u <= 1; u += baseStep / 16) {
            const xBase = 23.0 - u * 8.2
            const yBase = -11.6 + u * 3.8
            const xPeak = 9.5
            const yPeak = -24.2
            for (let v = 0; v <= 1; v += baseStep / 14) {
                const belly = Math.sin(v * Math.PI) * (0.95 + 0.38 * Math.sin(t * 3.0 + u * 2))
                const lx = xBase + (xPeak - xBase) * v + belly
                const ly = yBase + (yPeak - yBase) * v
                if (u > 0.78 && Math.sin(v * 9.5 + u * 4) > 0.28) continue
                const col = u < 0.16 ? P.ghostCore : v > 0.65 ? P.ghostClothLight : u > 0.68 ? P.ghostClothDark : P.ghostClothMid
                plotShip(tx(lx, ly), ty(lx, ly), col, u > 0.76 ? 0.52 : 0.72)
            }
        }

        // Mizzen Aft Spanker Sail (ghostly ragged gaff sail trailing stern)
        for (let yf = 0; yf <= 1; yf += baseStep / 9) {
            const topX = -11.5 - yf * 8.0
            const topY = -18.5 - yf * 3.8
            const botX = -11.5 - yf * 7.5
            const botY = -12.2 - yf * 0.4
            for (let vf = 0; vf <= 1; vf += baseStep / 7) {
                const lx = topX + (botX - topX) * vf + Math.sin(vf * Math.PI) * 1.25
                const ly = topY + (botY - topY) * vf
                if (yf > 0.74 && Math.sin(vf * 10 + 1.2) > 0.25) continue
                const col = yf > 0.78 ? P.ghostBright : vf < 0.3 ? P.ghostClothLight : P.ghostClothDark
                plotShip(tx(lx, ly), ty(lx, ly), col, 0.70)
            }
        }

        // Five Tattered Spectral Sails on Foremast & Mainmast
        drawTatteredSail(-22.2, -17.2, 9.6, 9.8, 2.7, 3.2, 2.1, false) // Fore Topsail
        drawTatteredSail(-16.2, -9.2, 9.6, 10.0, 3.8, 4.3, 1.4, false) // Foresail
        drawTatteredSail(-29.2, -25.2, -1.3, -1.2, 2.2, 2.7, 3.0, false) // Main Topgallant
        drawTatteredSail(-23.2, -15.6, -1.2, -1.0, 3.7, 4.6, 0.8, false) // Main Topsail
        drawTatteredSail(-14.2, -6.2, -1.2, -0.8, 4.8, 5.5, 0.2, true) // Towering Mainsail w/ glowing Skull & Crossbones

        // G. Weathered Spectral Masts, Yards, Armored Crow's Nest & St. Elmo Ghost Flames
        const drawMastAndYard = (mx: number, yStart: number, yEnd: number) => {
            sLine(mx - 0.35, yStart, mx - 0.35, yEnd, P.ghostHullShadow, 0.88)
            sLine(mx + 0.35, yStart, mx + 0.35, yEnd, P.ghostHullShadow, 0.88)
            sLine(mx, yStart, mx, yEnd, P.ghostHullRim, 0.90)
        }
        drawMastAndYard(-11.5, -9.5, -26.2) // Mizzenmast
        drawMastAndYard(-1.5, -5.0, -34.2) // Mainmast
        drawMastAndYard(9.5, -6.5, -26.0) // Foremast

        // Mizzen gaff & boom
        sLine(-11.5, -18.5, -19.8, -22.5, P.ghostHullRim, 0.88)
        sLine(-11.5, -12.2, -19.2, -12.6, P.ghostHullMid, 0.85)

        // Yardarms
        sLine(6.4, -22.5, 12.6, -22.5, P.ghostHullMid, 0.88)
        sLine(5.0, -16.5, 14.0, -16.5, P.ghostHullRim, 0.88)
        sLine(-4.2, -29.5, 1.4, -29.5, P.ghostHullMid, 0.88)
        sLine(-6.0, -23.5, 3.2, -23.5, P.ghostHullRim, 0.88)
        sLine(-7.4, -14.5, 4.8, -14.5, P.ghostHullRim, 0.88)

        // Crow's Nest Lookout Basket (-1.5, -25.8..-23.8) + Ghostly Lookout Spirit inside
        for (let ly = -25.8; ly <= -23.8; ly += baseStep) {
            for (let lx = -3.8; lx <= 0.8; lx += baseStep) {
                const isRim = ly < -25.3 || ly > -24.2 || lx < -3.4 || lx > 0.4
                plotShip(tx(lx, ly), ty(lx, ly), isRim ? P.ghostHullRim : P.ghostHullShadow, 0.88)
            }
        }
        plotShip(tx(-1.4, -26.8), ty(-1.4, -26.8), P.ghostMist, 0.92)
        plotShip(tx(-1.1, -27.2), ty(-1.1, -27.2), P.ghostCore, 1.0) // Lookout ghost spirit eye!
        plotShip(crowLanternX, crowLanternY, P.ghostCore, 1.0)
        plotShip(crowLanternX, crowLanternY + 1, P.ghostBright, 0.95)

        // Swept Bowsprit + Hanging Soul-Lantern + Dangling Anchor Chain
        sLine(13.5, -7.0, 24.6, -12.4, P.ghostHullShadow, 0.90)
        sLine(13.5, -7.5, 24.6, -12.9, P.ghostHullRim, 0.90)
        sLine(24.0, -12.3, 23.8 + bowSwing, -10.8, P.ghostHullRim, 0.85)
        plotShip(bowLanternX, bowLanternY - 1, P.ghostHullShadow, 0.92)
        plotShip(bowLanternX, bowLanternY, flicker > 0.86 ? P.ghostCore : P.ghostBright, 1.0)
        plotShip(bowLanternX, bowLanternY + 1, P.ghostMid, 0.90)

        // Dangling rusted spectral anchor chain swaying off prow hawsehole into mist
        for (let c = 0; c <= 4; c++) {
            const chainSway = Math.sin(t * 2.5 + c * 0.6) * 0.35
            plotShip(tx(14.5 + chainSway, -4.5 + c * 1.15), ty(14.5 + chainSway, -4.5 + c * 1.15), c % 2 === 0 ? P.ghostHullRim : P.ghostMist, 0.82)
        }

        // H. Multi-Deck Haunted Galleon Hull, Exposed Skeletal Ribs, Stern Gallery, Wheel Helm & Gunports
        const deckTopY = (lx: number): number => {
            if (lx < -15.2) return -11.6
            if (lx < -7.4) return -11.0 + ((lx + 15.2) / 7.8) * 3.2
            if (lx < 7.2) return -5.3
            if (lx <= 15.6) return -5.3 - ((lx - 7.2) / 8.4) * 3.0
            return -8.3 + (lx - 15.6) * 1.4
        }
        const keelBotY = (lx: number): number => {
            if (lx < -12.5) return -5.5 + ((lx + 17.2) / 4.7) * 4.6
            if (lx <= 9.2) return -0.9 + Math.sin(((lx + 12.5) / 21.7) * Math.PI) * 2.2
            return -0.9 - Math.pow((lx - 9.2) / 8.0, 1.35) * 5.2
        }

        const outlinePad = Math.max(0.55, 0.92 / shipScale)
        // Pass 1: Ethereal Glowing Outer Rim Silhouette (soft sea-teal/obsidian edge)
        for (let lx = -18.0; lx <= 18.2; lx += baseStep) {
            const topRaw = deckTopY(Math.max(-17.0, Math.min(17.0, lx))) - outlinePad
            const botRaw = keelBotY(Math.max(-17.0, Math.min(17.0, lx))) + outlinePad
            for (let ly = topRaw; ly <= botRaw; ly += baseStep) {
                const pxY = ty(lx, ly)
                if (pxY >= by + 1) continue
                const isOuterRim = ly < topRaw + 0.65 || lx < -17.3 || lx > 17.4
                plotShip(tx(lx, ly), pxY, isOuterRim ? P.ghostMid : P.ghostHullShadow, isOuterRim ? 0.68 : 0.86)
            }
        }

        // Pass 2: Spectral Cursed Hull Planks, Exposed Skeletal Ribcage Gaps, Ornate Cabins & Cannon Ports
        const gunPorts = [-5.0, -1.2, 2.6, 6.2]
        for (let lx = -17.0; lx <= 17.0; lx += baseStep) {
            const topY = deckTopY(lx)
            const botY = keelBotY(lx)
            const isRib = Math.abs(((lx + 20) % 3.6) - 1.8) < 0.36
            for (let ly = topY; ly <= botY; ly += baseStep) {
                const pxX = tx(lx, ly)
                const pxY = ty(lx, ly)
                if (pxY >= by + 1) continue

                const plankBand = Math.floor((ly + 12) * 1.35) % 2 === 0
                let col = plankBand ? P.ghostHullMid : P.ghostHullShadow
                let pxAlpha = 0.82

                if (ly <= topY + 0.85) {
                    col = lx < -8.0 ? P.ghostBright : P.ghostHullRim
                } else if (ly <= topY + 2.0) {
                    col = P.ghostHullMid
                }

                // Exposed ghostly skeletal hull ribs & cursed glowing breach cavity along lower midship!
                if (lx >= -3.6 && lx <= 4.6 && ly >= -2.1 && ly <= botY - 0.5) {
                    if (isRib) {
                        col = P.boneGhost
                        pxAlpha = 0.92
                    } else {
                        col = P.ghostVeil
                        pxAlpha = 0.45 // let glowing abyssal water show faintly between broken ghost ribs!
                    }
                }

                // Tarnished cursed filigree & spectral emerald trim along raised sterncastle gallery
                if (lx >= -16.6 && lx <= -7.6 && Math.abs(ly - (topY + 1.4)) < 0.42) {
                    col = ((Math.round(lx) & 1) === 0) ? P.shipGoldBright : P.ghostBright
                }

                // Twin glowing gothic Sterncastle Cabin Windows (-15.0..-9.5, -8.5..-5.5)
                if (lx >= -15.4 && lx <= -9.4 && ly >= topY + 1.9 && ly <= -5.5) {
                    const inWin1 = lx >= -14.8 && lx <= -12.9 && ly >= topY + 2.2 && ly <= -5.8
                    const inWin2 = lx >= -12.0 && lx <= -10.0 && ly >= topY + 2.2 && ly <= -5.8
                    if (inWin1 || inWin2) {
                        const isCore = ly < -6.3 && ((lx > -14.3 && lx < -13.3) || (lx > -11.6 && lx < -10.5))
                        col = isCore
                            ? P.ghostCore
                            : flicker > 0.85
                              ? P.ghostBright
                              : P.ghostMid
                        pxAlpha = 0.95
                    } else {
                        col = P.shipOutline
                    }
                }

                // Broadside recessed Cannon Gunports emitting faint haunted mist/brass glint
                for (let g = 0; g < gunPorts.length; g++) {
                    const gx = gunPorts[g]
                    if (Math.abs(lx - gx) <= 0.78 && Math.abs(ly - -2.8) <= 0.78) {
                        col =
                            Math.abs(lx - gx) <= 0.42 && Math.abs(ly - -2.8) <= 0.42
                                ? P.shipOutline
                                : P.ghostBright
                    }
                }

                plotShip(pxX, pxY, col, pxAlpha)
            }
        }

        // Raised Poop-Deck Pirate Ship's Wheel Helm (visible near captain at lx = -10.8, ly = -10.4)
        for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2 + t * 0.45
            plotShip(tx(-10.6 + Math.cos(ang) * 1.15, -10.6 + Math.sin(ang) * 1.15), ty(-10.6 + Math.cos(ang) * 1.15, -10.6 + Math.sin(ang) * 1.15), P.ghostBright, 0.85)
        }
        plotShip(tx(-10.6, -10.6), ty(-10.6, -10.6), P.shipGoldBright, 0.95)

        // Projecting Cannon Muzzles
        for (let g = 0; g < gunPorts.length; g++) {
            const gx = gunPorts[g]
            plotShip(tx(gx + 0.65, -2.8), ty(gx + 0.65, -2.8), P.ghostBright, 0.92)
        }

        // Prominent Horned Skull / Sea-Wraith Prow Figurehead + Glowing Eye (lx = 16.0..20.4, ly = -8.6..-3.8)
        for (let ly = -8.4; ly <= -4.0; ly += baseStep) {
            const wMax = ly < -7.2 ? 17.5 : ly < -5.2 ? 20.2 : 19.0 - (ly + 5.2) * 1.2
            for (let lx = 16.2; lx <= wMax; lx += baseStep) {
                const isHornOrJaw = ly < -7.4 || lx > 19.3
                plotShip(tx(lx, ly), ty(lx, ly), isHornOrJaw ? P.ghostCore : P.boneGhost, 0.90)
            }
        }
        plotShip(tx(18.8, -6.5), ty(18.8, -6.5), P.ghostCore, 1.0)

        // Stern Poop-Deck Lantern & Jagged Spiked Rail
        sLine(-16.2, -11.4, -17.4, -14.0, P.ghostHullRim, 0.90)
        plotShip(sternLanternX, sternLanternY - 1, P.ghostHullShadow, 0.92)
        plotShip(sternLanternX, sternLanternY, flicker > 0.84 ? P.ghostCore : P.ghostBright, 1.0)
        plotShip(sternLanternX, sternLanternY + 1, P.lanternGold, 0.95)

        // I. Animated Spectral Jolly Roger Banner (larger Skull & Crossbones + long tattered ghostly tails)
        const drawFlag = (fx0: number, fy0: number, fLen: number, fH: number, isMainJolly: boolean) => {
            for (let dx = 0; dx <= fLen; dx += baseStep) {
                const ff = dx / Math.max(1, fLen)
                const lx = fx0 - dx
                const flapY = Math.sin(ff * 4.8 - t * 6.8 + fx0) * (0.48 + ff * 0.92)
                for (let dy = 0; dy <= fH; dy += baseStep) {
                    const vf = dy / Math.max(1, fH)
                    if (ff > 0.70 && Math.abs(vf - 0.5) < (ff - 0.70) * 1.5) continue
                    const ly = fy0 + dy + flapY
                    let col = ff > 0.76 ? P.ghostBright : P.ghostHullShadow
                    let alpha = ff > 0.76 ? 0.64 : 0.84
                    if (isMainJolly) {
                        const scX = (ff - 0.36) * 2.2
                        const scY = (vf - 0.44) * 2.1
                        const inSkull = Math.hypot(scX, scY) < 0.42
                        const inEye = Math.hypot(Math.abs(scX) - 0.16, scY + 0.05) < 0.11
                        const inCross = (Math.abs(scX - scY) < 0.11 || Math.abs(scX + scY) < 0.11) && Math.abs(scX) < 0.55
                        if (inEye) {
                            col = P.shipOutline
                        } else if (inSkull || inCross) {
                            col = P.ghostCore
                            alpha = 0.94
                        } else if (vf < 0.12 || vf > 0.88) {
                            col = P.ghostMid
                        }
                    } else {
                        col = ff < 0.35 ? P.ghostBright : P.ghostMist
                    }
                    plotShip(tx(lx, ly), ty(lx, ly), col, alpha)
                }
            }
        }
        drawFlag(-1.5, -34.2, 9.2, 4.8, true)
        drawFlag(9.5, -26.0, 5.4, 1.9, false)
        drawFlag(-11.5, -26.2, 5.0, 1.8, false)

        // J. Hovering Translucent Ghost Pirate Captain (Tricorn Hat, Wispy Fading Cloak, Glowing Eyes & Lantern Staff) + Crew Spirit
        for (let ly = -15.6; ly <= -10.8; ly += baseStep) {
            const hf = (ly + 15.6) / 4.8
            const halfCapW = ly < -14.4 ? 1.95 : ly < -13.3 ? 0.82 : 1.05 + hf * 0.65
            for (let lx = -12.9 - halfCapW; lx <= -12.9 + halfCapW; lx += baseStep) {
                // Fading ragged bottom cloak hem so the Captain visibly hovers like a ghost!
                if (hf > 0.75 && Math.sin(lx * 4.5 + t * 4.0) > 0.15) continue
                const isTricornRim = ly < -14.3 && ly > -14.9
                const col = isTricornRim ? P.ghostBright : hf > 0.72 ? P.ghostMid : P.ghostMist
                plotShip(tx(lx, ly), ty(lx, ly), col, 0.78 - hf * 0.24)
            }
        }
        plotShip(tx(-12.3, -13.9), ty(-12.3, -13.9), P.ghostCore, 1.0) // Glowing cyan captain eye
        sLine(-12.0, -12.5, -10.2, -14.8, P.ghostBright, 0.85) // Raised spectral cutlass/lantern staff
        plotShip(tx(-10.2, -15.0), ty(-10.2, -15.0), P.ghostCore, 1.0)

        // Floating translucent Ghost Sailor near forecastle
        for (let ly = -10.8; ly <= -8.2; ly += baseStep) {
            for (let lx = 11.4; lx <= 12.6; lx += baseStep) {
                plotShip(tx(lx, ly), ty(lx, ly), ly < -10.0 ? P.ghostBright : P.ghostMist, 0.68)
            }
        }
        plotShip(tx(12.2, -10.1), ty(12.2, -10.1), P.ghostCore, 1.0)

        // K. Single-Pass Ghost Ship Composite (eliminates diagonal alpha stacking & scanline artifacts)
        const breath = 0.94 + 0.06 * Math.sin(t * 2.2)
        const phaseFade = phaseEnv > 0.02 ? 1 - phaseEnv * 0.40 : 1.0
        const ghostFade = shipVis * breath * phaseFade
        const echoLagX = -shipDir * Math.max(2, Math.round(2.4 * shipScale))
        const echoAlpha = (0.18 + phaseEnv * 0.20 + appFog * 0.14) * ghostFade

        if (echoAlpha > 0.03) {
            for (let ly = 0; ly < bufH; ly++) {
                for (let lx = 0; lx < bufW; lx++) {
                    const srcIdx = ly * bufW + lx
                    if (shipAlphaBuf[srcIdx] < 0.45) continue
                    const dstLocalX = lx + echoLagX
                    if (dstLocalX >= 0 && dstLocalX < bufW && shipAlphaBuf[ly * bufW + dstLocalX] > 0.1) continue
                    blendPx(bufLeft + dstLocalX, bufTop + ly, P.ghostMid, echoAlpha)
                }
            }
        }

        for (let ly = 0; ly < bufH; ly++) {
            const py = bufTop + ly
            const heightFrac = ly / Math.max(1, bufH - 1)
            for (let lx = 0; lx < bufW; lx++) {
                const idx = ly * bufW + lx
                const a = shipAlphaBuf[idx]
                if (a <= 0.01) continue
                const px = bufLeft + lx
                const outA = a * ghostFade
                let outCol = shipColBuf[idx]
                if (appFog > 0.04) {
                    const bayer = BAYER[(px & 1) + ((py & 1) << 1)]
                    const mistThreshold = Math.max(0, Math.min(1, shipVis * 1.18 - (1 - heightFrac) * 0.22))
                    if (mistThreshold + (bayer - 0.5) * 0.34 < 0.26) continue
                    outCol = mixPacked(outCol, P.ghostBright, appFog * 0.42)
                } else if (phaseEnv > 0.04) {
                    outCol = mixPacked(outCol, P.ghostBright, phaseEnv * 0.32)
                }
                if (outA >= 0.99) plot(px, py, outCol)
                else if (outA > 0.02) blendPx(px, py, outCol, outA)
            }
        }

        // L. St. Elmo's Fire spirit flames & Broadside Muzzle Flashes drawn crisply atop composited masts & hull
        drawAuraFlameTongue(tx(-1.5, -34.4), ty(-1.5, -34.4), 5.2, 1.1)
        drawAuraFlameTongue(tx(9.5, -26.2), ty(9.5, -26.2), 4.0, 2.3)
        drawAuraFlameTongue(tx(-11.5, -26.4), ty(-11.5, -26.4), 3.6, 3.5)
        drawAuraFlameTongue(tx(24.6, -12.8), ty(24.6, -12.8), 4.2, 4.7)
        drawAuraFlameTongue(tx(19.6, -5.8), ty(19.6, -5.8), 3.6, 5.9)
        if (life.shipRecoilFlash > 0.08) {
            for (let g = 0; g < gunPorts.length; g++) {
                if (((g + life.nightEncounterShotMask) & 1) !== 0) continue
                const gx = gunPorts[g]
                const rf = life.shipRecoilFlash * shipVis
                const mx = tx(gx + 1.5, -2.9)
                const my = ty(gx + 1.5, -2.9)
                blendPx(mx, my, P.ghostCore, rf)
                blendPx(mx + shipDir, my - 1, P.lanternGold, rf * 0.9)
                blendPx(mx + shipDir * 2, my, P.ghostBright, rf * 0.75)
            }
        }
    }

    const drawShipProjectilesAndCommunion = () => {
        // 1. Ectoplasmic ghost wisps drifting off sails & waterline
        for (let i = 0; i < life.shipWisps.length; i++) {
            const w = life.shipWisps[i]
            const u = Math.max(0, Math.min(1, w.age / Math.max(0.1, w.life)))
            const fade = Math.sin(u * Math.PI)
            const wx = Math.round(w.x)
            const wy = Math.round(w.y)
            const col = w.tint === 0 ? P.ghostCore : w.tint === 1 ? P.ghostBright : P.bioBright
            blendPx(wx, wy, col, fade * 0.85)
            if (w.tint === 0 && u < 0.65) {
                blendPx(wx, wy + 1, P.ghostMid, fade * 0.5)
            }
        }

        // 2. Phantom Broadside Cannonballs & Mid-Air Impact Shatters
        for (let i = 0; i < life.shipShots.length; i++) {
            const sh = life.shipShots[i]
            const cx = Math.round(sh.x)
            const cy = Math.round(sh.y)
            if (sh.shattered) {
                const eu = Math.max(0, Math.min(1, sh.explodeAge / 0.48))
                if (eu < 1) {
                    const rad = 1 + eu * (4.5 * shipScale)
                    const ef = 1 - eu
                    for (let a = 0; a < 8; a++) {
                        const ang = (a / 8) * Math.PI * 2 + eu * 1.8
                        const sx = Math.round(cx + Math.cos(ang) * rad)
                        const sy = Math.round(cy + Math.sin(ang) * rad)
                        blendPx(sx, sy, a % 2 === 0 ? P.ghostCore : P.lanternGold, ef * 0.92)
                    }
                    blendPx(cx, cy, P.whaleEye, ef * 0.85)
                }
            } else {
                const tailX = Math.round(sh.x - sh.vx * 0.032)
                const tailY = Math.round(sh.y - sh.vy * 0.032)
                const tail2X = Math.round(sh.x - sh.vx * 0.062)
                const tail2Y = Math.round(sh.y - sh.vy * 0.062)
                blendPx(tail2X, tail2Y, sh.isSpectral ? P.ghostDeep : P.shipGoldDark, 0.55)
                blendPx(tailX, tailY, sh.isSpectral ? P.ghostBright : P.lanternWarm, 0.82)
                plot(cx, cy, sh.isSpectral ? P.ghostCore : P.lanternCore)
                plot(cx + 1, cy, sh.isSpectral ? P.ghostBright : P.lanternGold)
                plot(cx, cy + 1, sh.isSpectral ? P.ghostMid : P.lanternWarm)
            }
        }

        // 3. Spectral Salute / Abyssal Communion resonance filaments between figurehead lantern & Leviathan crystal horn
        if (life.shipPresence !== "absent" && life.nightEncounterActive && life.nightEncounterKind === "spectral_salute") {
            const eu = Math.max(0, Math.min(1, life.nightEncounterAge / Math.max(0.5, life.nightEncounterDur)))
            if (eu > 0.20 && eu < 0.85) {
                const resFade = Math.sin(((eu - 0.20) / 0.65) * Math.PI)
                const { wxBase, wyBase, whaleScale } = getLeviathanMetrics(
                    artW,
                    artH,
                    waterTop,
                    life.whaleNormX,
                    life.whaleNormY,
                    life.whaleDir
                )
                const ax0 = bx + shipDir * Math.round(23 * shipScale)
                const ay0 = by - Math.round(10 * shipScale)
                const ax1 = wxBase + life.whaleDir * Math.round(6 * whaleScale)
                const ay1 = wyBase - Math.round(10 * whaleScale)
                const segs = 14
                for (let s = 0; s <= segs; s++) {
                    const sf = s / segs
                    const waveY = Math.sin(sf * Math.PI * 2 - t * 6.5) * (2.6 * resFade) - Math.sin(sf * Math.PI) * 5.0
                    const pxX = Math.round(ax0 + (ax1 - ax0) * sf)
                    const pxY = Math.round(ay0 + (ay1 - ay0) * sf + waveY)
                    const col = s % 3 === 0 ? P.ghostCore : s % 2 === 0 ? P.whaleCrystalCore : P.ghostBright
                    blendPx(pxX, pxY, col, Math.sin(sf * Math.PI) * resFade * 0.88)
                }
            }
        }
    }

    const depthLeviathan = getLeviathanMetrics(artW, artH, waterTop, life.whaleNormX, life.whaleNormY, life.whaleDir)
    if (depthLeviathan.wyBase > by) {
        drawPhantomShipLayer()
        drawLeviathanLayer()
    } else {
        drawLeviathanLayer()
        drawPhantomShipLayer()
    }
    drawShipProjectilesAndCommunion()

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
    outline: pack("#060002"),
    abyssBlack: pack("#0B0106"),
    chitinDark: pack("#140107"),
    bodyDeep: pack("#1F0208"),
    webbingDark: pack("#28030B"),
    bodyDark: pack("#390510"),
    webbingMid: pack("#480715"),
    bodyMid: pack("#5C0B1B"),
    chitinEdge: pack("#6F1025"),
    bodyLight: pack("#8A1329"),
    chitinShine: pack("#9E1630"),
    bodyRim: pack("#BE1E3E"),
    bodySpot: pack("#DC2626"),
    chromaSpot: pack("#E11D48"),
    veinGlow: pack("#F43F5E"),
    wetHighlight: pack("#FB7185"),
    sucker: pack("#FCA5A5"),
    suckerDim: pack("#9F1239"),
    suckerPit: pack("#2A030B"),
    suckerHook: pack("#FDE68A"),
    beakDark: pack("#0E0205"),
    beakEdge: pack("#D6C3AA"),
    eyeSocket: pack("#0A0002"),
    eyeSlit: pack("#030001"),
    eyeGlow: pack("#EF4444"),
    eyeIris: pack("#F97316"),
    eyeBright: pack("#FEF08A"),
    boneLight: pack("#EAD8BE"),
    ivoryTip: pack("#FFF7EA"),
    barnacleMid: pack("#BDA088"),
    boneDark: pack("#8F6D59"),
    foamDark: pack("#881337"),
    foamMid: pack("#E11D48"),
    foamLight: pack("#FDA4AF"),
    bubbleShine: pack("#FFF1F2"),
    reflDark: pack("#120105"),
    reflMid: pack("#340610"),
}

const KRAKEN_SEQUENCE: ReadonlyArray<{ mode: KrakenMode; dur: number }> = [
    { mode: "peek", dur: 4.2 },
    { mode: "idle", dur: 5.5 },
    { mode: "tentacles", dur: 5.4 },
    { mode: "idle", dur: 4.5 },
    { mode: "roar", dur: 4.8 },
    { mode: "idle", dur: 4.5 },
    { mode: "slam", dur: 4.0 },
    { mode: "rise", dur: 6.0 },
    { mode: "lurk", dur: 5.2 },
]

function easeOutCubic(x: number): number {
    const t = Math.max(0, Math.min(1, x))
    return 1 - Math.pow(1 - t, 3)
}

function smoothstep01(x: number): number {
    const t = Math.max(0, Math.min(1, x))
    return t * t * (3 - 2 * t)
}

function createInitialKrakenPose(): KrakenPose {
    return {
        headVis: 0,
        headOffX: 0,
        roar: 0,
        lOuterH: 0,
        lOuterDx: -25,
        lMidH: 0,
        lMidDx: -19,
        lMidThick: 1,
        cArmH: 0,
        rMidH: 0,
        rMidDx: 19,
        rMidThick: 1,
        rOuterH: 0,
        rOuterDx: 25,
        jawArmH: 0,
        lurkShadow: 0,
    }
}

function startKrakenFigureEncounter(life: SkyLifeState, scene: Scene, forcedKind?: EncounterKind) {
    const candidates = ENCOUNTER_KINDS.filter((k) => k !== life.lastEncounterKind)
    const kind =
        forcedKind ??
        (life.lastEncounterKind === null
            ? "abyssal_scythe"
            : candidates[Math.floor(Math.random() * candidates.length)])
    life.encounterActive = true
    life.encounterKind = kind
    life.lastEncounterKind = kind
    life.encounterAge = 0
    life.encounterDur =
        kind === "abyssal_cataclysm"
            ? 11.2
            : kind === "gate_barrage"
              ? 10.8
              : kind === "abyssal_scythe"
                ? 10.4
                : kind === "abyssal_duel"
                  ? 10.2
                  : kind === "kraken_ambush"
                    ? 10.0
                    : kind === "tense_standoff"
                      ? 9.4
                      : 9.4
    life.encounterRetreatBubbleDone = false
    life.encounterImpactDone = false
    life.encounterDodgeStage = 0
    life.encounterSmokeAcc = 0
    life.warpBlinks = []
    life.screenShakeAmp = 0

    const padX = kind === "gate_barrage" ? 32 : kind === "abyssal_scythe" ? 28 : 24
    const clampedX = Math.max(padX, Math.min(scene.artW - padX, life.flyerX))
    const clampedY =
        kind === "gate_barrage"
            ? Math.max(28, Math.min(scene.hzTop - 22, life.flyerY))
            : kind === "abyssal_scythe"
              ? Math.max(20, Math.min(scene.hzTop - 20, life.flyerY))
              : Math.max(18, Math.min(scene.hzTop - 20, life.flyerY))
    life.encounterOriginX = clampedX
    life.encounterOriginY = clampedY
    life.encounterDashDir = clampedX >= scene.artW * 0.5 ? -1 : 1

    life.flyerPhase = "hover"
    life.flyerAge = 0
    life.flyerDur = life.encounterDur + 0.8
    life.flyerStartX = life.flyerX
    life.flyerStartY = life.flyerY
    life.flyerTargetX = clampedX
    life.flyerTargetY = clampedY
    spawnKrakenBubbleBurst(life, scene.artW, scene.artH, scene.waterTop, kind === "kraken_ambush" ? 8 : 11, true)
}

function stepKrakenPose(life: SkyLifeState, dt: number, t: number) {
    const p = life.krakenPose
    const breath = 0.5 + 0.5 * Math.sin(t * 1.45)

    let targetHead = 0
    let targetOffX = 0
    let targetRoar = 0
    let targetLOuterH = 0
    let targetLOuterDx = -25
    let targetLMidH = 0
    let targetLMidDx = -19
    let targetLMidThick = 1
    let targetCArmH = 0
    let targetRMidH = 0
    let targetRMidDx = 19
    let targetRMidThick = 1
    let targetROuterH = 0
    let targetROuterDx = 25
    let targetJawArmH = 0
    let targetShadow = 0
    let slamStrikeFast = false

    if (life.encounterActive) {
        const eu = Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
        const kind = life.encounterKind

        if (kind === "abyssal_duel") {
            const rise = eu < 0.14 ? easeOutCubic(eu / 0.14) : eu > 0.84 ? Math.max(0, 1 - smoothstep01((eu - 0.84) / 0.16)) : 1
            targetHead = rise * (eu < 0.50 ? 0.92 : 0.82)
            targetRoar =
                eu >= 0.12 && eu < 0.30
                    ? Math.sin(((eu - 0.12) / 0.18) * Math.PI) * 0.88
                    : eu >= 0.42 && eu < 0.56
                      ? Math.sin(((eu - 0.42) / 0.14) * Math.PI) * 0.65
                      : 0
            const whipL = eu >= 0.16 && eu < 0.48 ? Math.sin(((eu - 0.16) / 0.32) * Math.PI) : 0
            const parryGuard = eu >= 0.48 && eu < 0.82 ? smoothstep01(Math.min(1, (eu - 0.48) / 0.10)) : 0
            const lanceHitShake =
                (eu >= 0.30 && eu < 0.35) ||
                (eu >= 0.40 && eu < 0.45) ||
                (eu >= 0.53 && eu < 0.57) ||
                (eu >= 0.59 && eu < 0.63) ||
                (eu >= 0.65 && eu < 0.69) ||
                (eu >= 0.71 && eu < 0.75) ||
                (eu >= 0.77 && eu < 0.82)
                    ? Math.sin(t * 48) * 2.1
                    : 0
            targetOffX = lanceHitShake
            targetLOuterH = rise * (24 + whipL * 16 + parryGuard * 12)
            targetLOuterDx = -25 + parryGuard * 5
            targetROuterH = rise * (24 + whipL * 15 + parryGuard * 12)
            targetROuterDx = 25 - parryGuard * 5
            targetLMidH = rise * (12 + whipL * 26 + parryGuard * 14)
            targetLMidDx = -19 + whipL * 5
            targetLMidThick = 1 + whipL
            targetRMidH = rise * (12 + whipL * 24 + parryGuard * 14)
            targetRMidDx = 19 - whipL * 5
            targetRMidThick = 1 + whipL * 0.9
            targetCArmH = parryGuard * 22
            targetJawArmH = rise * 7
            targetShadow = eu >= 0.84 ? smoothstep01((eu - 0.84) / 0.15) * 0.9 : 0
        } else if (kind === "kraken_ambush") {
            if (eu < 0.12) {
                targetHead = 0.40 + breath * 0.04
                targetLMidH = 11
                targetRMidH = 11
                targetShadow = 0.42
            } else if (eu < 0.30) {
                // Kraken erupts upward trying to crush Sovereign's dive spot (hits afterimage decoy after eu=0.235!)
                slamStrikeFast = true
                const surge = easeOutCubic(Math.min(1, (eu - 0.12) / 0.13))
                targetHead = 0.40 + surge * 0.58
                targetOffX = Math.sin(t * 36) * surge * 1.6
                targetLOuterH = surge * 40
                targetLOuterDx = -25
                targetROuterH = surge * 40
                targetROuterDx = 25
                targetLMidH = 11 + surge * 30
                targetLMidThick = 1 + surge
                targetRMidH = 11 + surge * 30
                targetRMidThick = 1 + surge
                targetCArmH = surge * 26
                targetRoar = eu >= 0.20 ? ((eu - 0.20) / 0.10) * 0.78 : 0
            } else if (eu < 0.52) {
                // Realizing it crushed an empty shadow decoy, Kraken whips skyward after Sovereign's teleport flank before getting dodged again!
                slamStrikeFast = eu >= 0.42
                targetHead = 0.98
                targetOffX = eu >= 0.27 && eu < 0.34 ? Math.sin(t * 42) * 1.4 : 0
                targetRoar = eu < 0.48 ? 0.52 + Math.sin(((eu - 0.30) / 0.18) * Math.PI) * 0.42 : 0
                const splay = targetRoar * 4.5
                targetLOuterH = 40
                targetLOuterDx = -24 - splay
                targetROuterH = 40
                targetROuterDx = 24 + splay
                targetLMidH = 22 + Math.sin(t * 5.2) * 5
                targetRMidH = 22 + Math.cos(t * 5.2) * 5
                targetLMidThick = 1.85
                targetRMidThick = 1.85
                targetCArmH = 24
                targetJawArmH = 11
            } else if (eu < 0.78) {
                // Sovereign counter-dives from overhead teleport rift — twin guard tentacles severed at eu=0.60!
                const flinchU = Math.max(0, (eu - 0.58) / 0.20)
                targetHead = 0.98 - smoothstep01(flinchU) * 0.58
                targetOffX = eu >= 0.58 ? Math.sin(t * 48) * (1 - flinchU) * 3.0 : 0
                targetRoar = 0
                targetLOuterH = 38 * (1 - flinchU * 0.78)
                targetROuterH = 38 * (1 - flinchU * 0.78)
                targetLMidH = 18 * (1 - flinchU * 0.82)
                targetRMidH = 18 * (1 - flinchU * 0.82)
                targetJawArmH = 9 * (1 - flinchU)
            } else {
                const sink = smoothstep01((eu - 0.78) / 0.20)
                targetHead = 0.40 * (1 - sink)
                targetShadow = sink * 0.94
            }
        } else if (kind === "tense_standoff") {
            const rise = eu < 0.18 ? easeOutCubic(eu / 0.18) : eu > 0.82 ? Math.max(0, 1 - smoothstep01((eu - 0.82) / 0.16)) : 1
            const surgeWave = eu >= 0.22 && eu < 0.76 ? Math.sin(t * 5.2) : Math.sin(t * 2.2)
            const pressurePush = eu >= 0.64 && eu < 0.78 ? Math.sin(((eu - 0.64) / 0.14) * Math.PI) : 0
            targetHead = rise * (0.94 - pressurePush * 0.18 + surgeWave * 0.03)
            targetOffX = eu >= 0.36 && eu < 0.74 ? Math.sin(t * 36) * 0.9 : 0
            targetRoar = eu >= 0.34 && eu < 0.66 ? 0.35 + Math.sin(t * 14) * 0.12 : 0
            targetLOuterH = rise * (36 + surgeWave * 4)
            targetLOuterDx = -26 - pressurePush * 4
            targetROuterH = rise * (36 - surgeWave * 4)
            targetROuterDx = 26 + pressurePush * 4
            targetLMidH = rise * (20 + surgeWave * 3)
            targetRMidH = rise * (20 - surgeWave * 3)
            targetLMidThick = 1.6
            targetRMidThick = 1.6
            targetCArmH = rise * 26
            targetJawArmH = rise * 9
            targetShadow = eu >= 0.82 ? smoothstep01((eu - 0.82) / 0.15) * 0.88 : 0
        } else if (kind === "abyssal_cataclysm") {
            // Maximum colossal height + sustained roaring beam struggle -> brutal blast recoil!
            const rise = eu < 0.16 ? easeOutCubic(eu / 0.16) : eu > 0.86 ? Math.max(0, 1 - smoothstep01((eu - 0.86) / 0.14)) : 1
            const hitPush = eu >= 0.64 && eu < 0.86 ? smoothstep01(Math.min(1, (eu - 0.64) / 0.10)) : 0
            targetHead = rise * (1.0 - hitPush * 0.48)
            targetOffX =
                eu >= 0.24 && eu < 0.64
                    ? Math.sin(t * 42) * 0.85
                    : eu >= 0.64 && eu < 0.84
                      ? Math.sin(t * 52) * (1 - (eu - 0.64) / 0.20) * 3.0
                      : 0
            targetRoar =
                eu >= 0.16 && eu < 0.64
                    ? Math.min(1, 0.78 + Math.sin(t * 22) * 0.22) * Math.min(1, (eu - 0.16) / 0.08)
                    : 0
            const splay = targetRoar * 5 + hitPush * 6
            targetLOuterH = rise * (42 - hitPush * 20)
            targetLOuterDx = -26 - splay
            targetROuterH = rise * (42 - hitPush * 20)
            targetROuterDx = 26 + splay
            targetLMidH = rise * (24 - hitPush * 12)
            targetLMidDx = -19 + (1 - hitPush) * 4
            targetLMidThick = 1.9
            targetRMidH = rise * (24 - hitPush * 12)
            targetRMidDx = 19 - (1 - hitPush) * 4
            targetRMidThick = 1.9
            targetJawArmH = rise * (12 * (1 - hitPush * 0.6))
            targetShadow = eu >= 0.84 ? smoothstep01((eu - 0.84) / 0.14) * 0.94 : 0
        } else if (kind === "gate_barrage") {
            // Kraken rises, roars & raises defensive wall of tentacles -> battered by sword salvo -> crushed by Grand Greatsword!
            const rise = eu < 0.15 ? easeOutCubic(eu / 0.15) : eu > 0.86 ? Math.max(0, 1 - smoothstep01((eu - 0.86) / 0.14)) : 1
            const grandHit = eu >= 0.77 && eu < 0.90 ? smoothstep01(Math.min(1, (eu - 0.77) / 0.08)) : 0
            const barrageFlankDip = eu >= 0.44 && eu < 0.77 ? ((eu - 0.44) / 0.33) * 0.14 : 0
            const barrageHitWindow = eu >= 0.44 && eu < 0.76 && Math.sin(eu * 125) > -0.2
            targetHead = rise * (0.94 - barrageFlankDip - grandHit * 0.56)
            targetOffX =
                eu >= 0.77 && eu < 0.88
                    ? Math.sin(t * 54) * (1 - (eu - 0.77) / 0.11) * 3.2
                    : barrageHitWindow
                      ? Math.sin(t * 46) * 2.1
                      : 0
            targetRoar =
                eu >= 0.08 && eu < 0.24
                    ? Math.sin(((eu - 0.08) / 0.16) * Math.PI) * 0.86
                    : eu >= 0.50 && eu < 0.72
                      ? 0.44 + Math.sin(t * 18) * 0.14
                      : 0
            const guardWall = eu >= 0.26 && eu < 0.78 ? smoothstep01(Math.min(1, (eu - 0.26) / 0.12)) : 0
            const smashDrop = grandHit * 22
            targetLOuterH = rise * Math.max(4, 28 + guardWall * 12 - smashDrop)
            targetLOuterDx = -26 + guardWall * 4 - grandHit * 6
            targetROuterH = rise * Math.max(4, 28 + guardWall * 12 - smashDrop)
            targetROuterDx = 26 - guardWall * 4 + grandHit * 6
            targetLMidH = rise * Math.max(4, 18 + guardWall * 16 - smashDrop * 0.8)
            targetLMidDx = -19 + guardWall * 5
            targetLMidThick = 1.6
            targetRMidH = rise * Math.max(4, 18 + guardWall * 16 - smashDrop * 0.8)
            targetRMidDx = 19 - guardWall * 5
            targetRMidThick = 1.6
            targetCArmH = rise * Math.max(0, guardWall * 28 - grandHit * 24)
            targetJawArmH = rise * (11 * (1 - grandHit * 0.7))
            targetShadow = eu >= 0.83 ? smoothstep01((eu - 0.83) / 0.15) * 0.94 : 0
        } else if (kind === "abyssal_scythe") {
            // Kraken rises aggressively with roaring guard tentacles -> brutally cleaved down by Abyssal Scythe plunge!
            const rise = eu < 0.15 ? easeOutCubic(eu / 0.15) : eu > 0.85 ? Math.max(0, 1 - smoothstep01((eu - 0.85) / 0.15)) : 1
            const scytheHit = eu >= 0.54 && eu < 0.88 ? smoothstep01(Math.min(1, (eu - 0.54) / 0.08)) : 0
            slamStrikeFast = eu >= 0.54 && eu < 0.66
            targetHead = rise * (0.95 - scytheHit * 0.58)
            targetOffX =
                eu >= 0.54 && eu < 0.82
                    ? Math.sin(t * 56) * (1 - (eu - 0.54) / 0.28) * 3.4 - life.encounterDashDir * scytheHit * 2.5
                    : 0
            targetRoar =
                eu >= 0.08 && eu < 0.28
                    ? Math.sin(((eu - 0.08) / 0.20) * Math.PI) * 0.88
                    : eu >= 0.36 && eu < 0.52
                      ? 0.48 + Math.sin(t * 20) * 0.16
                      : 0
            const guardWall = eu >= 0.16 && eu < 0.54 ? smoothstep01(Math.min(1, (eu - 0.16) / 0.12)) : 0
            const smashDrop = scytheHit * 24
            targetLOuterH = rise * Math.max(4, 28 + guardWall * 14 - smashDrop)
            targetLOuterDx = -25 + guardWall * 4 - scytheHit * 6
            targetROuterH = rise * Math.max(4, 28 + guardWall * 14 - smashDrop)
            targetROuterDx = 25 - guardWall * 4 + scytheHit * 6
            targetLMidH = rise * Math.max(4, 18 + guardWall * 18 - smashDrop * 0.85)
            targetLMidDx = -19 + guardWall * 5
            targetLMidThick = 1.7
            targetRMidH = rise * Math.max(4, 18 + guardWall * 18 - smashDrop * 0.85)
            targetRMidDx = 19 - guardWall * 5
            targetRMidThick = 1.7
            targetCArmH = rise * Math.max(0, guardWall * 26 - scytheHit * 24)
            targetJawArmH = rise * (11 * (1 - scytheHit * 0.72))
            targetShadow = eu >= 0.82 ? smoothstep01((eu - 0.82) / 0.16) * 0.94 : 0
        } else {
            // tentacle_snare: twin pincer constriction -> double sever recoil!
            const recoilTremor = eu >= 0.48 && eu < 0.78 ? (1 - (eu - 0.48) / 0.30) * 2.6 : 0
            if (eu < 0.48) {
                targetHead = 0.86
            } else if (eu < 0.68) {
                targetHead = 0.86 - smoothstep01((eu - 0.48) / 0.20) * 0.44
            } else if (eu < 0.88) {
                targetHead = 0.42 * (1 - smoothstep01((eu - 0.68) / 0.20))
            } else {
                targetHead = 0
            }
            targetOffX = recoilTremor > 0 ? Math.sin(t * 38) * recoilTremor * 0.85 : 0
            targetRoar = eu >= 0.12 && eu < 0.34 ? Math.sin(((eu - 0.12) / 0.22) * Math.PI) * 0.78 : 0
            const flankEnv =
                eu < 0.20
                    ? easeOutCubic(eu / 0.20)
                    : eu >= 0.50
                      ? Math.max(0, 1 - smoothstep01((eu - 0.50) / 0.28))
                      : 1
            targetLOuterH = flankEnv * 38
            targetLOuterDx = -24
            targetROuterH = flankEnv * 38
            targetROuterDx = 24
            targetLMidH = flankEnv * 24
            targetRMidH = flankEnv * 24
            targetCArmH = flankEnv * 26
            targetJawArmH = flankEnv * 10
            targetShadow = eu >= 0.80 ? smoothstep01((eu - 0.80) / 0.14) * 0.92 : 0
        }
    } else {
        const mode = life.krakenMode
        const u = Math.max(0, Math.min(1, life.krakenAge / Math.max(0.5, life.krakenDur)))
        const staggerEnv = (delay: number, holdEnd: number) => {
            const lu = Math.max(0, Math.min(1, (u - delay) / Math.max(0.2, holdEnd - delay)))
            return lu < 0.28 ? easeOutCubic(lu / 0.28) : lu > 0.70 ? smoothstep01((1 - lu) / 0.30) : 1
        }

        if (mode === "peek") {
            const rise = easeOutCubic(Math.min(1, u / 0.34))
            const diveAlert = life.flyerPhase === "dive" && life.flyerY > life.hzTop * 0.50 ? 6 : 0
            targetHead = rise * (0.67 + breath * 0.04)
            targetLOuterH = rise * (7.5 + (1 - breath) * 3.2 + diveAlert * 0.8)
            targetLOuterDx = -25
            targetLMidH = rise * (11.5 + breath * 2.5 + diveAlert)
            targetRMidH = rise * (10.5 + (1 - breath) * 2.5 + diveAlert)
            targetROuterH = rise * (7.5 + breath * 3.2 + diveAlert * 0.8)
            targetROuterDx = 25
            targetJawArmH = rise * (4.5 + diveAlert * 0.4)
        } else if (mode === "idle") {
            const diveAlert = life.flyerPhase === "dive" && life.flyerY > life.hzTop * 0.50 ? 6.5 : 0
            targetHead = 0.66 + breath * 0.05 + (diveAlert > 0 ? 0.08 : 0)
            targetLOuterH = 7.5 + (1 - breath) * 3.0 + diveAlert * 0.85
            targetLOuterDx = -25
            targetLMidH = 11 + breath * 2.5 + diveAlert
            targetRMidH = 10 + (1 - breath) * 2.5 + diveAlert
            targetROuterH = 7.5 + breath * 3.0 + diveAlert * 0.85
            targetROuterDx = 25
            targetJawArmH = 4 + diveAlert * 0.45
        } else if (mode === "tentacles") {
            const hunchEnv = u < 0.20 ? smoothstep01(u / 0.20) : u > 0.78 ? smoothstep01((1 - u) / 0.22) : 1
            targetHead = 0.67 - hunchEnv * 0.11
            const eLO = staggerEnv(0.06, 0.94)
            const eLM = staggerEnv(0.0, 0.96)
            const eC = staggerEnv(0.12, 0.90)
            const eRM = staggerEnv(0.04, 0.98)
            const eRO = staggerEnv(0.14, 0.92)
            targetLOuterH = eLO * 32
            targetLOuterDx = -26
            targetLMidH = 11 + eLM * 28
            targetLMidDx = -19 + eLM * 5
            targetLMidThick = 1 + eLM
            targetCArmH = eC * 37
            targetRMidH = 11 + eRM * 30
            targetRMidDx = 19 - eRM * 5
            targetRMidThick = 1 + eRM
            targetROuterH = eRO * 31
            targetROuterDx = 26
            targetJawArmH = hunchEnv * 11.5
        } else if (mode === "roar") {
            const surgeEnv = u < 0.20 ? smoothstep01(u / 0.20) : u > 0.78 ? smoothstep01((1 - u) / 0.22) : 1
            targetRoar =
                u < 0.16
                    ? 0
                    : u < 0.25
                      ? easeOutCubic((u - 0.16) / 0.09)
                      : u < 0.70
                        ? 0.90 + Math.sin((u - 0.25) * Math.PI * 6) * 0.10
                        : u < 0.80
                          ? 1 - smoothstep01((u - 0.70) / 0.10)
                          : 0
            targetHead = 0.67 + surgeEnv * 0.27
            const splay = targetRoar * 4
            targetLOuterH = surgeEnv * 36
            targetLOuterDx = -23 - splay
            targetROuterH = surgeEnv * 36
            targetROuterDx = 23 + splay
            targetLMidH = 11 + surgeEnv * 15
            targetLMidDx = -19 + surgeEnv * 5
            targetLMidThick = 1 + surgeEnv * 0.85
            targetRMidH = 11 + surgeEnv * 15
            targetRMidDx = 19 - surgeEnv * 5
            targetRMidThick = 1 + surgeEnv * 0.85
            targetCArmH = surgeEnv * 28
            targetJawArmH = surgeEnv * 11
        } else if (mode === "slam") {
            // Cascading 5-tentacle Crushing Wave Slam: left pair crashes first, center & right pair follow immediately!
            const windEnv = u < 0.24 ? smoothstep01(u / 0.24) : u > 0.78 ? smoothstep01((1 - u) / 0.22) : 1
            targetHead = 0.67 + windEnv * 0.10
            targetOffX = u < 0.50 ? windEnv * 4 : -windEnv * 4
            targetJawArmH = windEnv * 9.5

            // Beat 1: Left Mid & Left Outer surge and slam (0.0..0.72)
            if (u < 0.36) {
                const rearU = easeOutCubic(u / 0.36)
                targetLOuterH = 8 + rearU * 35
                targetLOuterDx = -25 + rearU * 4
                targetLMidH = 11 + rearU * 33
                targetLMidDx = -19 + rearU * 5
                targetLMidThick = 1 + rearU
            } else if (u < 0.43) {
                targetLOuterH = 43
                targetLOuterDx = -21
                targetLMidH = 44
                targetLMidDx = -14
                targetLMidThick = 2
            } else if (u < 0.53) {
                slamStrikeFast = true
                const whipU = (u - 0.43) / 0.10
                targetLOuterH = Math.max(0, 43 * (1 - whipU * whipU))
                targetLOuterDx = -21 - whipU * 6
                targetLMidH = Math.max(0, 44 * (1 - whipU * whipU))
                targetLMidDx = -14 - whipU * 6
                targetLMidThick = 2
            } else if (u < 0.72) {
                slamStrikeFast = true
                targetLOuterH = 0
                targetLOuterDx = -27
                targetLMidH = 0
                targetLMidDx = -20
                targetLMidThick = 1.4
            } else {
                const recU = smoothstep01((u - 0.72) / 0.28)
                targetLOuterH = recU * 7.5
                targetLOuterDx = -27 + recU * 2
                targetLMidH = recU * 11
                targetLMidDx = -20 + recU * 1
                targetLMidThick = 1.4 - recU * 0.4
            }

            // Beat 2: Center Arm, Right Mid & Right Outer surge and smash down cleanly (0.08..0.82)
            if (u < 0.08) {
                targetCArmH = 0
                targetRMidH = 11
                targetRMidDx = 19
                targetRMidThick = 1
                targetROuterH = 8
                targetROuterDx = 25
            } else if (u < 0.46) {
                const rear2 = easeOutCubic((u - 0.08) / 0.38)
                targetCArmH = rear2 * 39
                targetRMidH = 11 + rear2 * 32
                targetRMidDx = 19 - rear2 * 5
                targetRMidThick = 1 + rear2
                targetROuterH = 8 + rear2 * 35
                targetROuterDx = 25 - rear2 * 4
            } else if (u < 0.53) {
                targetCArmH = 39
                targetRMidH = 43
                targetRMidDx = 14
                targetRMidThick = 2
                targetROuterH = 43
                targetROuterDx = 21
            } else if (u < 0.63) {
                slamStrikeFast = true
                const whip2 = (u - 0.53) / 0.10
                targetCArmH = Math.max(0, 39 * (1 - whip2 * whip2))
                targetRMidH = Math.max(0, 43 * (1 - whip2 * whip2))
                targetRMidDx = 14 + whip2 * 6
                targetRMidThick = 2
                targetROuterH = Math.max(0, 43 * (1 - whip2 * whip2))
                targetROuterDx = 21 + whip2 * 6
            } else if (u < 0.80) {
                slamStrikeFast = true
                targetCArmH = 0
                targetRMidH = 0
                targetRMidDx = 20
                targetRMidThick = 1.4
                targetROuterH = 0
                targetROuterDx = 27
            } else {
                const rec2 = smoothstep01((u - 0.80) / 0.20)
                targetCArmH = 0
                targetRMidH = rec2 * 11
                targetRMidDx = 20 - rec2 * 1
                targetRMidThick = 1.4 - rec2 * 0.4
                targetROuterH = rec2 * 7.5
                targetROuterDx = 27 - rec2 * 2
            }
        } else if (mode === "rise") {
            const colossalEnv = u < 0.24 ? smoothstep01(u / 0.24) : u > 0.76 ? smoothstep01((1 - u) / 0.24) : 1
            targetRoar = u >= 0.38 && u < 0.64 ? Math.sin(((u - 0.38) / 0.26) * Math.PI) * 0.85 : 0
            targetHead = 0.67 + colossalEnv * 0.33
            targetLOuterH = colossalEnv * 44
            targetLOuterDx = -27
            targetROuterH = colossalEnv * 43
            targetROuterDx = 27
            targetLMidH = 11 + colossalEnv * 21
            targetLMidDx = -19 + colossalEnv * 4
            targetLMidThick = 1 + colossalEnv
            targetRMidH = 11 + colossalEnv * 22
            targetRMidDx = 19 - colossalEnv * 4
            targetRMidThick = 1 + colossalEnv
            targetCArmH = colossalEnv * 36
            targetJawArmH = colossalEnv * 11
        } else if (mode === "lurk") {
            const diveEnv = u < 0.26 ? 1 - smoothstep01(u / 0.26) : 0
            targetHead = diveEnv * 0.67
            targetShadow = 1 - diveEnv
            const finSway = 0.5 + 0.5 * Math.sin(t * 1.9)
            targetLMidH = 11 * diveEnv + (1 - diveEnv) * (6 + finSway * 8)
            targetLMidDx = -19 + (1 - diveEnv) * 5
            targetRMidH = 11 * diveEnv + (1 - diveEnv) * (7 + (1 - finSway) * 8)
            targetRMidDx = 19 - (1 - diveEnv) * 5
        }
    }

    const alpha = 1 - Math.exp(-8.5 * dt)
    const fastAlpha = 1 - Math.exp(-(slamStrikeFast ? 28 : 8.5) * dt)
    const roarAlpha = 1 - Math.exp(-14 * dt)

    p.headVis += (targetHead - p.headVis) * alpha
    p.headOffX += (targetOffX - p.headOffX) * alpha
    p.roar += (targetRoar - p.roar) * roarAlpha
    p.lOuterH += (targetLOuterH - p.lOuterH) * fastAlpha
    p.lOuterDx += (targetLOuterDx - p.lOuterDx) * alpha
    p.lMidH += (targetLMidH - p.lMidH) * fastAlpha
    p.lMidDx += (targetLMidDx - p.lMidDx) * alpha
    p.lMidThick += (targetLMidThick - p.lMidThick) * alpha
    p.cArmH += (targetCArmH - p.cArmH) * fastAlpha
    p.rMidH += (targetRMidH - p.rMidH) * fastAlpha
    p.rMidDx += (targetRMidDx - p.rMidDx) * alpha
    p.rMidThick += (targetRMidThick - p.rMidThick) * alpha
    p.rOuterH += (targetROuterH - p.rOuterH) * fastAlpha
    p.rOuterDx += (targetROuterDx - p.rOuterDx) * alpha
    p.jawArmH += (targetJawArmH - p.jawArmH) * alpha
    p.lurkShadow += (targetShadow - p.lurkShadow) * alpha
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

function getKrakenTentacleAnchorsFromPose(pose: KrakenPose, scale: number): Array<{ dx: number; maxH: number }> {
    const anchors: Array<{ dx: number; maxH: number }> = []
    if (pose.lOuterH > 3) anchors.push({ dx: Math.round(pose.lOuterDx * scale), maxH: Math.round(pose.lOuterH * scale) })
    if (pose.lMidH > 3) anchors.push({ dx: Math.round(pose.lMidDx * scale), maxH: Math.round(pose.lMidH * scale) })
    if (pose.cArmH > 3) anchors.push({ dx: 0, maxH: Math.round(pose.cArmH * scale) })
    if (pose.rMidH > 3) anchors.push({ dx: Math.round(pose.rMidDx * scale), maxH: Math.round(pose.rMidH * scale) })
    if (pose.rOuterH > 3) anchors.push({ dx: Math.round(pose.rOuterDx * scale), maxH: Math.round(pose.rOuterH * scale) })
    if (anchors.length === 0) {
        anchors.push(
            { dx: Math.round(-16 * scale), maxH: Math.round(12 * scale) },
            { dx: Math.round(16 * scale), maxH: Math.round(12 * scale) }
        )
    }
    return anchors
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
    const anchors = getKrakenTentacleAnchorsFromPose(life.krakenPose, scale)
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
    capeDeep: pack("#0E0104"),
    fold: pack("#180207"),
    trim: pack("#3A0612"),
    lining: pack("#520819"),
    rim: pack("#640C1E"),
    hairTip: pack("#881337"),
    capeFiligree: pack("#9F1239"),
    hornBone: pack("#B91C3C"),
    buckle: pack("#DC2626"),
    eye: pack("#EF4444"),
    eyeBlaze: pack("#FFE4E6"),
    haloRune: pack("#F43F5E"),
    auraVoid: pack("#090002"),
    auraShadow: pack("#180105"),
    auraAbyss: pack("#240005"),
    auraDark: pack("#58030D"),
    auraMid: pack("#A40919"),
    auraCrimson: pack("#BE123C"),
    auraBright: pack("#EF233C"),
    auraCore: pack("#FF9EAB"),
    auraBlaze: pack("#FFF1F2"),
    trailCore: pack("#120105"),
    trailRim: pack("#5B0A1B"),
    trailGlow: pack("#991B1B"),
    trailSpark: pack("#FB7185"),
}

const RIFT_PALETTE = {
    voidDeep: pack("#030002"),
    crackShadow: pack("#0D0006"),
    rippleOuter: pack("#1D0210"),
    rippleMid: pack("#3B051F"),
    magDark: pack("#5E0721"),
    magMid: pack("#9F1239"),
    magBright: pack("#E11D48"),
    rimDark: pack("#7F0A23"),
    rimMain: pack("#EF233C"),
    rimHot: pack("#FDA4AF"),
    whiteHot: pack("#FFF1F2"),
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
    const ek = life.encounterKind
    const isAuraBurst =
        life.encounterActive &&
        ((ek === "tentacle_snare" && eu >= 0.24 && eu < 0.80) ||
            (ek === "abyssal_duel" && eu >= 0.46 && eu < 0.82) ||
            (ek === "kraken_ambush" && eu >= 0.46 && eu < 0.84) ||
            (ek === "tense_standoff" && eu >= 0.20 && eu < 0.78) ||
            (ek === "abyssal_cataclysm" && eu >= 0.16 && eu < 0.86) ||
            (ek === "gate_barrage" && eu >= 0.10 && eu < 0.88) ||
            (ek === "abyssal_scythe" && eu >= 0.08 && eu < 0.86))
    const isEncounterMotion =
        life.encounterActive &&
        ((ek === "abyssal_duel" && eu >= 0.21 && eu < 0.49) ||
            (ek === "kraken_ambush" && eu >= 0.50 && eu < 0.74) ||
            (ek === "tentacle_snare" && eu >= 0.42 && eu < 0.56))
    const diveAgeRatio = life.flyerAge / Math.max(0.5, life.flyerDur)
    const isDive = !life.encounterActive && life.flyerPhase === "dive" && diveAgeRatio < 0.78
    // Pull smoothly into a slight 3/4 turn while stepping out of or into a dimensional rift, else face front when poised
    const riftTurnBias =
        !life.encounterActive && life.flyerPhase === "enter" && diveAgeRatio >= 0.18 && diveAgeRatio < 0.56
            ? 0.54 * d
            : !life.encounterActive && life.flyerPhase === "exit" && diveAgeRatio >= 0.24 && diveAgeRatio < 0.66
              ? 0.58 * d
              : null
    const encounterYawBias =
        life.encounterActive && ek === "abyssal_duel" && eu >= 0.21 && eu < 0.48
            ? Math.abs(vx) > 6
                ? (vx >= 0 ? 1 : -1) * 0.76
                : life.encounterDashDir * 0.68
            : life.encounterActive && ek === "kraken_ambush" && eu >= 0.50 && eu < 0.74
              ? Math.abs(vx) > 6
                  ? (vx >= 0 ? 1 : -1) * 0.72
                  : -life.encounterDashDir * 0.62
              : life.encounterActive && ek === "abyssal_scythe" && eu >= 0.08 && eu < 0.84
                ? eu < 0.34
                    ? life.encounterDashDir * 0.48
                    : eu < 0.44
                      ? -life.encounterDashDir * 0.24
                      : eu < 0.68
                        ? life.encounterDashDir * 0.72
                        : life.encounterDashDir * 0.36
                : null
    const isFrontIdle =
        (life.encounterActive && encounterYawBias === null) ||
        life.flyerPhase === "hover" ||
        life.flyerPhase === "enter" ||
        life.flyerPhase === "exit" ||
        (life.flyerPhase === "dive" && diveAgeRatio >= 0.72) ||
        (life.flyerPhase === "idle" && horizSpeed < 4.5)
    const targetYaw =
        encounterYawBias !== null ? encounterYawBias : riftTurnBias !== null ? riftTurnBias : isFrontIdle ? 0 : d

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
        // Smoothly engage dive cloak sweep only once body has rotated toward profile yaw so upright poses never truncate
        const diveCloakFactor = isDive ? Math.max(0, Math.min(1, (absYaw - 0.32) / 0.25)) : 0
        const cruiseTrail = frontTrail + (sideTrail - frontTrail) * sYaw
        const baseTrail = cruiseTrail + (-d * 11.0 - cruiseTrail) * diveCloakFactor
        const targetTrail = Math.max(-13.0, Math.min(13.0, baseTrail))

        const cruiseLift = isAuraBurst
            ? -2.8 + Math.sin(t * 7.5) * 0.65
            : -vy * 0.18 - Math.min(1.8, horizSpeed * 0.05) + Math.sin(t * 2.7) * 0.55
        const baseLift = cruiseLift + (-3.4 + Math.sin(t * 5.2) * 0.45 - cruiseLift) * diveCloakFactor
        const targetLift = Math.max(-4.5, Math.min(2.4, baseLift))

        const aTrail = (targetTrail - life.cloakTrail) * kTrail - life.cloakTrailVel * cTrail
        life.cloakTrailVel += aTrail * h
        life.cloakTrail += life.cloakTrailVel * h

        const aLift = (targetLift - life.cloakLift) * kLift - life.cloakLiftVel * cLift
        life.cloakLiftVel += aLift * h
        life.cloakLift += life.cloakLiftVel * h
    }

    // Emit path-following spectral afterimage trail samples only while actively moving swiftly across the sky
    const frameStepDist = Math.hypot(life.flyerX - life.flyerPrevX, life.flyerY - life.flyerPrevY)
    if (frameStepDist > 18) {
        life.flyerTrail = []
        life.flyerTrailAcc = 0
    } else if (
        (isEncounterMotion ||
            (!life.encounterActive &&
                life.flyerPhase !== "hover" &&
                life.flyerPhase !== "enter" &&
                life.flyerPhase !== "exit" &&
                life.flyerPhase !== "absent")) &&
        speed > 7.8
    ) {
        life.flyerTrailAcc += safeDt
        const last = life.flyerTrail[life.flyerTrail.length - 1]
        const distSq = last
            ? (life.flyerX - last.x) * (life.flyerX - last.x) +
              (life.flyerY - last.y) * (life.flyerY - last.y)
            : 999
        if (life.flyerTrailAcc >= 0.026 && distSq >= 2.1) {
            life.flyerTrailAcc = 0
            const trailLife = Math.min(0.40, 0.20 + Math.min(0.20, speed * 0.0038))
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
            if (life.flyerTrail.length > 10) {
                life.flyerTrail.shift()
            }
        }
    } else {
        life.flyerTrailAcc = 0
    }
}

const PORTAL_PALETTE = {
    voidCore: pack("#060002"),
    voidInner: pack("#2A020C"),
    ringCrimson: pack("#EF233C"),
    crimsonBright: pack("#FF4D6D"),
    crimsonDeep: pack("#881337"),
    bloodLacquer: pack("#7F1D1D"),
    ringDark: pack("#9F1239"),
    bronzeDark: pack("#78350F"),
    goldDark: pack("#B45309"),
    goldMid: pack("#F59E0B"),
    goldBright: pack("#FDE047"),
    goldWhite: pack("#FEF9C3"),
    runeCyan: pack("#7DD3FC"),
    runeCyanCore: pack("#E0F2FE"),
    steelCore: pack("#E2E8F0"),
    steelEdge: pack("#FFFFFF"),
    steelDark: pack("#94A3B8"),
    steelShadow: pack("#475569"),
    bladeOutline: pack("#1E293B"),
    bladeVoid: pack("#0F172A"),
    gripDark: pack("#451A03"),
}

const ABYSSAL_SCYTHE_SPRITE = (() => {
    // Harmonized Blood-Moon Sovereign palette: obsidian void, deep blood-wine shadow,
    // rose-tinted steel highlight ridge, vivid crimson fire, luminous blood-rose, pale-rose blaze
    const pal: Record<string, number> = {
        E: pack("#0B0104"), // 1: abyssal void-obsidian shadow & outline
        D: pack("#4A0819"), // 2: deep blood-wine dark metal
        F: pack("#B8869C"), // 3: rose-steel metallic highlight ridge
        C: pack("#E11D48"), // 4: vibrant sovereign blood-crimson
        A: pack("#FB7185"), // 5: luminous blood-rose flame
        B: pack("#FFE4E6"), // 6: incandescent pale-rose energy core
    }
    const charToCode: Record<string, number> = {
        ".": 0,
        E: 1,
        D: 2,
        F: 3,
        C: 4,
        A: 5,
        B: 6,
    }
    const rows = [
        "...............AABB..........................",
        "...........CCCCCABB......DAABB...............",
        "........DDDCCCCCCABB...DCCAABBBBB............",
        "......DDDDDDDCCCCCAAAAAAAEEDCBBBAACC.........",
        "....EDDDDEEEEEDDDDDEECCCEEEDDCCCAACCCC.......",
        "...EDDEEEEEDDDDDDDDEEEEEEEDDDCCDDECCBBB......",
        "..EDEEEE.............EEEEEDDCCDDEEBFEEFC.....",
        ".EEEE...................EED....DDEBEEEECC....",
        ".EE.............................DEFEEEECCC...",
        "EE...............................DCFEEEDCCD..",
        "E................................DCFDEEEDDD..",
        ".................................CCFDEEEEDDD.",
        "................................BACDDEEEEEED.",
        ".........................C....BBBCDDDE...EED.",
        "..........................CAABBBCDFE......EED",
        "...........................DDCCDFFE........ED",
        "............................DFFFFE..........D",
        "...........................DDDFFE............",
        "..........................DDDFFE.............",
        ".........................EDDFFEE.............",
        ".........................DDFFEE..............",
        ".........................DDFDE...............",
        ".........................DFDD................",
        "........................EDFDE................",
        "........................DFDD.................",
        "........................DFDE.................",
        ".......................EDDD..................",
        ".......................EDDE..................",
        "......................EDDE...................",
        "......................EDDE...................",
        ".....................EEDEE...................",
        ".....................EDEE....................",
        "....................EEDEE....................",
        "....................EEEE.....................",
        "...................EEEE......................",
        "...................EEEE......................",
        "...................EEE.......................",
        "...................EEE.......................",
        "..................EEEE.......................",
        "..................EED........................",
        "..................EED........................",
        "..................EDD..E.....................",
        ".................EED..E......................",
        ".................EDD.ED......................",
        ".................EDDEDC......................",
        ".................EEEDC...........C...........",
        ".................EDDA.........AAC............",
        ".................EDAA.CCC.....A..............",
        "................EEDA.CAAAC...AC..............",
        "................EDAAABBAAACCCC...............",
        "...............EEDABBBBCCCCCCC...............",
        "...............EDAABBBA..CCC.................",
        "...............E.ACBBBC......................",
        "................C..CAC.......................",
        "................C............................",
    ]
    const w = 45
    const h = 55
    const codes = new Uint8Array(w * h)
    const pixels = new Uint32Array(w * h)
    const isOutline = new Uint8Array(w * h)

    for (let y = 0; y < h; y++) {
        const row = rows[y]
        for (let x = 0; x < w; x++) {
            const ch = row[x] || "."
            const code = charToCode[ch] ?? 0
            if (code > 0) {
                const idx = y * w + x
                codes[idx] = code
                pixels[idx] = pal[ch]
                if (code === 1) isOutline[idx] = 1
            }
        }
    }

    const pivotX = 23.5
    const pivotY = 29.0
    const collarX = 30.0
    const collarY = 14.0
    return {
        w,
        h,
        codes,
        pixels,
        isOutline,
        pivotX,
        pivotY,
        collarDistSpritePx: Math.hypot(collarX - pivotX, collarY - pivotY),
        // Shaft angle from mid-shaft grip (23.5,29) up to collar junction (30,14)
        shaftAng: Math.atan2(collarY - pivotY, collarX - pivotX),
        pal,
    }
})()

function computeAbyssalScytheKinematics(
    life: SkyLifeState,
    artW: number,
    artH: number,
    waterTop: number,
    t: number,
    periodMs: number
) {
    const eu = Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
    const { kx, baseWaterY, scale } = getKrakenMetrics(artW, artH, waterTop, life.krakenNormX, life.krakenNormY)
    const omega = (2 * Math.PI) / Math.max(0.1, periodMs / 1000)
    const waterY = baseWaterY + Math.round(Math.sin(omega * t * 0.45) * 0.7)
    const headX = kx + Math.round(life.krakenPose.headOffX * scale)
    const attackDir = life.encounterDashDir
    const fx = Math.round(life.flyerX)
    const fy = Math.round(life.flyerY)
    const handX = fx + attackDir * (Math.abs(life.flyerYaw) < 0.24 ? 9 : 8)
    const handY = fy - 7
    const summonX = Math.max(18, Math.min(artW - 18, Math.round(life.encounterOriginX) + attackDir * 19))
    const summonY = Math.round(life.encounterOriginY) - 7 + Math.sin(t * 4.2) * 0.8
    const impactX = Math.max(22, Math.min(artW - 22, headX + Math.round(attackDir * 5 * scale)))
    const highX = headX - attackDir * Math.round(10 * scale)
    const highY = Math.max(12, Math.min(fy - 4, waterY - Math.round(33 * scale)))

    let collarX = summonX
    let collarY = summonY
    let canonAng = -Math.PI * 0.38
    let summonProg = 1
    let scytheAlpha = 1
    let chargeGlow = 0.22
    const artSpan = 35.2 * Math.max(0.92, Math.min(1.18, scale * 0.96))

    if (eu < 0.34) {
        // Phase 1: Emerge smoothly out from the mid-air dimensional rift
        summonProg = eu < 0.14 ? 0 : easeOutCubic((eu - 0.14) / 0.20)
        canonAng = -Math.PI * 0.38 + Math.sin(t * 3.0) * 0.04
        chargeGlow = 0.26 + summonProg * 0.36
    } else if (eu < 0.44) {
        // Phase 2A: Telekinetic glide high above Kraken into overhead execution windup
        const wu = easeOutCubic((eu - 0.34) / 0.10)
        collarX = summonX + (highX - summonX) * wu
        collarY = summonY + (highY - summonY) * wu - Math.sin(wu * Math.PI) * 5.0
        canonAng = -Math.PI * 0.38 - wu * Math.PI * 0.46
        chargeGlow = 0.62 + wu * 0.38
    } else if (eu < 0.54) {
        // Phase 2B: Supersonic autonomous downward cleave plunge through Kraken & ocean surface
        const su = (eu - 0.44) / 0.10
        const eased = su < 0.35 ? su * 0.72 : 0.252 + easeOutCubic((su - 0.35) / 0.65) * 0.748
        collarX = highX + (impactX - highX) * eased + Math.sin(eased * Math.PI) * attackDir * 5.5
        collarY = highY + (waterY - 2 * scale - highY) * Math.pow(eased, 1.15)
        canonAng = -Math.PI * 0.84 + eased * Math.PI * 1.10
        chargeGlow = 1.0
    } else if (eu < 0.64) {
        // Phase 3A: Blade pinned & vibrating deep in parted sea crater
        const holdU = (eu - 0.54) / 0.10
        collarX = impactX + Math.sin(t * 48) * 0.25
        collarY = waterY - 2 * scale + Math.sin(t * 42) * 0.35
        canonAng = Math.PI * 0.26 - holdU * Math.PI * 0.03
        chargeGlow = 1.0 - holdU * 0.25
    } else if (eu < 0.76) {
        // Phase 4A: Scythe tears free from the sea crater and flies swiftly back to the Return Rift!
        const flyBackU = (eu - 0.64) / 0.12
        const fEase = easeOutCubic(flyBackU)
        const startY = waterY - 2 * scale
        collarX = impactX + (summonX - impactX) * fEase
        collarY = startY + (summonY - startY) * fEase - Math.sin(fEase * Math.PI) * 6.5
        canonAng = Math.PI * 0.23 - fEase * Math.PI * 0.61
        chargeGlow = 0.75 - flyBackU * 0.35
    } else {
        // Phase 4B: Scythe aligns with dimensional crack & slides cleanly back inside the Rift!
        const retU = Math.min(1, (eu - 0.76) / 0.09)
        const rEase = retU * retU * (1.8 - 0.8 * retU)
        collarX = summonX
        collarY = summonY
        canonAng = -Math.PI * 0.38
        summonProg = Math.max(0, 1 - rEase)
        chargeGlow = 0.40 * summonProg
        scytheAlpha = summonProg > 0.06 ? 1 : 0
    }

    const worldAng = attackDir >= 0 ? canonAng : Math.PI - canonAng
    const collarDist = (ABYSSAL_SCYTHE_SPRITE.collarDistSpritePx / ABYSSAL_SCYTHE_SPRITE.w) * artSpan
    const gx = collarX - Math.cos(worldAng) * collarDist
    const gy = collarY - Math.sin(worldAng) * collarDist

    return {
        eu,
        attackDir,
        fx,
        fy,
        handX,
        handY,
        summonX,
        summonY,
        waterY,
        scale,
        headX,
        impactX,
        highX,
        highY,
        collarX,
        collarY,
        gx,
        gy,
        canonAng,
        worldAng,
        summonProg,
        scytheAlpha,
        chargeGlow,
        artSpan,
        collarDist,
    }
}

const HD_SCYTHE_BUF_SIZE = 80
let hdScytheImgData: ImageData | null = null
let hdScytheU32: Uint32Array | null = null
const hdScytheMask = new Uint8Array(HD_SCYTHE_BUF_SIZE * HD_SCYTHE_BUF_SIZE)

function drawHdAbyssalScytheOverlay(
    ctx: CanvasRenderingContext2D,
    hdCanvas: HTMLCanvasElement,
    hdCtx: CanvasRenderingContext2D | null,
    life: SkyLifeState,
    scene: Scene,
    adv: Adv,
    t: number,
    drawX: number,
    drawY: number,
    drawW: number,
    drawH: number,
    cw: number,
    texPx: number
) {
    if (!hdCtx || scene.isDay || !scene.isBlood || !life.bloodTransDone || !life.encounterActive) return
    if (life.encounterKind !== "abyssal_scythe") return

    const kine = computeAbyssalScytheKinematics(life, scene.artW, scene.artH, scene.waterTop, t, adv.periodMs)
    const { eu, attackDir, impactX, waterY, gx, gy, worldAng, summonProg, scytheAlpha, chargeGlow, artSpan, collarDist } = kine
    if (eu < 0.12 || eu >= 0.86) return

    const toScreenX = (ax: number) => drawX + (ax / Math.max(1, scene.artW)) * drawW
    const toScreenY = (ay: number) => drawY + (ay / Math.max(1, scene.artH)) * drawH
    const pxPerSprite = (artSpan * texPx) / ABYSSAL_SCYTHE_SPRITE.w
    const subPx = Math.max(1, Math.round(texPx * 0.78))

    const bufW = HD_SCYTHE_BUF_SIZE
    const bufH = HD_SCYTHE_BUF_SIZE
    if (hdCanvas.width !== bufW || hdCanvas.height !== bufH) {
        hdCanvas.width = bufW
        hdCanvas.height = bufH
        hdScytheImgData = hdCtx.createImageData(bufW, bufH)
        hdScytheU32 = new Uint32Array(hdScytheImgData.data.buffer)
    }
    if (!hdScytheImgData) {
        hdScytheImgData = hdCtx.createImageData(bufW, bufH)
        hdScytheU32 = new Uint32Array(hdScytheImgData.data.buffer)
    }
    const u32 = hdScytheU32!

    const renderRotatedHdScythe = (
        centerXArt: number,
        centerYArt: number,
        pAng: number,
        sProg: number,
        alpha: number,
        glow: number,
        ghostOnly: boolean,
        clipWaterYArt: number | null
    ) => {
        if (alpha <= 0.03 || sProg <= 0.02) return
        const sp = ABYSSAL_SCYTHE_SPRITE
        const C = SKY_CREATURE_PALETTE
        const flipX = attackDir === 1 ? -1 : 1
        const naturalAng = flipX === 1 ? sp.shaftAng : Math.PI - sp.shaftAng
        const rot = pAng - naturalAng
        const cosR = Math.cos(rot)
        const sinR = Math.sin(rot)
        const axX = Math.cos(pAng)
        const axY = Math.sin(pAng)
        const emergClip = -27 + sProg * 56
        const half = bufW * 0.5

        u32.fill(0)
        hdScytheMask.fill(0)
        for (let py = 0; py < bufH; py++) {
            const dy = py - half
            const rowOff = py * bufW
            for (let px = 0; px < bufW; px++) {
                const dx = px - half
                if (sProg < 0.99) {
                    const projAlong = dx * axX + dy * axY
                    if (projAlong > emergClip) continue
                }
                const lx = dx * cosR + dy * sinR
                const ly = -dx * sinR + dy * cosR
                const fxSpr = sp.pivotX + lx * flipX
                const fySpr = sp.pivotY + ly
                const rawSx = Math.round(fxSpr)
                const rawSy = Math.round(fySpr)

                let code = 0
                let usedSx = rawSx
                let usedSy = rawSy
                if (rawSx >= 0 && rawSx < sp.w && rawSy >= 0 && rawSy < sp.h) {
                    const rawCode = sp.codes[rawSy * sp.w + rawSx]
                    // Structural handle, shadow, and metal ridge stay crisp and locked
                    if (rawCode > 0 && (rawCode <= 3 || (rawSy > 6 && rawSy < 45))) {
                        code = rawCode
                    }
                }

                // Animate pommel handle flames (y >= 44) & upper blade crest flames (y <= 7)
                if (code === 0 && (fySpr >= 43.5 || fySpr <= 7.5)) {
                    let wSx = fxSpr
                    let wSy = fySpr
                    if (fySpr >= 43.5) {
                        const tailF = Math.max(0, Math.min(1, (fxSpr - 17.0) / 14.0))
                        const amp = (1.0 + glow * 1.25) * (0.28 + tailF * 1.25)
                        wSy += Math.sin(t * 23.0 - fxSpr * 0.56) * amp
                        wSx += Math.cos(t * 18.0 - fySpr * 0.50) * amp * 0.62
                    } else {
                        wSy += Math.sin(t * 19.0 + fxSpr * 0.48) * (0.48 + glow * 0.48)
                    }
                    const wsx = Math.round(wSx)
                    const wsy = Math.round(wSy)
                    if (wsx >= 0 && wsx < sp.w && wsy >= 0 && wsy < sp.h) {
                        const wCode = sp.codes[wsy * sp.w + wsx]
                        if (wCode >= 4 && (wsy >= 45 || wsy <= 6)) {
                            code = wCode
                            usedSx = wsx
                            usedSy = wsy
                        }
                    }
                }

                // Procedural billowing multi-tongue fire plume streaming off bottom handle pommel (18.5, 49.5)
                let synthFlameCol = 0
                if (code === 0 && !ghostOnly && sProg > 0.72 && fxSpr >= 14 && fxSpr <= 40 && fySpr >= 37 && fySpr <= 59) {
                    const dpx = fxSpr - 18.5
                    const dpy = fySpr - 49.5
                    const maxLen = 14.0 + glow * 5.5 + Math.sin(t * 15.0) * 1.8
                    if (dpx >= -1.5 && dpx <= maxLen) {
                        const uTail = Math.max(0, dpx) / Math.max(1, maxLen)
                        const whipY =
                            -0.24 * Math.max(0, dpx) +
                            Math.sin(t * 22.0 - dpx * 0.55) * (1.35 + glow * 1.15) * (0.3 + uTail * 0.9) -
                            Math.pow(uTail, 1.45) * 3.2
                        const distMain = Math.abs(dpy - whipY)
                        const halfW = (1 - uTail * 0.88) * (2.5 + glow * 1.0 + Math.sin(t * 27.0 - dpx * 0.85) * 0.55)
                        if (distMain <= halfW) {
                            const heat = (1 - uTail * 0.78) * (1 - distMain / Math.max(0.4, halfW)) + glow * 0.22
                            synthFlameCol =
                                heat > 0.74 ? C.auraBlaze : heat > 0.46 ? C.auraCore : heat > 0.22 ? C.auraBright : C.auraCrimson
                        }
                    }
                    // Secondary upward licking flame wisp off the handle tail
                    if (synthFlameCol === 0 && dpx >= 0.5 && dpx <= 11.5 + glow * 3.0) {
                        const wispU = dpx / (11.5 + glow * 3.0)
                        const wispY = -1.6 - dpx * 0.58 + Math.cos(t * 19.5 - dpx * 0.65) * 1.15
                        const distWisp = Math.abs(dpy - wispY)
                        if (distWisp <= (1 - wispU) * (1.35 + glow * 0.6)) {
                            synthFlameCol = wispU < 0.38 ? C.auraCore : wispU < 0.75 ? C.auraBright : C.auraCrimson
                        }
                    }
                    // 3 fast-flickering ember sparks detaching off the whipping handle flame tip
                    if (synthFlameCol === 0) {
                        for (let es = 0; es < 3; es++) {
                            const ep = (t * 3.4 + es * 0.34) % 1
                            const ex = 19.5 + ep * (14.5 + glow * 4.5)
                            const ey = 49.0 - ep * 6.5 + Math.sin(ep * 9.0 + es * 2.1) * 2.2
                            if (Math.abs(fxSpr - ex) < 0.75 && Math.abs(fySpr - ey) < 0.75) {
                                synthFlameCol = ep < 0.45 ? C.auraBlaze : C.auraBright
                                break
                            }
                        }
                    }
                }

                if (code === 0 && synthFlameCol === 0) continue

                const idx = rowOff + px
                if (synthFlameCol !== 0) {
                    hdScytheMask[idx] = 2
                    u32[idx] = synthFlameCol
                    continue
                }

                const sIdx = usedSy * sp.w + usedSx
                // Mark 2 for blazing blade head & horned collar (sy < 19) and fiery pommel (sy >= 45),
                // and 1 for the slender S-curved mid-shaft so aura stays wispy and never bloats the handle.
                hdScytheMask[idx] = usedSy < 19 || usedSy >= 45 ? 2 : 1

                if (ghostOnly) {
                    u32[idx] =
                        code === 6
                            ? C.auraBlaze
                            : code === 5 || code === 4
                              ? C.auraCore
                              : code === 3 || code === 2
                                ? C.auraBright
                                : C.auraMid
                    continue
                }

                let col = sp.pixels[sIdx]
                if (sProg < 0.99) {
                    const projAlong = dx * axX + dy * axY
                    if (projAlong > emergClip - 2.2) {
                        col = C.auraBlaze
                    }
                } else if (usedSy >= 45 && code >= 4) {
                    // Traveling combustion heat pulse rippling along the bottom handle flame
                    const flk = Math.sin(t * 26.0 - (fxSpr - 18.0) * 0.65 + fySpr * 0.42) + glow * 0.45
                    if (code === 6) col = flk > -0.3 ? C.auraBlaze : sp.pal.A
                    else if (code === 5) col = flk > 0.45 ? C.auraBlaze : flk < -0.55 ? sp.pal.C : sp.pal.A
                    else col = flk > 0.5 ? sp.pal.A : flk < -0.5 ? sp.pal.D : sp.pal.C
                } else if (glow > 0.25) {
                    if (code === 2) col = mixPacked(col, sp.pal.C, glow * 0.38)
                    else if (code === 4) col = mixPacked(col, sp.pal.A, glow * 0.55)
                    else if (code === 5) col = mixPacked(col, sp.pal.B, glow * 0.55)
                    else if (code === 6) col = mixPacked(col, C.auraBlaze, glow * 0.65)
                }
                u32[idx] = col
            }
        }

        // Demonic Abyssal Aura Coating: blazing crimson flames around blade/collar & light wisps on slender shaft
        if (!ghostOnly) {
            const auraIntensity = 0.72 + Math.min(0.45, glow * 0.45)
            const timeFast = t * 14.5
            const timeSlow = t * 7.8
            for (let py = 2; py < bufH - 4; py++) {
                const rowOff = py * bufW
                for (let px = 2; px < bufW - 2; px++) {
                    const idx = rowOff + px
                    if (hdScytheMask[idx] !== 0) continue

                    const adjMax = Math.max(
                        hdScytheMask[idx - 1],
                        hdScytheMask[idx + 1],
                        hdScytheMask[idx - bufW],
                        hdScytheMask[idx + bufW]
                    )
                    const wave =
                        Math.sin(px * 0.62 - timeFast + py * 0.28) * 0.55 +
                        Math.cos(px * 0.34 + py * 0.52 - timeSlow) * 0.45

                    if (adjMax === 2) {
                        // Full blazing 1px demonic flame sheath hugging blade & collar
                        if (wave > 0.22) u32[idx] = C.auraBright
                        else if (wave > -0.26) u32[idx] = C.auraCrimson
                        else u32[idx] = C.auraVoid
                        continue
                    } else if (adjMax === 1) {
                        // Subtle dark-void & flickered crimson wisp along the thin shaft (keeps handle slender)
                        if (wave > 0.46) u32[idx] = C.auraCrimson
                        else if (wave > 0.08) u32[idx] = C.auraVoid
                        continue
                    }

                    const diagHead =
                        hdScytheMask[idx - bufW - 1] === 2 ||
                        hdScytheMask[idx - bufW + 1] === 2 ||
                        hdScytheMask[idx + bufW - 1] === 2 ||
                        hdScytheMask[idx + bufW + 1] === 2
                    const below2Head = hdScytheMask[idx + bufW * 2] === 2
                    const below3Head = hdScytheMask[idx + bufW * 3] === 2
                    const below4Head = hdScytheMask[idx + bufW * 4] === 2
                    const side2Head = hdScytheMask[idx - 2] === 2 || hdScytheMask[idx + 2] === 2

                    if (diagHead && wave > -0.35 * auraIntensity) {
                        u32[idx] = wave > 0.42 ? C.auraBright : wave > -0.05 ? C.auraMid : C.auraVoid
                    } else if (below2Head && wave > -0.15) {
                        u32[idx] = wave > 0.48 ? C.auraCore : wave > 0.12 ? C.auraCrimson : C.auraVoid
                    } else if (side2Head && wave > 0.30) {
                        u32[idx] = wave > 0.58 ? C.auraCrimson : C.auraVoid
                    } else if (below3Head && wave > 0.34) {
                        u32[idx] = wave > 0.65 ? C.auraBright : C.auraMid
                    } else if (below4Head && wave > 0.68) {
                        u32[idx] = (px + py) % 3 === 0 ? C.auraCore : C.auraVoid
                    }
                }
            }
        }

        hdCtx.putImageData(hdScytheImgData!, 0, 0)

        const destX = Math.round(toScreenX(centerXArt) - half * pxPerSprite)
        const destY = Math.round(toScreenY(centerYArt) - half * pxPerSprite)
        const destW = Math.round(bufW * pxPerSprite)
        const destH = Math.round(bufH * pxPerSprite)

        ctx.save()
        ctx.imageSmoothingEnabled = false
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
        if (clipWaterYArt !== null) {
            ctx.beginPath()
            ctx.rect(0, 0, cw, Math.round(toScreenY(clipWaterYArt)))
            ctx.clip()
        }
        ctx.drawImage(hdCanvas, 0, 0, bufW, bufH, destX, destY, destW, destH)
        ctx.restore()
    }

    // 1. Spectral Scythe Afterimages trailing supersonic plunge (0.44..0.54) & fast recall flight (0.64..0.76)
    if (eu >= 0.44 && eu < 0.54) {
        const su = (eu - 0.44) / 0.10
        const eased = su < 0.35 ? su * 0.72 : 0.252 + easeOutCubic((su - 0.35) / 0.65) * 0.748
        for (let g = 1; g <= 3; g++) {
            const ge = Math.max(0, eased - g * 0.12)
            const gCollarX =
                kine.highX + (impactX - kine.highX) * ge + Math.sin(ge * Math.PI) * attackDir * 5.5
            const gCollarY = kine.highY + (waterY - 2 * kine.scale - kine.highY) * Math.pow(ge, 1.15)
            const gCanon = -Math.PI * 0.84 + ge * Math.PI * 1.10
            const gWorld = attackDir >= 0 ? gCanon : Math.PI - gCanon
            const gGx = gCollarX - Math.cos(gWorld) * collarDist
            const gGy = gCollarY - Math.sin(gWorld) * collarDist
            renderRotatedHdScythe(gGx, gGy, gWorld, 1, 0.44 - g * 0.11, 1.0, true, waterY + 2.0)
        }
    } else if (eu >= 0.64 && eu < 0.76) {
        const flyBackU = (eu - 0.64) / 0.12
        const startY = waterY - 2 * kine.scale
        for (let g = 1; g <= 2; g++) {
            const gb = Math.max(0, flyBackU - g * 0.14)
            const fEase = easeOutCubic(gb)
            const gCollarX = impactX + (kine.summonX - impactX) * fEase
            const gCollarY = startY + (kine.summonY - startY) * fEase - Math.sin(fEase * Math.PI) * 6.5
            const gCanon = Math.PI * 0.23 - fEase * Math.PI * 0.61
            const gWorld = attackDir >= 0 ? gCanon : Math.PI - gCanon
            const gGx = gCollarX - Math.cos(gWorld) * collarDist
            const gGy = gCollarY - Math.sin(gWorld) * collarDist
            renderRotatedHdScythe(gGx, gGy, gWorld, 1, 0.34 - g * 0.11, 0.8, true, null)
        }
    }

    // 2. Main Scythe with Demonic Aura Coating + Roaring Pommel Fire Ribbon & Abyssal Embers
    if (eu >= 0.14 && summonProg > 0.02 && scytheAlpha > 0.02) {
        const clipWaterY = eu >= 0.50 && eu < 0.65 ? waterY + 2.0 : null
        renderRotatedHdScythe(gx, gy, worldAng, summonProg, scytheAlpha, chargeGlow, false, clipWaterY)

        // Compute exact world art-space coordinate of the burning bottom-handle pommel furnace (18.5, 50.0)
        const sp = ABYSSAL_SCYTHE_SPRITE
        const flipX = attackDir === 1 ? -1 : 1
        const naturalAng = flipX === 1 ? sp.shaftAng : Math.PI - sp.shaftAng
        const rot = worldAng - naturalAng
        const cosR = Math.cos(rot)
        const sinR = Math.sin(rot)
        const lxPom = (18.5 - sp.pivotX) * flipX
        const lyPom = 50.0 - sp.pivotY
        const unitPerSpr = artSpan / sp.w
        const pomArtX = gx + (lxPom * cosR - lyPom * sinR) * unitPerSpr
        const pomArtY = gy + (lxPom * sinR + lyPom * cosR) * unitPerSpr

        if (summonProg > 0.72) {
            const pomXS = toScreenX(pomArtX)
            const pomYS = toScreenY(pomArtY)
            const scaleArtToScr = drawW / Math.max(1, scene.artW)
            const isPlunge = eu >= 0.44 && eu < 0.56
            const isRecall = eu >= 0.64 && eu < 0.76
            const ribbonCount = isPlunge || isRecall ? 16 : 12
            ctx.save()
            // Flowing pommel flame ribbon & rising sparks dancing off the handle end
            for (let f = 0; f < ribbonCount; f++) {
                const fp = (t * (isPlunge ? 3.8 : 2.6) + f * 0.19) % 1
                const curlX =
                    isPlunge
                        ? -attackDir * fp * 13 * scaleArtToScr + Math.sin(fp * 8 + f) * 2.2 * subPx
                        : isRecall
                          ? (kine.impactX < kine.summonX ? -1 : 1) * fp * 9 * scaleArtToScr
                          : Math.sin(t * 9.5 + f * 1.7 + fp * 5.0) * (3.2 + fp * 4.5) * subPx
                const curlY =
                    isPlunge
                        ? -fp * 14 * scaleArtToScr
                        : -fp * (10.5 + chargeGlow * 5.5) * scaleArtToScr
                const fxS = Math.round(pomXS + curlX)
                const fyS = Math.round(pomYS + curlY)
                if (clipWaterY !== null && fyS > toScreenY(clipWaterY)) continue
                const fade = (1 - fp) * scytheAlpha * 0.94
                ctx.globalAlpha = fade
                ctx.fillStyle = fp < 0.24 ? "#FFE4E6" : fp < 0.55 ? "#FB7185" : fp < 0.82 ? "#E11D48" : "#4A0819"
                const pSz = fp < 0.42 ? Math.max(subPx, Math.round(subPx * 1.25)) : subPx
                ctx.fillRect(fxS, fyS, pSz, pSz)
            }
            // Swirling ember rings tightening around the pommel & collar during windup charge
            if (eu >= 0.34 && eu < 0.46) {
                const wu = (eu - 0.34) / 0.12
                const ringR = (10.0 * (1 - wu * 0.55) + 2.5) * scaleArtToScr
                for (let q = 0; q < 8; q++) {
                    const qa = (q / 8) * Math.PI * 2 + t * 11.0
                    const qx = Math.round(pomXS + Math.cos(qa) * ringR)
                    const qy = Math.round(pomYS + Math.sin(qa) * ringR * 0.68)
                    ctx.globalAlpha = Math.sin(wu * Math.PI) * 0.90
                    ctx.fillStyle = q % 2 === 0 ? "#FFE4E6" : "#EF233C"
                    ctx.fillRect(qx, qy, subPx, subPx)
                }
            }
            ctx.restore()
        }

        // Drifting dark-crimson demonic ember sparks shedding off the blade collar
        if (summonProg > 0.35) {
            const cxS = toScreenX(kine.collarX)
            const cyS = toScreenY(kine.collarY)
            const spreadR = 11 * (drawW / Math.max(1, scene.artW))
            ctx.save()
            for (let m = 0; m < 8; m++) {
                const mp = (t * 1.9 + m * 0.31) % 1
                const ex = Math.round(cxS + Math.sin(m * 2.4 + mp * 4.0) * spreadR)
                const ey = Math.round(cyS + (0.2 - mp) * spreadR * 1.6)
                if (clipWaterY !== null && ey > toScreenY(clipWaterY)) continue
                ctx.globalAlpha = scytheAlpha * (1 - Math.abs(mp - 0.5) * 1.6) * 0.88
                ctx.fillStyle = m % 3 === 0 ? "#FF9EAB" : m % 2 === 0 ? "#EF233C" : "#120105"
                ctx.fillRect(ex, ey, subPx, subPx)
            }
            ctx.restore()
        }

        if (eu >= 0.52 && eu < 0.66) {
            const foamFade = Math.max(0, 1 - (eu - 0.52) / 0.14)
            const ixS = toScreenX(impactX)
            const wyS = toScreenY(waterY + 0.5)
            ctx.save()
            for (let k = 0; k < 10; k++) {
                const spread = (k - 4.5) * 1.9 * subPx
                const rise = (0.5 + 0.5 * Math.sin(t * 28 + k * 1.9)) * 3.6 * subPx
                ctx.globalAlpha = foamFade * (k % 2 === 0 ? 0.92 : 0.68)
                ctx.fillStyle = k % 3 === 0 ? "#FFFFFF" : "#FDA4AF"
                ctx.fillRect(Math.round(ixS + spread), Math.round(wyS - rise), subPx, subPx)
            }
            ctx.restore()
        }
    }
}

type SwordGatePortal = {
    x: number
    y: number
    r: number
    tx: number
    ty: number
    openAt: number
    emergeAt: number
    launchAt: number
    flyDur: number
    closeAt: number
    spinDir: 1 | -1
    seed: number
    isGrand: boolean
    parriedByTentacle: boolean
    weaponStyle: 0 | 1 | 2 | 3 | 4
    swordLen: number
}

function getSwordGatePortals(
    fx: number,
    fy: number,
    headX: number,
    waterY: number,
    scale: number,
    artW: number,
    hzTop: number
): SwordGatePortal[] {
    const spreadX = Math.max(44, Math.min(92, (artW - 26) * 0.44))
    const fanScale = Math.max(0.76, Math.min(1.16, Math.min(spreadX / 76, (hzTop - 16) / 54)))
    const gateCenterX =
        artW >= spreadX * 2 + 22
            ? Math.max(spreadX + 11, Math.min(artW - spreadX - 11, fx))
            : Math.round(artW * 0.5)
    const skySpanUp = Math.max(16, Math.min(26 * fanScale, fy - 11))
    const skySpanDown = Math.max(6, Math.min(11 * fanScale, hzTop - 10 - fy))

    // 5 Distinct Relic Weapon Archetypes balanced asymmetrically across the Gate fan:
    // 0 = Solstice Runic Broadsword, 1 = Bloodflame Serrated Flamberge, 2 = Aether Winged Estoc,
    // 3 = Crescent Moonlight Odachi/Katana, 4 = Abyssal Void Executioner Cleaver
    const specs: ReadonlyArray<{
        offXFrac: number
        offYRel: number
        r: number
        openAt: number
        launchAt: number
        tOffX: number
        tOffY: number
        parried: boolean
        weaponStyle: 0 | 1 | 2 | 3 | 4
        swordLen: number
    }> = [
        // Left & Right Inner Shoulder Gates
        { offXFrac: -0.31, offYRel: 0.08, r: 7.9, openAt: 0.09, launchAt: 0.56, tOffX: -9, tOffY: -18, parried: false, weaponStyle: 0, swordLen: 29 },
        { offXFrac: 0.31, offYRel: 0.08, r: 7.9, openAt: 0.09, launchAt: 0.59, tOffX: 9, tOffY: -18, parried: false, weaponStyle: 3, swordLen: 31 },
        // Left & Right High Inner Crown Gates
        { offXFrac: -0.48, offYRel: -0.82, r: 8.1, openAt: 0.125, launchAt: 0.62, tOffX: -4, tOffY: -22, parried: false, weaponStyle: 2, swordLen: 30 },
        { offXFrac: 0.48, offYRel: -0.82, r: 8.1, openAt: 0.125, launchAt: 0.648, tOffX: 4, tOffY: -22, parried: false, weaponStyle: 4, swordLen: 30 },
        // Left & Right Mid Wing Gates
        { offXFrac: -0.66, offYRel: -0.18, r: 8.5, openAt: 0.16, launchAt: 0.455, tOffX: -14, tOffY: -24, parried: false, weaponStyle: 1, swordLen: 31 },
        { offXFrac: 0.66, offYRel: -0.18, r: 8.5, openAt: 0.16, launchAt: 0.48, tOffX: 14, tOffY: -23, parried: true, weaponStyle: 2, swordLen: 30 },
        // Left & Right Outer Low Flank Gates
        { offXFrac: -0.84, offYRel: 0.65, r: 8.3, openAt: 0.195, launchAt: 0.395, tOffX: -20, tOffY: -18, parried: true, weaponStyle: 4, swordLen: 30 },
        { offXFrac: 0.84, offYRel: 0.65, r: 8.3, openAt: 0.195, launchAt: 0.425, tOffX: 20, tOffY: -17, parried: false, weaponStyle: 1, swordLen: 31 },
        // Left & Right Outer High Apex Gates
        { offXFrac: -0.95, offYRel: -0.70, r: 8.9, openAt: 0.23, launchAt: 0.51, tOffX: -3, tOffY: -26, parried: true, weaponStyle: 3, swordLen: 31 },
        { offXFrac: 0.95, offYRel: -0.70, r: 8.9, openAt: 0.23, launchAt: 0.535, tOffX: 3, tOffY: -25, parried: false, weaponStyle: 0, swordLen: 29 },
    ]

    const portals: SwordGatePortal[] = specs.map((sp, i) => {
        const dyOff = sp.offYRel < 0 ? sp.offYRel * skySpanUp : sp.offYRel * skySpanDown
        const rScaled = sp.r * fanScale
        const px = Math.max(rScaled + 3, Math.min(artW - rScaled - 3, gateCenterX + sp.offXFrac * spreadX))
        const py = Math.max(rScaled + 3, Math.min(hzTop - rScaled - 3, fy - 2 + dyOff))
        return {
            x: px,
            y: py,
            r: rScaled,
            tx: headX + Math.round(sp.tOffX * scale),
            ty: waterY + Math.round(sp.tOffY * scale),
            openAt: sp.openAt,
            emergeAt: sp.openAt + 0.075,
            launchAt: sp.launchAt,
            flyDur: 0.056,
            closeAt: sp.launchAt + 0.14,
            spinDir: i % 2 === 0 ? 1 : -1,
            seed: i * 1.9 + 0.7,
            isGrand: false,
            parriedByTentacle: sp.parried,
            weaponStyle: sp.weaponStyle,
            swordLen: sp.swordLen,
        }
    })

    // 11th Overhead Grand Magic Circle summoning the Imperial Greatsword finisher!
    const grandR = 14.0 * fanScale
    portals.push({
        x: Math.max(grandR + 4, Math.min(artW - grandR - 4, fx)),
        y: Math.max(grandR + 2, Math.min(hzTop - 18, fy - Math.max(23, 28 * fanScale))),
        r: grandR,
        tx: headX,
        ty: waterY - Math.round(8 * scale),
        openAt: 0.52,
        emergeAt: 0.575,
        launchAt: 0.725,
        flyDur: 0.062,
        closeAt: 0.89,
        spinDir: 1,
        seed: 21.3,
        isGrand: true,
        parriedByTentacle: false,
        weaponStyle: 0,
        swordLen: 44,
    })

    // Repulsion pass so no two portals ever crowd or overlap, and all keep clear of the Sovereign silhouette
    const gapPad = Math.max(7.2, 9.2 * fanScale)
    for (let iter = 0; iter < 6; iter++) {
        for (let a = 0; a < portals.length; a++) {
            const pa = portals[a]
            // Keep clear of Sovereign body center (fx, fy - 4)
            const sdx = pa.x - fx
            const sdy = pa.y - (fy - 4)
            const sDist = Math.hypot(sdx, sdy) || 0.01
            const minFigDist = pa.r + (pa.isGrand ? 13 : 14)
            if (sDist < minFigDist) {
                const push = minFigDist - sDist
                pa.x += (sdx / sDist) * push
                pa.y += (sdy / sDist) * push
            }
            for (let b = a + 1; b < portals.length; b++) {
                const pb = portals[b]
                const dx = pb.x - pa.x
                const dy = pb.y - pa.y
                const dist = Math.hypot(dx, dy) || 0.01
                const minDist = pa.r + pb.r + gapPad
                if (dist < minDist) {
                    const overlap = (minDist - dist) * 0.5
                    const nx = dx / dist
                    const ny = dy / dist
                    if (!pa.isGrand) {
                        pa.x -= nx * overlap
                        pa.y -= ny * overlap
                    }
                    if (!pb.isGrand) {
                        pb.x += nx * overlap
                        pb.y += ny * overlap
                    }
                }
            }
        }
        for (let a = 0; a < portals.length; a++) {
            const p = portals[a]
            p.x = Math.max(p.r + 3, Math.min(artW - p.r - 3, p.x))
            p.y = Math.max(p.r + 2, Math.min(hzTop - p.r - 3, p.y))
        }
    }
    for (let a = 0; a < portals.length; a++) {
        portals[a].x = Math.round(portals[a].x)
        portals[a].y = Math.round(portals[a].y)
    }

    return portals
}

function drawBloodSkyCreature(
    scene: Scene,
    t: number,
    life: SkyLifeState
) {
    const { artW, hzTop, skyOut, skyMask } = scene
    const isExitFade = !scene.isBlood && life.bloodExitActive
    const exitU = isExitFade ? Math.max(0, Math.min(1, life.bloodExitAge / Math.max(0.5, life.bloodExitDur))) : 0
    if (!skyOut || hzTop < 26 || life.flyerPhase === "absent" || (isExitFade && exitU >= 0.56)) return

    const exitDissolve = isExitFade ? Math.max(0, (exitU - 0.12) / 0.44) : 0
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
        if (exitDissolve > 0.02) {
            const b = ((pxX & 1) + ((pxY & 1) << 1)) * 0.24
            if (b < exitDissolve * 1.08) return
        }
        const p = isPixelVisible(pxX, pxY)
        if (p < 0) return
        skyOut[p] = exitDissolve > 0.25 ? mixPacked(col, C.trailGlow, exitDissolve * 0.55) : col
    }

    const phase = life.flyerPhase
    const d = life.flyerDir
    const hairWaveA = Math.sin(t * 5.2)
    const hairWaveB = Math.cos(t * 4.4)
    const hairFlutter = hairWaveA > 0.25 ? 1 : hairWaveA < -0.55 ? -1 : 0
    const hairTail = hairWaveB > 0.15 ? 1 : 0
    const tailWag = Math.round(Math.sin(t * 5.0) * 1.1)

    const renderCreaturePose = (
        putPx: (pxX: number, pxY: number, col: number, wisp?: boolean) => void,
        bx: number,
        by: number,
        yawVal: number,
        cloakTrailVal: number,
        cloakLiftVal: number,
        isDivePose: boolean,
        ghostAge: number
    ) => {
        const isGhost = ghostAge >= 0
        const absYaw = Math.min(1, Math.abs(yawVal))
        const sYaw = absYaw * absYaw * (3 - 2 * absYaw)
        const turnDir: 1 | -1 = Math.abs(yawVal) < 0.008 ? d : yawVal >= 0 ? 1 : -1

        const euRender = life.encounterActive ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur))) : -1
        const ekRender = life.encounterKind
        const blazeEyes =
            euRender >= 0 &&
            ((ekRender === "tentacle_snare" && euRender >= 0.26 && euRender < 0.78) ||
                (ekRender === "abyssal_duel" && euRender >= 0.22 && euRender < 0.82) ||
                (ekRender === "kraken_ambush" && euRender >= 0.28 && euRender < 0.84) ||
                (ekRender === "tense_standoff" && euRender >= 0.18 && euRender < 0.80) ||
                (ekRender === "abyssal_cataclysm" && euRender >= 0.14 && euRender < 0.86) ||
                (ekRender === "gate_barrage" && euRender >= 0.10 && euRender < 0.88) ||
                (ekRender === "abyssal_scythe" && euRender >= 0.08 && euRender < 0.86))
        const isAuraStance =
            euRender >= 0 &&
            ((ekRender === "tentacle_snare" && euRender >= 0.24 && euRender < 0.80) ||
                (ekRender === "abyssal_duel" && euRender >= 0.22 && euRender < 0.82) ||
                (ekRender === "kraken_ambush" && euRender >= 0.28 && euRender < 0.84) ||
                (ekRender === "tense_standoff" && euRender >= 0.18 && euRender < 0.80) ||
                (ekRender === "abyssal_cataclysm" && euRender >= 0.14 && euRender < 0.86) ||
                (ekRender === "gate_barrage" && euRender >= 0.10 && euRender < 0.88) ||
                (ekRender === "abyssal_scythe" && euRender >= 0.08 && euRender < 0.86))
        const pickCol = (col: number) => {
            if (!isGhost) {
                if (blazeEyes && col === C.eye) return C.eyeBlaze
                if (blazeEyes && col === C.buckle) return C.auraBright
                return col
            }
            if (col === C.eye || col === C.buckle) {
                return ghostAge < 0.42 ? C.trailSpark : ghostAge < 0.75 ? C.trailGlow : C.trailRim
            }
            if (col === C.rim || col === C.trim || col === C.lining || col === C.hairTip || col === C.hornBone || col === C.capeFiligree) {
                return ghostAge < 0.38 ? C.trailGlow : C.trailRim
            }
            return ghostAge < 0.35 ? C.auraDark : C.trailCore
        }

        // 1. Regal Gothic Demon Sovereign Cloak: Imperial Mantle Shroud, Velvet Lining & Multi-Pointed Scalloped Hem
        const diveBodyActive = isDivePose && absYaw >= 0.45
        const cloakLen = diveBodyActive ? 11.4 : 16.4
        const startY = diveBodyActive ? by - 4.4 : by - 6.8
        const steps = isGhost ? 18 : 44

        for (let s = 0; s <= steps; s++) {
            const u = s / steps
            const waveL = Math.sin(t * 3.9 - u * 3.4) * (0.45 + u * 1.2)
            const waveR = Math.cos(t * 3.6 - u * 3.2) * (0.45 + u * 1.2)
            const waveFront = turnDir > 0 ? waveR : waveL
            const waveBack = turnDir > 0 ? waveL : waveR
            const waveSide = Math.sin(t * 4.2 - u * 3.8) * (0.85 + u * 2.15)

            const hemRipple = u > 0.74 ? Math.sin(u * (22 + 2 * sYaw) + t * (3.1 + 0.4 * sYaw)) * (0.45 + 0.15 * sYaw) : 0
            const yFloat = startY + u * cloakLen + cloakLiftVal * (0.65 + 0.35 * sYaw) * (u * u) + hemRipple
            const u11 = Math.pow(u, 1.08)
            const swayFront = cloakTrailVal * 0.46 * u11
            // Upper imperial shoulder mantle flares slightly wider at u = 0.08..0.28 then drapes wide to the points
            const shoulderFlare = u < 0.26 ? Math.sin((u / 0.26) * Math.PI) * 1.15 : 0

            const frontEdgeFront =
                bx + turnDir * (4.5 + shoulderFlare + u * 8.1) + swayFront + turnDir * Math.max(-0.25, waveFront * 1.3)
            const frontEdgeSide = bx + turnDir * (diveBodyActive ? -0.3 - u * 4.3 : 1.0 - u * 0.25)
            const frontEdge = frontEdgeFront + (frontEdgeSide - frontEdgeFront) * sYaw

            const backEdgeFront =
                bx - turnDir * (4.5 + shoulderFlare + u * 8.1) + swayFront - turnDir * Math.max(-0.25, waveBack * 1.3)
            const desiredBackSide =
                bx - turnDir * (4.6 + shoulderFlare * 0.7 + u * 7.2) + cloakTrailVal * Math.pow(u, 1.15) - turnDir * waveSide * 1.3
            const desiredBack = backEdgeFront + (desiredBackSide - backEdgeFront) * sYaw

            const minWidth = (4.5 + shoulderFlare + u * 8.1) * 2 * (1 - sYaw) + (4.4 + u * 6.7) * sYaw
            const relBack = (frontEdge - desiredBack) * turnDir
            const backEdge = relBack < minWidth ? frontEdge - turnDir * minWidth : desiredBack

            const py = Math.round(yFloat)
            const x0 = Math.round(Math.min(frontEdge, backEdge))
            const x1 = Math.round(Math.max(frontEdge, backEdge))
            const spanX = backEdge - frontEdge
            const scallopV = u > 0.74 ? (u - 0.74) / 0.26 : -1

            // Precompute vertical drapery fold columns along this scanline
            const p1X = Math.round(frontEdge + spanX * (0.17 * (1 - sYaw) + (0.27 + Math.sin(t * 3.6 - u * 3.0) * 0.06) * sYaw))
            const p2X = Math.round(frontEdge + spanX * (0.37 * (1 - sYaw) + 0.47 * sYaw))
            const p3X = Math.round(frontEdge + spanX * (0.63 * (1 - sYaw) + 0.68 * sYaw))
            const p4X = Math.round(frontEdge + spanX * (0.83 * (1 - sYaw) + 0.87 * sYaw))

            for (let px = x0; px <= x1; px++) {
                const wFrac = Math.abs(spanX) > 0.2 ? Math.max(0, Math.min(1, (px - frontEdge) / spanX)) : 0.5

                // Carve scalloped pointed gothic bat-wing hem arches below u = 0.74
                let isScallopEdge = false
                if (scallopV >= 0) {
                    const archCurve = Math.abs(Math.sin(wFrac * Math.PI * 3))
                    const sideTaper = sYaw * (1 - wFrac) * 0.36
                    const maxV = 1.0 - archCurve * 0.64 - sideTaper
                    if (scallopV > maxV) continue
                    if (scallopV > maxV - 0.16) isScallopEdge = true
                }

                if (isGhost) {
                    const isEdgePx = px === x0 || px === x1 || isScallopEdge
                    const ghostBody = ghostAge < 0.35 ? C.auraDark : C.trailCore
                    const ghostEdge = ghostAge < 0.38 ? C.trailGlow : C.trailRim
                    putPx(px, py, isEdgePx ? ghostEdge : ghostBody, isEdgePx && s % 2 === 0)
                    if (sYaw > 0.45 && u > 0.28 && u <= 0.74 && Math.abs(cloakLiftVal) > 0.65) {
                        putPx(px, py + 1, ghostBody)
                    }
                    continue
                }

                // Shaded multi-layer cloth interior: dark velvet base, concave crimson inner lining & filigree bands
                const foldRipple = Math.sin(wFrac * Math.PI * 5 + t * 3.8 - u * 4.5)
                const mantleArc = 0.14 + Math.sin(wFrac * Math.PI) * 0.08
                const isMantleFiligree = u >= 0.09 && u <= 0.24 && Math.abs(u - mantleArc) < 0.028
                const isHemBand = u >= 0.70 && u <= 0.74 && Math.sin(wFrac * Math.PI * 6) > -0.15
                const nearOuterLining = u > 0.42 && (wFrac > 0.86 || (sYaw < 0.62 && wFrac < 0.14))
                const onPleat =
                    px === p1X ||
                    (u > 0.14 && px === p2X) ||
                    (u > 0.22 && px === p3X) ||
                    ((sYaw < 0.78 || u > 0.20) && px === p4X)

                let col = C.core
                if (isScallopEdge || (scallopV >= 0 && (px === x0 || px === x1))) {
                    col = Math.abs(Math.sin(wFrac * Math.PI * 3)) < 0.28 ? C.rim : C.lining
                } else if (isMantleFiligree) {
                    col = Math.abs(wFrac - 0.5) > 0.34 ? C.capeFiligree : C.lining
                } else if (isHemBand && Math.abs(px - p2X) > 1 && Math.abs(px - p3X) > 1) {
                    col = foldRipple > 0.25 ? C.rim : C.trim
                } else if (nearOuterLining && foldRipple > -0.25) {
                    col = u > 0.62 && foldRipple > 0.32 ? C.rim : C.lining
                } else if (onPleat) {
                    col = u > 0.55 && foldRipple > 0.35 ? C.trim : C.fold
                } else if (u > 0.36 && foldRipple > 0.52) {
                    col = C.capeDeep
                }

                putPx(px, py, col)
                if (sYaw > 0.45 && u > 0.28 && u <= 0.74 && Math.abs(cloakLiftVal) > 0.65) {
                    putPx(px, py + 1, C.core)
                }
            }

            if (!isGhost && u > 0.06 && u <= 0.74) {
                const backPx = Math.round(backEdge)
                const frontPx = Math.round(frontEdge)
                const backLit = waveBack * (1 - sYaw) + waveSide * sYaw > 0.14 && u > 0.14
                putPx(backPx, py, backLit ? (u > 0.52 ? C.capeFiligree : C.rim) : C.trim)
                if (sYaw < 0.55) {
                    putPx(frontPx, py, waveFront > 0.14 && u > 0.14 ? (u > 0.52 ? C.capeFiligree : C.rim) : C.trim)
                }
            }
        }

        // 1B. Curved Gothic Point Pennants & Flowing Crimson Mantle Scarf
        if (!isGhost) {
            const hemY = startY + cloakLen + cloakLiftVal * (0.65 + 0.35 * sYaw)
            const swayEnd = cloakTrailVal * 0.46
            const outerSideHemX = bx - turnDir * 11.8 + cloakTrailVal - turnDir * Math.sin(t * 4.2 - 3.8) * 2.5
            const midSideHemX = (bx - turnDir * 1.4 + outerSideHemX) * 0.5
            const tipAX = (bx - turnDir * 12.6 + swayEnd) * (1 - sYaw) + outerSideHemX * sYaw
            const tipBX = (bx + turnDir * 12.6 + swayEnd) * (1 - sYaw) + midSideHemX * sYaw
            const tipCX = (bx - turnDir * 4.2 + swayEnd) * (1 - sYaw) + (outerSideHemX + turnDir * 3.8) * sYaw
            const tipDX = (bx + turnDir * 4.2 + swayEnd) * (1 - sYaw) + (midSideHemX - turnDir * 2.4) * sYaw

            const tipWaveL = Math.sin(t * 4.6) * 0.95
            const tipWaveR = Math.cos(t * 4.3) * 0.95
            const tipWaveA = (turnDir > 0 ? tipWaveL : tipWaveR) * (1 - sYaw) + Math.sin(t * 5.2) * 1.1 * sYaw
            const tipWaveB = (turnDir > 0 ? tipWaveR : tipWaveL) * (1 - sYaw) + Math.cos(t * 4.5) * 1.0 * sYaw

            // Outer billowing wing-tips curl gracefully outward into crimson-tipped points
            for (let k = 1; k <= 5; k++) {
                const kf = k / 5
                const curlA = Math.sin(t * 5.2 - k * 0.7) * 0.55 * kf
                const txA = Math.round(tipAX - turnDir * (k * (0.85 + 0.35 * sYaw)) + curlA)
                const tyA = Math.round(hemY + k * 0.58 + tipWaveA * 0.38)
                putPx(txA, tyA, k === 5 ? C.capeFiligree : k === 4 ? C.rim : k === 3 ? C.lining : C.core)

                if (sYaw < 0.65 || k <= 2) {
                    const stepB = 0.82 * (1 - sYaw) - 0.42 * sYaw
                    const txB = Math.round(tipBX + turnDir * (k * stepB) - curlA)
                    const tyB = Math.round(hemY + k * (0.58 - 0.06 * sYaw) + tipWaveB * 0.38)
                    putPx(txB, tyB, k === 5 ? C.capeFiligree : k === 4 ? C.rim : k === 3 ? C.trim : C.core)
                }
            }
            // Inner gothic arch needles aligned at the middle cape points (1/3 and 2/3 span)
            for (let k = 1; k <= 2; k++) {
                const tyMidFront = hemY - 0.4
                const tyMidSideA = hemY - (0.36 * 0.33 * cloakLen * 0.25)
                const txC = Math.round(tipCX - turnDir * k * 0.55)
                const tyC = Math.round(tyMidFront * (1 - sYaw) + tyMidSideA * sYaw + k * 0.65)
                putPx(txC, tyC, k === 2 ? C.rim : C.fold)

                if (sYaw < 0.55) {
                    const txD = Math.round(tipDX + turnDir * k * 0.55)
                    const tyD = Math.round(tyMidFront + k * 0.65)
                    putPx(txD, tyD, k === 2 ? C.rim : C.fold)
                }
            }

            // Smooth continuous twin crimson scarf ribbons streaming off the neck/collar
            const scarfLen = diveBodyActive ? 10 : 8
            const frontScarfPull = Math.max(-1.25, Math.min(1.25, cloakTrailVal * 0.22))
            const sideScarfPull = -turnDir * Math.min(1.45, Math.abs(cloakTrailVal) * 0.12 + 0.42)
            const scarfDirStep = frontScarfPull + (sideScarfPull - frontScarfPull) * sYaw
            for (let rIdx = 0; rIdx < 2; rIdx++) {
                const startOff = rIdx === 0 ? -1 : 1
                const frontSx = bx + startOff * 2
                const sideSx = bx - turnDir * (1 + rIdx)
                const baseSx = frontSx + (sideSx - frontSx) * sYaw
                const baseSy = diveBodyActive ? by - 5 : by - 7
                const spreadBias = (1 - sYaw) * startOff * 0.22
                for (let k = 1; k <= scarfLen; k++) {
                    const kf = k / scarfLen
                    const ripple = Math.sin(t * 7.2 - k * 0.92 + rIdx * 1.9) * (0.65 + kf * 1.25)
                    const rx = Math.round(baseSx + k * (scarfDirStep * (0.9 + rIdx * 0.18) + spreadBias) + ripple * 0.45)
                    const ry = Math.round(baseSy + k * (diveBodyActive ? 0.15 : 0.40) + ripple * (0.68 - rIdx * 0.15) + cloakLiftVal * 0.2 * kf)
                    putPx(rx, ry, kf > 0.74 ? C.capeFiligree : kf > 0.45 ? C.lining : kf > 0.22 ? C.rim : C.trim)
                }
            }
        }

        // 1C. Contiguous Barbed Demon Tail (consistently trails on -turnDir side across all yaw poses)
        if (diveBodyActive) {
            const diveTailPts: ReadonlyArray<[number, number, number]> = [
                [-6, 1, C.trim], [-7, 1, C.core], [-8, 2 + tailWag, C.core], [-9, 2 + tailWag, C.core], [-10, 2 + tailWag, C.lining],
                [-11, 1 + tailWag, C.rim], [-12, 1 + tailWag, C.hornBone], [-13, 1 + tailWag, C.eye],
            ]
            for (let i = 0; i < diveTailPts.length; i++) {
                putPx(bx + diveTailPts[i][0] * turnDir, by + diveTailPts[i][1], pickCol(diveTailPts[i][2]))
            }
        } else if (absYaw < 0.24) {
            const frontTailPts: ReadonlyArray<[number, number, number]> = [
                [-8, 5, C.core], [-9, 6, C.core], [-10, 7, C.trim], [-11, 7, C.core], [-12, 6 + tailWag, C.lining],
                [-13, 5 + tailWag, C.hornBone], [-14, 5 + tailWag, C.eye],
            ]
            for (let i = 0; i < frontTailPts.length; i++) {
                putPx(bx + frontTailPts[i][0] * turnDir, by + frontTailPts[i][1], pickCol(frontTailPts[i][2]))
            }
        } else {
            const sideTailPts: ReadonlyArray<[number, number, number]> = [
                [-3, 3, C.core], [-4, 4, C.core], [-5, 4, C.trim], [-6, 5 + tailWag, C.core], [-7, 5 + tailWag, C.core],
                [-8, 5 + tailWag, C.lining], [-9, 4 + tailWag, C.hornBone], [-10, 4 + tailWag, C.eye],
            ]
            for (let i = 0; i < sideTailPts.length; i++) {
                putPx(bx + sideTailPts[i][0] * turnDir, by + sideTailPts[i][1], pickCol(sideTailPts[i][2]))
            }
        }

        // 2. Intricate Armored Demon Sovereign Body: Tall Curved Horns, Sculpted Horned Pauldrons, Crown/Chest Sigils & Claws
        if (diveBodyActive) {
            const divePts: ReadonlyArray<[number, number, number]> = [
                // Tall swept demon horns & crown hair crest
                [0, -11, C.hornBone], [1, -11, C.hornBone],
                [1, -10, C.hornBone], [2, -10, C.rim], [3, -10, C.hornBone],
                [2, -9, C.rim], [3, -9, C.rim], [4, -9, C.trim],
                [1, -8, C.hairTip], [2, -8, C.rim], [3, -8, C.core], [4, -8, C.core], [5, -8, C.trim],
                [-1 - hairTail, -8, C.hairTip], [0, -8, C.trim],
                [-2 - hairFlutter, -7, C.hairTip], [-1, -7, C.trim], [0, -7, C.fold], [1, -7, C.trim],
                [2, -7, C.core], [3, -7, C.core], [4, -7, C.core], [5, -7, C.core], [6, -7, C.trim],
                // Sharp face + glowing demon eye & crimson brow sigil
                [2, -6, C.core], [3, -6, C.core], [4, -6, C.buckle], [5, -6, C.eye], [6, -6, C.core],
                [1, -6, C.lining], [0, -6, C.trim],
                // Upturned collar + glowing chest core + heavy spiked shoulder pauldron horn
                [3, -5, C.core], [4, -5, C.core], [5, -5, C.trim],
                [-1, -5, C.core], [0, -5, C.trim], [1, -5, C.core], [2, -5, C.buckle],
                [-2, -6, C.core], [-2, -7, C.rim], [-3, -7, C.core], [-3, -8, C.rim], [-4, -8, C.core], [-4, -9, C.hornBone], [-5, -9, C.rim], [-5, -10, C.hornBone], [-6, -10, C.eye],
                [-1, -4, C.rim], [0, -4, C.core], [1, -4, C.eye], [2, -4, C.core], [3, -4, C.lining],
                [-2, -3, C.core], [-1, -3, C.core], [0, -3, C.fold], [1, -3, C.core], [2, -3, C.core], [3, -3, C.trim],
                // Swept-back diving arm & clawed gauntlet
                [-4, -2, C.rim], [-3, -2, C.core], [-2, -2, C.core], [-1, -2, C.fold], [0, -2, C.core], [1, -2, C.core], [2, -2, C.trim],
                [-5, -1, C.lining], [-4, -1, C.rim], [-3, -1, C.core], [-2, -1, C.core], [-1, -1, C.core], [0, -1, C.buckle], [1, -1, C.core],
                [-6, 0, C.hornBone], [-5, 0, C.trim], [-4, 0, C.core], [-3, 0, C.core], [-2, 0, C.core], [-1, 0, C.fold], [0, 0, C.core],
                // Sash waist & trailing aerodynamic greaves
                [-6, 1, C.rim], [-5, 1, C.core], [-4, 1, C.core], [-3, 1, C.fold], [-2, 1, C.core], [-1, 1, C.core],
                [-7, 2, C.trim], [-6, 2, C.core], [-5, 2, C.core], [-4, 2, C.core], [-3, 2, C.rim],
                [-8, 3, C.hairTip], [-7, 3, C.trim], [-6, 3, C.core], [-5, 3, C.core], [-4, 3, C.core],
                [-8, 4, C.fold], [-7, 4, C.core], [-6, 4, C.rim],
            ]
            for (let i = 0; i < divePts.length; i++) {
                putPx(bx + divePts[i][0] * turnDir, by + divePts[i][1], pickCol(divePts[i][2]))
            }
        } else if (absYaw < 0.24) {
            const frontPts: ReadonlyArray<[number, number, number]> = [
                // Tall curved obsidian-crimson demon horns + crown sigil gem
                [-3, -15, C.hornBone], [3, -15, C.hornBone],
                [-3, -14, C.rim], [-2, -14, C.hornBone], [2, -14, C.hornBone], [3, -14, C.rim],
                [-2, -13, C.hornBone], [-1, -13, C.trim], [0, -13, C.buckle], [1, -13, C.trim], [2, -13, C.hornBone],
                [-2, -12, C.rim], [-1, -12, C.trim], [0, -12, C.core], [1, -12, C.trim], [2, -12, C.rim],
                // Windswept flowing crown hair locks & third-eye brow mark
                [-3 - hairTail, -11, C.hairTip], [-2, -11, C.trim], [-1, -11, C.core], [0, -11, C.buckle], [1, -11, C.core], [2, -11, C.trim], [3 + hairTail, -11, C.hairTip],
                [-3 - hairFlutter, -10, C.lining], [-2, -10, C.core], [-1, -10, C.eye], [0, -10, C.core], [1, -10, C.eye], [2, -10, C.core], [3 + hairFlutter, -10, C.lining],
                [-2, -9, C.trim], [-1, -9, C.core], [0, -9, C.fold], [1, -9, C.core], [2, -9, C.trim],

                // Flared gothic high collar horns flanking the chin & throat clasp
                [-4, -9, C.hornBone], [4, -9, C.hornBone],
                [-4, -8, C.rim], [-3, -8, C.lining], [-2, -8, C.trim], [-1, -8, C.core], [0, -8, C.buckle], [1, -8, C.core], [2, -8, C.trim], [3, -8, C.lining], [4, -8, C.rim],

                // Sculpted solid armored shoulder pauldrons with thick upward-curving horns & dark under-bevels
                [-9, -11, C.eye], [9, -11, C.eye],
                [-9, -10, C.rim], [-8, -10, C.hornBone], [-8, -9, C.hornBone], [-7, -9, C.core],
                [7, -9, C.core], [8, -9, C.hornBone], [8, -10, C.hornBone], [9, -10, C.rim],
                [-8, -8, C.core], [-7, -8, C.rim], [-6, -8, C.core], [6, -8, C.core], [7, -8, C.rim], [8, -8, C.core],
                [-8, -7, C.rim], [-7, -7, C.trim], [-6, -7, C.rim], [-5, -7, C.core], [-4, -7, C.rim], [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.trim], [1, -7, C.core], [2, -7, C.core], [3, -7, C.trim], [4, -7, C.rim], [5, -7, C.core], [6, -7, C.rim], [7, -7, C.trim], [8, -7, C.rim],
                [-9, -6, C.hornBone], [-8, -6, C.trim], [-7, -6, C.rim], [-6, -6, C.core], [-5, -6, C.trim], [-4, -6, C.trim], [-3, -6, C.core], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.eye], [1, -6, C.core], [2, -6, C.trim], [3, -6, C.core], [4, -6, C.trim], [5, -6, C.trim], [6, -6, C.core], [7, -6, C.rim], [8, -6, C.trim], [9, -6, C.hornBone],
                [-3, -5, C.core], [-2, -5, C.hornBone], [-1, -5, C.core], [0, -5, C.rim], [1, -5, C.core], [2, -5, C.hornBone], [3, -5, C.core],

                // Carved demonic ribcage plates & glowing crimson core waist clasp
                [-3, -4, C.trim], [-2, -4, C.core], [-1, -4, C.fold], [0, -4, C.core], [1, -4, C.fold], [2, -4, C.core], [3, -4, C.trim],
                [-2, -3, C.hornBone], [-1, -3, C.fold], [0, -3, C.trim], [1, -3, C.fold], [2, -3, C.hornBone],
                [-2, -2, C.lining], [-1, -2, C.trim], [0, -2, C.buckle], [1, -2, C.trim], [2, -2, C.lining],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.lining], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

                // Layered split armored coat-skirts & clawed levitating greaves/boots
                [-3, 1, C.trim], [-2, 1, C.core], [-1, 1, C.fold], [0, 1, C.lining], [1, 1, C.fold], [2, 1, C.core], [3, 1, C.trim],
                [-3, 2, C.core], [-2, 2, C.core], [-1, 2, C.core], [0, 2, C.fold], [1, 2, C.core], [2, 2, C.core], [3, 2, C.core],
                [-3, 3, C.trim], [-2, 3, C.core], [-1, 3, C.fold], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core], [3, 3, C.trim],
                [-2, 4, C.core], [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
                [-2, 5, C.trim], [-1, 5, C.core], [0, 5, C.trim], [1, 5, C.core], [2, 5, C.trim],
                [-2, 6, C.rim], [-1, 6, C.core], [1, 6, C.core], [2, 6, C.rim],
                [-2, 7, C.core], [-1, 7, C.core], [1, 7, C.core], [2, 7, C.core],
                [-2, 8, C.rim], [-1, 8, C.trim], [1, 8, C.trim], [2, 8, C.rim],
                [-1, 9, C.hornBone], [1, 9, C.hornBone],
            ]
            for (let i = 0; i < frontPts.length; i++) {
                putPx(bx + frontPts[i][0], by + frontPts[i][1], pickCol(frontPts[i][2]))
            }

            // Articulated tattered sleeves & clawed gauntlets (extended outward cleanly clear of the pauldron horns when conjuring)
            const armPts: ReadonlyArray<[number, number, number]> = isAuraStance
                ? [
                      // Outward-sweeping conjuring arms & glowing clawed gauntlets separated cleanly outside pauldron horns
                      [-5, -5, C.trim], [5, -5, C.trim],
                      [-6, -5, C.core], [-7, -5, C.lining], [6, -5, C.core], [7, -5, C.lining],
                      [-8, -5, C.core], [-9, -5, C.rim], [8, -5, C.core], [9, -5, C.rim],
                      [-10, -6, C.core], [-10, -7, C.rim], [10, -6, C.core], [10, -7, C.rim],
                      [-11, -7, C.hornBone], [-11, -8, C.buckle], [-11, -9, C.eye], [11, -7, C.hornBone], [11, -8, C.buckle], [11, -9, C.eye],
                  ]
                : [
                      // Draped wing-sleeves & long clawed gauntlets hanging from shoulders
                      [-4, -5, C.core], [-4, -4, C.trim], [4, -5, C.core], [4, -4, C.trim],
                      [-5, -4, C.rim], [-5, -3, C.core], [-4, -3, C.lining], [5, -4, C.rim], [5, -3, C.core], [4, -3, C.lining],
                      [-5, -2, C.trim], [-5, -1, C.rim], [5, -2, C.trim], [5, -1, C.rim],
                      [-6, -1, C.hornBone], [-6, 0, C.eye], [-5, 0, C.trim], [6, -1, C.hornBone], [6, 0, C.eye], [5, 0, C.trim],
                  ]
            for (let i = 0; i < armPts.length; i++) {
                putPx(bx + armPts[i][0], by + armPts[i][1], pickCol(armPts[i][2]))
            }
        } else if (absYaw < 0.72) {
            const threeQuarterPts: ReadonlyArray<[number, number, number]> = [
                // Tall curved demon horns in 3/4 view + crown mark
                [-2, -15, C.hornBone], [3, -15, C.hornBone],
                [-2, -14, C.rim], [-1, -14, C.hornBone], [2, -14, C.hornBone], [3, -14, C.rim],
                [-1, -13, C.hornBone], [0, -13, C.trim], [1, -13, C.buckle], [2, -13, C.hornBone],
                [-1, -12, C.rim], [0, -12, C.trim], [1, -12, C.core], [2, -12, C.rim],
                [-3 - hairTail, -11, C.hairTip], [-2, -11, C.trim], [-1, -11, C.core], [0, -11, C.core], [1, -11, C.buckle], [2, -11, C.core], [3, -11, C.trim],
                [-3 - hairFlutter, -10, C.lining], [-2, -10, C.fold], [-1, -10, C.core], [0, -10, C.eye], [1, -10, C.core], [2, -10, C.eye], [3, -10, C.core],
                [-2, -9, C.trim], [-1, -9, C.core], [0, -9, C.core], [1, -9, C.core], [2, -9, C.core],

                // Gothic high collar + throat clasp + solid protruding horned shoulder pauldrons
                [-4, -9, C.hornBone], [3, -9, C.hornBone],
                [-4, -8, C.rim], [-3, -8, C.lining], [-2, -8, C.core], [-1, -8, C.core], [0, -8, C.trim], [1, -8, C.buckle], [2, -8, C.trim], [3, -8, C.rim],
                [-8, -11, C.eye], [7, -11, C.eye],
                [-8, -10, C.rim], [-7, -10, C.hornBone], [-7, -9, C.hornBone], [-6, -9, C.core], [-7, -8, C.core], [-6, -8, C.rim], [-5, -8, C.core],
                [7, -10, C.rim], [6, -10, C.hornBone], [6, -9, C.hornBone], [5, -9, C.core], [6, -8, C.core], [5, -8, C.rim], [4, -8, C.core],
                [-7, -7, C.rim], [-6, -7, C.trim], [-5, -7, C.core], [-4, -7, C.trim], [-3, -7, C.core], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.fold], [1, -7, C.trim], [2, -7, C.core], [3, -7, C.trim], [4, -7, C.core], [5, -7, C.rim], [6, -7, C.rim],
                [-7, -6, C.hornBone], [-6, -6, C.trim], [-5, -6, C.rim], [-4, -6, C.rim], [-3, -6, C.trim], [-2, -6, C.core], [-1, -6, C.core], [0, -6, C.eye], [1, -6, C.trim], [2, -6, C.core], [3, -6, C.rim], [4, -6, C.rim], [5, -6, C.trim], [6, -6, C.hornBone],
                [-4, -5, C.core], [-3, -5, C.fold], [-2, -5, C.hornBone], [-1, -5, C.fold], [0, -5, C.rim], [1, -5, C.core], [2, -5, C.hornBone], [3, -5, C.core],

                [-3, -4, C.trim], [-2, -4, C.core], [-1, -4, C.core], [0, -4, C.fold], [1, -4, C.trim], [2, -4, C.core], [3, -4, C.trim],
                [-2, -3, C.hornBone], [-1, -3, C.fold], [0, -3, C.core], [1, -3, C.fold], [2, -3, C.hornBone],
                [-2, -2, C.lining], [-1, -2, C.trim], [0, -2, C.buckle], [1, -2, C.trim], [2, -2, C.lining],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

                // Draped or conjuring side-arms / clawed gauntlets
                ...(isAuraStance
                    ? ([
                          [-5, -5, C.core], [-6, -5, C.lining], [-7, -5, C.rim], [-8, -6, C.hornBone], [-9, -7, C.buckle], [-9, -8, C.eye],
                          [4, -5, C.trim], [5, -5, C.core], [6, -5, C.rim], [7, -6, C.hornBone], [8, -7, C.buckle], [8, -8, C.eye],
                      ] as ReadonlyArray<[number, number, number]>)
                    : ([
                          [-4, -4, C.core], [-4, -3, C.lining], [-4, -2, C.trim], [-5, -1, C.hornBone], [-5, 0, C.eye],
                          [4, -5, C.trim], [4, -4, C.core], [4, -3, C.hornBone], [4, -2, C.eye],
                      ] as ReadonlyArray<[number, number, number]>)),

                [-2, 1, C.core], [-1, 1, C.fold], [0, 1, C.core], [1, 1, C.fold], [2, 1, C.core],
                [-2, 2, C.core], [-1, 2, C.core], [0, 2, C.fold], [1, 2, C.trim], [2, 2, C.core],
                [-2, 3, C.trim], [-1, 3, C.fold], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core],
                [-2, 4, C.core], [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
                [-1, 5, C.core], [0, 5, C.core], [1, 5, C.fold], [2, 5, C.trim],
                [-1, 6, C.core], [0, 6, C.fold], [1, 6, C.core], [2, 6, C.rim],
                [-1, 7, C.core], [1, 7, C.core],
                [-1, 8, C.rim], [1, 8, C.trim],
                [0, 9, C.hornBone],
            ]
            for (let i = 0; i < threeQuarterPts.length; i++) {
                putPx(bx + threeQuarterPts[i][0] * turnDir, by + threeQuarterPts[i][1], pickCol(threeQuarterPts[i][2]))
            }
        } else {
            const movingFast = phase === "enter" || phase === "exit" || phase === "circle"
            const lean = movingFast ? 1 : 0
            const uprightPts: ReadonlyArray<[number, number, number]> = [
                // Swept-back curved demon horns in profile
                [-1 + lean, -15, C.hornBone], [2 + lean, -15, C.hornBone],
                [-1 + lean, -14, C.rim], [0 + lean, -14, C.hornBone], [2 + lean, -14, C.rim],
                [0 + lean, -13, C.hornBone], [1 + lean, -13, C.rim],
                [-1 + lean, -12, C.trim], [0 + lean, -12, C.core], [1 + lean, -12, C.rim],
                [-3 + lean - hairTail, -11, C.hairTip], [-2 + lean, -11, C.trim], [-1 + lean, -11, C.core], [0 + lean, -11, C.core], [1 + lean, -11, C.core], [2 + lean, -11, C.trim],
                [-3 + lean - hairFlutter, -10, C.lining], [-2 + lean, -10, C.fold], [-1 + lean, -10, C.core], [0 + lean, -10, C.core], [1 + lean, -10, C.core], [2 + lean, -10, C.eye], [3 + lean, -10, C.core],
                [-2 + lean, -9, C.trim], [-1 + lean, -9, C.core], [0 + lean, -9, C.core], [1 + lean, -9, C.core], [2 + lean, -9, C.core],

                // Continuous high gothic collar + neck fill + heavy protruding horned shoulder pauldrons & claws
                [-3, -9, C.hornBone], [-2, -8, C.rim], [-1, -8, C.lining], [0, -8, C.core], [1, -8, C.core], [2, -8, C.trim], [2 + lean, -8, C.buckle],
                [-7, -11, C.eye], [-7, -10, C.rim], [-6, -10, C.hornBone], [-6, -9, C.hornBone], [-5, -9, C.core], [-6, -8, C.core], [-5, -8, C.rim], [-4, -8, C.core],
                [6, -11, C.eye], [5, -10, C.hornBone], [5, -9, C.hornBone], [4, -9, C.rim], [4, -8, C.rim], [3, -8, C.core],
                [-6, -7, C.rim], [-5, -7, C.trim], [-4, -7, C.rim], [-3, -7, C.trim], [-2, -7, C.core], [-1, -7, C.core], [0, -7, C.fold], [1, -7, C.core], [2, -7, C.trim], [3, -7, C.rim], [4, -7, C.trim],
                [-6, -6, C.hornBone], [-5, -6, C.trim], [-4, -6, C.core], [-3, -6, C.rim], [-2, -6, C.trim], [-1, -6, C.core], [0, -6, C.core], [1, -6, C.fold], [2, -6, C.eye], [3, -6, C.trim], [4, -6, C.hornBone],
                [-3, -5, C.core], [-2, -5, C.core], [-1, -5, C.fold], [0, -5, C.core], [1, -5, C.hornBone], [2, -5, C.core], [3, -5, C.core],

                [-3, -4, C.trim], [-2, -4, C.core], [-1, -4, C.core], [0, -4, C.fold], [1, -4, C.trim], [2, -4, C.core], [3, -4, C.trim],
                [-4, -3, C.lining], [-3, -3, C.core], [-2, -3, C.core], [-1, -3, C.fold], [0, -3, C.core], [1, -3, C.fold], [2, -3, C.core], [3, -3, C.core],
                [-4, -2, C.hornBone], [-4, -1, C.eye], [-3, -2, C.trim], [-2, -2, C.core], [-1, -2, C.core], [0, -2, C.fold], [1, -2, C.lining], [2, -2, C.buckle],
                [-2, -1, C.core], [-1, -1, C.fold], [0, -1, C.core], [1, -1, C.fold], [2, -1, C.core],
                [-2, 0, C.core], [-1, 0, C.core], [0, 0, C.fold], [1, 0, C.core], [2, 0, C.core],

                [-2, 1, C.core], [-1, 1, C.core], [0, 1, C.fold], [1, 1, C.core], [2, 1, C.core],
                [-2, 2, C.core], [-1, 2, C.fold], [0, 2, C.core], [1, 2, C.trim], [2, 2, C.core],
                [-1, 3, C.core], [0, 3, C.core], [1, 3, C.fold], [2, 3, C.core],
                [-1, 4, C.core], [0, 4, C.fold], [1, 4, C.core], [2, 4, C.core],
                [-1, 5, C.core], [0, 5, C.core], [1, 5, C.fold], [2, 5, C.trim],
                [-1, 6, C.core], [0, 6, C.fold], [1, 6, C.core],
                [-1, 7, C.rim], [0, 7, C.core], [1, 7, C.trim],
                [0, 8, C.rim], [1, 8, C.fold],
                [0, 9, C.hornBone],
            ]
            for (let i = 0; i < uprightPts.length; i++) {
                putPx(bx + uprightPts[i][0] * turnDir, by + uprightPts[i][1], pickCol(uprightPts[i][2]))
            }
        }
    }

    // Helper to alpha-blend a crisp pixel onto skyOut
    const blendSkyPx = (pxX: number, pxY: number, col: number, alpha: number) => {
        const scaledAlpha = isExitFade ? alpha * Math.max(0, 1 - exitU / 0.54) : alpha
        if (scaledAlpha <= 0.03) return
        const p = isPixelVisible(pxX, pxY)
        if (p < 0) return
        const a = Math.min(1, scaledAlpha)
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

    // 0. Render Crimson-Tinted Spectral Afterimage Trail & Ribbon Speed-Streaks Behind Moving Figure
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
            const ghostAlpha = Math.pow(1 - uAge, 1.35) * 0.58
            if (ghostAlpha <= 0.025) continue
            const baseByte = Math.max(1, Math.min(255, Math.round(ghostAlpha * 255)))
            const wispByte = Math.max(1, Math.min(255, Math.round(ghostAlpha * 0.68 * 255)))

            const stampGhostPx = (pxX: number, pxY: number, col: number, wisp = false) => {
                // Organic ether dissolve on older afterimages so echoes vaporize into crimson shadow mist
                if (uAge > 0.36) {
                    const ditherCell = ((pxX & 1) + ((pxY & 1) << 1)) * 0.25 + ((g & 1) * 0.12)
                    if (ditherCell < (uAge - 0.36) * 1.18) return
                }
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
                uAge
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

        // Continuous glowing eye & wingtip ribbon wisps connecting consecutive samples during fast sweeps
        for (let g = 1; g < life.flyerTrail.length; g++) {
            const prevS = life.flyerTrail[g - 1]
            const nextS = life.flyerTrail[g]
            const segAge = Math.max(prevS.age / Math.max(0.05, prevS.life), nextS.age / Math.max(0.05, nextS.life))
            const segAlpha = Math.pow(1 - Math.min(1, segAge), 1.4) * 0.56
            if (segAlpha <= 0.04) continue
            const segDist = Math.hypot(nextS.x - prevS.x, nextS.y - prevS.y)
            const steps = Math.max(2, Math.min(8, Math.ceil(segDist)))
            const sDir: 1 | -1 = Math.abs(nextS.yaw) < 0.008 ? d : nextS.yaw >= 0 ? 1 : -1
            const eyeYOff = nextS.isDive ? -6 : -10
            const hemYOff = nextS.isDive ? 4 : 8
            for (let s = 0; s <= steps; s++) {
                const f = s / steps
                const sx = Math.round(prevS.x + (nextS.x - prevS.x) * f)
                const sy = Math.round(prevS.y + (nextS.y - prevS.y) * f)
                const syYaw = prevS.yaw + (nextS.yaw - prevS.yaw) * f
                const sTrail = prevS.cloakTrail + (nextS.cloakTrail - prevS.cloakTrail) * f
                const eyeXOff = Math.round(Math.min(1, Math.abs(syYaw)) * 1.5 * sDir)
                blendSkyPx(sx + eyeXOff, sy + eyeYOff, segAge < 0.45 ? C.trailSpark : C.trailGlow, segAlpha * 0.78)
                const hemSpan = 9.5 * (1 - Math.min(1, Math.abs(syYaw))) + 10.5 * Math.min(1, Math.abs(syYaw))
                const hemTipX = Math.round(sx - sDir * hemSpan + sTrail * 0.65)
                blendSkyPx(hemTipX, sy + hemYOff, C.trailRim, segAlpha * 0.62)
            }
        }
    }

    const euAura = life.encounterActive
        ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur)))
        : -1
    const ekAura = life.encounterKind
    const hasFlameAura =
        euAura >= 0 &&
        ((ekAura === "tentacle_snare" && euAura >= 0.24 && euAura < 0.82) ||
            (ekAura === "abyssal_duel" && euAura >= 0.24 && euAura < 0.82) ||
            (ekAura === "kraken_ambush" && euAura >= 0.46 && euAura < 0.86) ||
            (ekAura === "tense_standoff" && euAura >= 0.24 && euAura < 0.78) ||
            (ekAura === "abyssal_cataclysm" && euAura >= 0.14 && euAura < 0.86) ||
            (ekAura === "gate_barrage" && euAura >= 0.10 && euAura < 0.88) ||
            (ekAura === "abyssal_scythe" && euAura >= 0.08 && euAura < 0.86))
    const auraEnv = !hasFlameAura
        ? 0
        : ekAura === "abyssal_cataclysm"
          ? euAura < 0.24
              ? easeOutCubic((euAura - 0.14) / 0.10)
              : euAura > 0.74
                ? 1 - easeOutCubic((euAura - 0.74) / 0.12)
                : 1.15
          : ekAura === "gate_barrage"
            ? euAura < 0.20
                ? easeOutCubic((euAura - 0.10) / 0.10)
                : euAura > 0.78
                  ? 1 - easeOutCubic((euAura - 0.78) / 0.10)
                  : 1.08
            : ekAura === "abyssal_scythe"
              ? euAura < 0.18
                  ? easeOutCubic((euAura - 0.08) / 0.10)
                  : euAura > 0.74
                    ? 1 - easeOutCubic((euAura - 0.74) / 0.12)
                    : 1.10
              : ekAura === "abyssal_duel"
                ? (euAura < 0.30 ? easeOutCubic((euAura - 0.24) / 0.06) : euAura > 0.72 ? 1 - easeOutCubic((euAura - 0.72) / 0.10) : 1) * 0.92
                : ekAura === "kraken_ambush"
                  ? (euAura < 0.52 ? easeOutCubic((euAura - 0.46) / 0.06) : euAura > 0.74 ? 1 - easeOutCubic((euAura - 0.74) / 0.12) : 1) * 0.96
                  : ekAura === "tense_standoff"
                    ? Math.sin(((euAura - 0.24) / 0.54) * Math.PI) * 0.88
                    : euAura < 0.32
                      ? easeOutCubic((euAura - 0.24) / 0.08)
                      : euAura > 0.68
                        ? 1 - easeOutCubic((euAura - 0.68) / 0.14)
                        : 1
    const burstSpike =
        hasFlameAura && ekAura === "tentacle_snare" && euAura >= 0.40 && euAura < 0.56
            ? Math.sin(((euAura - 0.40) / 0.16) * Math.PI) * 0.36
            : hasFlameAura && ekAura === "abyssal_duel" && euAura >= 0.48 && euAura < 0.72
              ? Math.sin(((euAura - 0.48) / 0.24) * Math.PI) * 0.26
              : hasFlameAura && ekAura === "kraken_ambush" && euAura >= 0.54 && euAura < 0.72
                ? Math.sin(((euAura - 0.54) / 0.18) * Math.PI) * 0.32
                : hasFlameAura && ekAura === "abyssal_cataclysm" && euAura >= 0.60 && euAura < 0.74
                  ? Math.sin(((euAura - 0.60) / 0.14) * Math.PI) * 0.38
                  : hasFlameAura && ekAura === "gate_barrage" && euAura >= 0.54 && euAura < 0.76
                    ? Math.sin(((euAura - 0.54) / 0.22) * Math.PI) * 0.34
                    : hasFlameAura && ekAura === "abyssal_scythe" && euAura >= 0.42 && euAura < 0.66
                      ? Math.sin(((euAura - 0.42) / 0.24) * Math.PI) * 0.42
                      : 0

    const bx = Math.round(life.flyerX)
    const figBx = bx + (hasFlameAura && burstSpike > 0.10 ? Math.round(Math.sin(t * 48) * 0.55) : 0)
    const by = Math.round(life.flyerY)
    const yaw = life.flyerYaw
    const absYaw = Math.min(1, Math.abs(yaw))
    const sYaw = absYaw * absYaw * (3 - 2 * absYaw)
    const turnDir: 1 | -1 = Math.abs(yaw) < 0.008 ? d : yaw >= 0 ? 1 : -1
    const isDive = !life.encounterActive && phase === "dive" && life.flyerAge / Math.max(0.5, life.flyerDur) < 0.78
    const auraPower = Math.min(1.35, auraEnv + burstSpike)

    // Helper to draw dynamic crackling pixel lightning arcs with traveling plasma beads & forked spurs
    const drawPixelLightning = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        seed: number,
        coreCol: number,
        glowCol: number,
        alpha: number,
        amp = 1.9
    ) => {
        const dist = Math.hypot(x1 - x0, y1 - y0)
        const segs = Math.max(4, Math.min(12, Math.round(dist * 0.52)))
        const dx = x1 - x0
        const dy = y1 - y0
        const nx = dist > 0.01 ? -dy / dist : 0
        const ny = dist > 0.01 ? dx / dist : 0
        const tick = Math.floor(t * 24)
        const pulsePos = (t * 6.5 + seed * 0.37) % 1
        let prevX = x0
        let prevY = y0
        let forkStartX = x0
        let forkStartY = y0
        let hasFork = false
        for (let s = 1; s <= segs; s++) {
            const f = s / segs
            const env = Math.sin(f * Math.PI)
            const jitter =
                s === segs
                    ? 0
                    : (Math.sin(tick * 7.3 + seed * 3.1 + s * 2.7) * 0.68 +
                          Math.cos(tick * 11.9 + seed * 5.7 - s * 4.1) * 0.32) *
                      amp *
                      env
            const curX = x0 + dx * f + nx * jitter
            const curY = y0 + dy * f + ny * jitter
            if (!hasFork && f >= 0.42 && f <= 0.64) {
                forkStartX = curX
                forkStartY = curY
                hasFork = true
            }
            const subSteps = Math.max(1, Math.ceil(Math.hypot(curX - prevX, curY - prevY)))
            for (let k = 0; k <= subSteps; k++) {
                const kf = k / subSteps
                const px = Math.round(prevX + (curX - prevX) * kf)
                const py = Math.round(prevY + (curY - prevY) * kf)
                const segF = ((s - 1) + kf) / segs
                const beadBoost = Math.exp(-Math.pow((segF - pulsePos) * 5.5, 2))
                blendSkyPx(px, py - 1, C.auraVoid, alpha * 0.40)
                blendSkyPx(px, py + 1, glowCol, alpha * (0.48 + beadBoost * 0.32))
                blendSkyPx(px, py, beadBoost > 0.48 ? C.auraBlaze : coreCol, Math.min(1, alpha * (0.88 + beadBoost * 0.25)))
            }
            prevX = curX
            prevY = curY
        }
        // Dynamic forked offshoot spark spur
        if (hasFork && dist > 9) {
            const forkSign = Math.sin(tick * 5.1 + seed) >= 0 ? 1 : -1
            const forkLen = Math.min(7, dist * 0.35)
            const fxEnd = forkStartX + (dx / Math.max(1, dist)) * forkLen * 0.55 + nx * forkSign * forkLen * 0.85
            const fyEnd = forkStartY + (dy / Math.max(1, dist)) * forkLen * 0.55 + ny * forkSign * forkLen * 0.85
            const fSteps = Math.max(2, Math.ceil(forkLen))
            for (let k = 1; k <= fSteps; k++) {
                const kf = k / fSteps
                const px = Math.round(forkStartX + (fxEnd - forkStartX) * kf)
                const py = Math.round(forkStartY + (fyEnd - forkStartY) * kf)
                blendSkyPx(px, py, k === fSteps ? C.auraBlaze : glowCol, alpha * (1 - kf * 0.55) * 0.78)
            }
        }
    }

    const fuPhase = Math.max(0, Math.min(1, life.flyerAge / Math.max(0.2, life.flyerDur)))
    const isRiftEnter = !life.encounterActive && phase === "enter"
    const isRiftExit = !life.encounterActive && phase === "exit"
    const isRiftActive = isRiftEnter || isRiftExit
    const riftX = Math.round(isRiftEnter ? life.flyerStartX : life.flyerTargetX)
    const riftY = Math.round((isRiftEnter ? life.flyerStartY : life.flyerTargetY) - 2)

    const CRACK_HALF_H = 25
    let riftOpenW = 0
    let crackDrawProg = 0
    let crackAlpha = 0

    if (isRiftEnter) {
        if (fuPhase < 0.15) {
            // Crack strikes vertically and fractures outward before the jaws rip apart
            crackDrawProg = easeOutCubic(Math.min(1, fuPhase / 0.13))
            crackAlpha = Math.min(1, fuPhase / 0.05)
            riftOpenW = 0
        } else if (fuPhase < 0.30) {
            crackDrawProg = 1
            crackAlpha = 1
            riftOpenW = easeOutCubic((fuPhase - 0.15) / 0.15)
        } else if (fuPhase < 0.64) {
            crackDrawProg = 1
            crackAlpha = 0.92 + Math.sin(t * 9) * 0.08
            riftOpenW = 1
        } else if (fuPhase < 0.80) {
            // Portal jaws slam shut back into the full-height jagged crack (cracks do NOT shrink!)
            crackDrawProg = 1
            crackAlpha = 0.94
            const closeU = (fuPhase - 0.64) / 0.16
            riftOpenW = Math.max(0, 1 - Math.pow(closeU, 1.35))
        } else {
            // Residual space-time crack lingers at full size, then heals/dims away cleanly
            crackDrawProg = 1
            const healU = (fuPhase - 0.80) / 0.20
            crackAlpha = Math.max(0, 1 - Math.pow(healU, 1.25))
            riftOpenW = 0
        }
    } else if (isRiftExit) {
        if (fuPhase < 0.14) {
            crackDrawProg = easeOutCubic(Math.min(1, fuPhase / 0.12))
            crackAlpha = Math.min(1, fuPhase / 0.05)
            riftOpenW = 0
        } else if (fuPhase < 0.28) {
            crackDrawProg = 1
            crackAlpha = 1
            riftOpenW = easeOutCubic((fuPhase - 0.14) / 0.14)
        } else if (fuPhase < 0.66) {
            crackDrawProg = 1
            crackAlpha = 0.94 + Math.sin(t * 9) * 0.06
            riftOpenW = 1
        } else if (fuPhase < 0.82) {
            crackDrawProg = 1
            crackAlpha = 0.94
            const closeU = (fuPhase - 0.66) / 0.16
            riftOpenW = Math.max(0, 1 - Math.pow(closeU, 1.35))
        } else {
            crackDrawProg = 1
            const healU = (fuPhase - 0.82) / 0.18
            crackAlpha = Math.max(0, 1 - Math.pow(healU, 1.25))
            riftOpenW = 0
        }
    }

    const getCrackSpineDx = (dy: number): number => {
        const clamped = Math.max(-CRACK_HALF_H, Math.min(CRACK_HALF_H, dy))
        const yn = clamped / CRACK_HALF_H
        const zigA = Math.sin(yn * 4.8 + 0.65) * 2.35
        const zigB = Math.cos(yn * 10.6 - 0.9) * 1.2
        const zigC = Math.sin(yn * 19.5 + 0.3) * 0.55
        return (zigA + zigB + zigC) * (1 - Math.abs(yn) * 0.32)
    }

    const getRiftLips = (dy: number, openW: number): [number, number] => {
        const spine = getCrackSpineDx(dy)
        const yAbs = Math.abs(dy) / CRACK_HALF_H
        if (yAbs >= 1 || openW <= 0.005) {
            return [spine, spine]
        }
        const tearEnvelope = Math.pow(Math.max(0, 1 - Math.pow(yAbs, 1.48)), 0.78)
        const irregularMid = 8.4 + Math.sin(dy * 0.44 + 0.4) * 1.35
        const cavityW = tearEnvelope * irregularMid * openW
        const serrationL =
            (Math.sin(dy * 0.92 + 0.6) * 1.55 + Math.cos(dy * 1.82 - 0.9) * 0.90) * openW * (1 - yAbs * 0.68)
        const serrationR =
            (Math.sin(dy * 0.86 + 2.4) * 1.55 + Math.cos(dy * 1.72 + 1.1) * 0.90) * openW * (1 - yAbs * 0.68)
        return [
            spine - Math.max(0.25, cavityW + serrationL),
            spine + Math.max(0.25, cavityW + serrationR),
        ]
    }

    const figureHiddenInRift =
        (isRiftEnter && fuPhase < 0.22) || (isRiftExit && fuPhase >= 0.64)
    const figureSteppedFree =
        (isRiftEnter && fuPhase >= 0.54) || (isRiftExit && fuPhase < 0.26)

    // Fixed world-anchored space-time crack branches: roots ride the torn lips, tips stay fixed in sky!
    const CRACK_BRANCHES: ReadonlyArray<{
        anchorDy: number
        side: -1 | 0 | 1
        tipDx: number
        tipDy: number
        seed: number
        hot: boolean
    }> = [
        { anchorDy: -CRACK_HALF_H + 3, side: 0, tipDx: -2.2, tipDy: -CRACK_HALF_H - 7.5, seed: 1.4, hot: true },
        { anchorDy: CRACK_HALF_H - 3, side: 0, tipDx: 2.0, tipDy: CRACK_HALF_H + 7.5, seed: 2.9, hot: true },
        { anchorDy: -15, side: -1, tipDx: -13.5, tipDy: -22.5, seed: 4.3, hot: true },
        { anchorDy: -11, side: 1, tipDx: 14.0, tipDy: -18.5, seed: 5.7, hot: false },
        { anchorDy: -2, side: -1, tipDx: -16.5, tipDy: -5.5, seed: 7.1, hot: true },
        { anchorDy: 3, side: 1, tipDx: 16.0, tipDy: 6.5, seed: 8.6, hot: true },
        { anchorDy: 12, side: -1, tipDx: -12.5, tipDy: 19.0, seed: 10.2, hot: false },
        { anchorDy: 14, side: 1, tipDx: 12.0, tipDy: 21.5, seed: 11.8, hot: false },
    ]

    const drawCrackSegment = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        seed: number,
        prog: number,
        alpha: number,
        glowHot: boolean
    ) => {
        if (prog <= 0.02 || alpha <= 0.02) return
        const R = RIFT_PALETTE
        const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.45))
        const maxS = Math.max(1, Math.round(steps * Math.min(1, prog)))
        let prevX = Math.round(x0)
        let prevY = Math.round(y0)
        for (let s = 1; s <= maxS; s++) {
            const f = s / steps
            const env = Math.sin(f * Math.PI)
            const jitter =
                (Math.sin(f * 13.5 + seed * 2.3) * 1.55 + Math.cos(f * 24.0 - seed * 1.7) * 0.75) * env
            const nx = Math.round(x0 + (x1 - x0) * f + jitter)
            const ny = Math.round(y0 + (y1 - y0) * f + Math.sin(f * 9.5 + seed) * 0.65 * env)
            const spanSteps = Math.max(1, Math.abs(nx - prevX), Math.abs(ny - prevY))
            for (let k = 0; k <= spanSteps; k++) {
                const kf = k / spanSteps
                const px = Math.round(prevX + (nx - prevX) * kf)
                const py = Math.round(prevY + (ny - prevY) * kf)
                const segAlpha = alpha * (1 - f * 0.52)
                blendSkyPx(px - 1, py, R.voidDeep, segAlpha * 0.92)
                blendSkyPx(px + 1, py, R.rimDark, segAlpha * 0.72)
                blendSkyPx(px, py + 1, R.crackShadow, segAlpha * 0.80)
                blendSkyPx(px, py, glowHot && f < 0.55 ? R.whiteHot : f < 0.72 ? R.rimHot : R.rimMain, segAlpha)
            }
            prevX = nx
            prevY = ny
        }
    }

    const drawDimensionalRiftBack = () => {
        if (!isRiftActive || crackAlpha <= 0.02) return
        const R = RIFT_PALETTE

        // 1. Draw the central space-time crack spine when tearing open or after snapping shut
        if (riftOpenW < 0.96) {
            const spineSpan = Math.round(CRACK_HALF_H * crackDrawProg)
            for (let dy = -spineSpan; dy <= spineSpan; dy++) {
                const sx = Math.round(riftX + getCrackSpineDx(dy))
                const py = riftY + dy
                const tipFade = 1 - (Math.abs(dy) / (CRACK_HALF_H + 3)) * 0.45
                const cAlpha = crackAlpha * tipFade
                blendSkyPx(sx - 1, py, R.voidDeep, cAlpha * 0.94)
                blendSkyPx(sx + 1, py, R.rimDark, cAlpha * 0.78)
                blendSkyPx(sx, py, Math.abs(dy) < 14 ? R.whiteHot : R.rimHot, cAlpha)
            }
        }

        // 2. Fixed-position branching cracks snapping out from the main tear (stays full size while portal closes)
        const branchProg = Math.max(0, Math.min(1, (crackDrawProg - 0.16) / 0.84))
        if (branchProg > 0.02) {
            for (const br of CRACK_BRANCHES) {
                const [lLip, rLip] = getRiftLips(br.anchorDy, riftOpenW)
                const anchorX =
                    br.side === 0
                        ? riftX + getCrackSpineDx(br.anchorDy)
                        : br.side < 0
                          ? riftX + lLip
                          : riftX + rLip
                const anchorY = riftY + br.anchorDy
                const tipX = riftX + br.tipDx
                const tipY = riftY + br.tipDy
                drawCrackSegment(anchorX, anchorY, tipX, tipY, br.seed, branchProg, crackAlpha * 0.92, br.hot)
            }
        }

        if (riftOpenW <= 0.02) return

        // 3. Crooked jagged tear cavity pulled open between the two fractured lips
        const envAlpha = Math.min(1, Math.max(riftOpenW * 1.18, crackAlpha * 0.85))
        for (let dy = -CRACK_HALF_H; dy <= CRACK_HALF_H; dy++) {
            const py = riftY + dy
            const [leftLip, rightLip] = getRiftLips(dy, riftOpenW)
            const halfSpan = Math.max(0.5, (rightLip - leftLip) * 0.5)
            const midX = (leftLip + rightLip) * 0.5
            const scanDark = (py & 1) === 0
            const innerShift = Math.floor(t * 9)
            const yFrac = Math.abs(dy) / CRACK_HALF_H

            const scanMin = Math.floor(leftLip - 6)
            const scanMax = Math.ceil(rightLip + 6)
            for (let dx = scanMin; dx <= scanMax; dx++) {
                const px = riftX + dx
                const edgeDistL = dx - leftLip
                const edgeDistR = rightLip - dx
                const edgeDist = Math.min(edgeDistL, edgeDistR)

                if (edgeDist < 0) {
                    // Outer dark space-time warp aura hugging the jagged tear rim
                    const outDist = -edgeDist
                    if (outDist <= 4.8) {
                        const waveBand = Math.sin(outDist * 2.2 - t * 8.5 + dy * 0.32)
                        if (waveBand > -0.22) {
                            const auraFade = (1 - outDist / 4.8) * envAlpha * riftOpenW
                            blendSkyPx(
                                px,
                                py,
                                outDist < 2.2 ? R.rippleMid : R.rippleOuter,
                                auraFade * (outDist < 2.2 ? 0.68 : 0.44)
                            )
                        }
                    }
                    continue
                }

                // Bright shattered white-crimson torn lip -> dark crimson void interior
                const lipWidth = 1.15 + Math.max(0, 0.5 - yFrac) * 0.5
                if (edgeDist <= lipWidth) {
                    const isWhiteSpark =
                        edgeDist <= 0.72 || yFrac > 0.76 || Math.sin(dy * 1.3 + t * 14) > 0.62
                    blendSkyPx(px, py, isWhiteSpark ? R.whiteHot : R.rimHot, envAlpha * 0.98)
                } else if (edgeDist <= lipWidth + 1.1) {
                    blendSkyPx(px, py, R.rimMain, envAlpha * 0.90)
                } else {
                    const normCenter = Math.abs(dx - midX) / Math.max(1, halfSpan)
                    const isVoidDepth = normCenter < 0.58 && Math.abs(dy) < CRACK_HALF_H * 0.72
                    const isRiftStreak = ((dx * 3 + dy * 5 + innerShift) & 15) === 0
                    let col = R.magDark
                    if (isVoidDepth) {
                        col = isRiftStreak ? R.magDark : R.voidDeep
                    } else if (normCenter > 0.76) {
                        col = scanDark ? R.rimDark : R.magMid
                    } else {
                        col = scanDark ? R.crackShadow : R.magDark
                    }
                    blendSkyPx(px, py, col, envAlpha * 0.97)
                }
            }
        }
    }

    const drawDimensionalRiftFront = () => {
        if (!isRiftActive || riftOpenW <= 0.04) return
        const R = RIFT_PALETTE
        const envAlpha = Math.min(1, riftOpenW * 1.1)

        // Draw crisp occluding front lip ONLY on the side the figure passes behind (true 3D doorway overlap)
        if (!figureHiddenInRift && !figureSteppedFree) {
            const clipSide: -1 | 1 = (isRiftEnter ? -life.flyerDir : life.flyerDir) >= 0 ? 1 : -1
            for (let dy = -CRACK_HALF_H + 2; dy <= CRACK_HALF_H - 2; dy++) {
                const [leftLip, rightLip] = getRiftLips(dy, riftOpenW)
                const lipX = Math.round(riftX + (clipSide < 0 ? leftLip : rightLip))
                const py = riftY + dy
                const yFrac = Math.abs(dy) / CRACK_HALF_H
                blendSkyPx(lipX, py, yFrac > 0.65 ? R.rimHot : R.whiteHot, envAlpha * 0.95)
                blendSkyPx(lipX + clipSide, py, R.rimMain, envAlpha * 0.72)
            }
        }

        // Subtle shattered fracture shards drifting around the outer crack periphery (never blocking figure face)
        for (let s = 0; s < 8; s++) {
            const sPhase = (t * 0.85 + s * 0.19) % 1
            const side = s % 2 === 0 ? -1 : 1
            const dirY = s < 4 ? -1 : 1
            const dist = 4 + sPhase * (10 + (s % 3) * 3)
            const sx = Math.round(riftX + side * (9.5 * riftOpenW + dist * 0.75))
            const sy = Math.round(riftY + dirY * (4 + (s % 4) * 3.8 + dist * 0.42) - sPhase * 2)
            const sAlpha = Math.sin(sPhase * Math.PI) * envAlpha * 0.90
            const col = s % 3 === 0 ? R.whiteHot : s % 3 === 1 ? R.rimMain : R.magBright
            blendSkyPx(sx, sy, col, sAlpha)
            if (s % 2 === 0) {
                blendSkyPx(sx, sy + dirY, R.voidDeep, sAlpha * 0.72)
            }
        }
    }

    drawDimensionalRiftBack()

    // Piercing crimson-white eyes glinting out from deep inside the jagged void right before stepping through
    if (isRiftEnter && fuPhase >= 0.16 && fuPhase < 0.28 && riftOpenW > 0.15) {
        const eyeFlash = Math.sin(((fuPhase - 0.16) / 0.12) * Math.PI)
        const eyeY = Math.round(riftY - 7)
        const eyeShift = life.flyerDir
        blendSkyPx(riftX - 1 + eyeShift, eyeY, C.eyeBlaze, eyeFlash)
        blendSkyPx(riftX + 1 + eyeShift, eyeY, C.eyeBlaze, eyeFlash)
        blendSkyPx(riftX - 2 + eyeShift, eyeY, C.eye, eyeFlash * 0.78)
        blendSkyPx(riftX + 2 + eyeShift, eyeY, C.eye, eyeFlash * 0.78)
    }

    // 0B. Persistent Ambient Demonic Shroud, Simmering Hover Sigil & Shadow Flame Wings
    // Ensures the figure always exudes supernatural menace even outside Kraken encounters
    const ambientPresence = figureHiddenInRift
        ? 0
        : isRiftActive
          ? isRiftEnter
              ? Math.max(0, Math.min(1, (fuPhase - 0.36) / 0.24))
              : Math.max(0, Math.min(1, (0.48 - fuPhase) / 0.24))
          : hasFlameAura
            ? Math.max(0.25, 1 - auraEnv * 0.7)
            : 1
    if (ambientPresence > 0.08) {
        const isHoverStance = !isDive && absYaw < 0.55
        const ambScroll = t * 13

        // Restrained spectral shadow-flame sheath + curling dark tendrils hugging silhouette
        const ambTop = isDive ? by - 13 : by - 19
        const ambBot = isDive ? by + 7 : by + 11
        const ambMaxX = isHoverStance ? 13 : 11
        for (let py = ambTop; py <= ambBot; py++) {
            const dy = py - by
            const vNorm = (py - ambTop) / Math.max(1, ambBot - ambTop)
            for (let dx = -ambMaxX; dx <= ambMaxX; dx++) {
                const absDx = Math.abs(dx)
                const shroudW = isDive
                    ? 6.2 - Math.abs(dy + 2) * 0.42
                    : (absDx < 5 ? 5.6 : 7.5 + vNorm * 4.2) - (dy < -10 ? (-10 - dy) * 0.65 : 0)
                const flameFlicker =
                    Math.sin(dx * 0.72 - dy * 0.42 - ambScroll * 0.78) * 1.4 +
                    Math.cos(absDx * 0.55 + dy * 0.50 - ambScroll * 1.05) * 0.9
                const driftX = isDive ? -turnDir * (1 - vNorm * 0.3) * 2.5 : life.cloakTrail * 0.22 * vNorm
                const distFromCenter = Math.abs(dx - driftX)

                const wingCurveY = -7 - Math.max(0, absDx - 6) * 0.62 + Math.sin(absDx * 0.45 - t * 4.2) * 1.0
                const inShadowWing =
                    isHoverStance &&
                    absDx >= 6 &&
                    absDx <= 12 &&
                    Math.abs(dy - wingCurveY) < (2.1 - (absDx - 6) * 0.18 + flameFlicker * 0.4)

                const inShroud = distFromCenter < shroudW + flameFlicker * 0.82 && distFromCenter > Math.max(1.5, shroudW - 2.8)
                if (!inShroud && !inShadowWing) continue

                const wispField = Math.sin(dx * 0.85 + dy * 0.45 - ambScroll * 0.92) + Math.cos(dy * 0.65 - ambScroll * 1.2) * 0.6
                if (wispField < -0.12) continue

                const col =
                    wispField > 1.08
                        ? C.auraCrimson
                        : wispField > 0.55
                          ? C.auraDark
                          : wispField > 0.20
                            ? C.auraAbyss
                            : C.auraVoid
                const alpha = (inShadowWing ? 0.50 : 0.42) * ambientPresence * (1 - vNorm * 0.25)
                blendSkyPx(bx + dx, py, col, alpha)
            }
        }
    }

    // 1. Minimal, High-Contrast Abyssal Black & Blood-Crimson Demonic Aura Flame
    if (hasFlameAura && auraEnv > 0.03) {
        const scroll = t * 24
        const auraBaseY = by + 12
        const flameTotalH = Math.round(32 + auraPower * 10)
        const topY = auraBaseY - flameTotalH
        const maxHalfScan = Math.round(13 + auraPower * 4)

        // Focused razor-edged dark void & crimson flame tongues clinging tight to the figure
        for (let py = topY; py <= auraBaseY; py++) {
            const dy = py - by
            const hProg = Math.max(0, Math.min(1, (auraBaseY - py) / Math.max(1, flameTotalH)))

            // Silhouette-hugging flame sheath: broadens cleanly over armored shoulders, tapers into sharp upper tongues
            const bodyProfile =
                hProg < 0.22
                    ? 5.2 + (hProg / 0.22) * 5.2
                    : hProg < 0.52
                      ? 10.4 - (hProg - 0.22) * 3.0
                      : Math.max(1.2, 9.5 * Math.pow(1 - (hProg - 0.52) / 0.48, 0.88))
            const flameWidth = bodyProfile * (0.72 + 0.28 * auraPower)

            const sway =
                Math.sin(hProg * 7.5 - scroll * 0.72) * (1.1 + hProg * 1.8) +
                Math.cos(hProg * 12.5 - scroll * 1.08) * 0.65

            for (let dx = -maxHalfScan; dx <= maxHalfScan; dx++) {
                const absDx = Math.abs(dx - sway * 0.45)
                const edgeNoise =
                    Math.sin(dy * 0.46 - scroll * 0.92 + Math.abs(dx) * 0.55) * 1.65 +
                    Math.cos(dx * 0.78 + dy * 0.32 - scroll * 1.18) * 1.05
                const effWidth = flameWidth + edgeNoise * (0.85 + hProg * 0.55)
                if (absDx > effWidth) continue

                const innerDist = absDx / Math.max(0.8, effWidth)
                // Carve sharp hollow dark-flame tongues near the top spires so tips whip cleanly
                const tongueField =
                    Math.sin(dx * 0.68 - dy * 0.38 - scroll * 0.88) * 0.55 +
                    Math.cos(Math.abs(dx) * 0.82 + dy * 0.48 - scroll * 1.24) * 0.45
                if (hProg > 0.64 && tongueField < -0.18 + (hProg - 0.64) * 1.2) continue

                const heat = (1 - innerDist * 0.78) * (1 - hProg * 0.42) + tongueField * 0.34
                if (heat < 0.06) continue

                let col = C.auraVoid
                let alpha = 0.88 * auraEnv
                if (heat > 0.96 && hProg < 0.48 && innerDist < 0.55) {
                    col = C.auraCore
                    alpha = 0.96 * auraEnv
                } else if (heat > 0.76 && hProg < 0.66) {
                    col = C.auraBright
                    alpha = 0.94 * auraEnv
                } else if (heat > 0.54) {
                    col = C.auraCrimson
                    alpha = 0.92 * auraEnv
                } else if (heat > 0.34) {
                    col = C.auraDark
                    alpha = 0.90 * auraEnv
                } else if (heat > 0.18) {
                    col = C.auraAbyss
                    alpha = 0.88 * auraEnv
                } else {
                    col = C.auraVoid
                    alpha = 0.84 * auraEnv
                }

                blendSkyPx(bx + dx, py, col, alpha)
            }
        }
    }

    // 1B. Gate of Swords High-Res Pixelated Magic Circles & Dimensional Portals Summoned Behind the Sovereign
    if (life.encounterActive && ekAura === "gate_barrage" && euAura >= 0.08 && euAura < 0.90 && !figureHiddenInRift) {
        const P_GATE = PORTAL_PALETTE
        const { kx, baseWaterY, scale } = getKrakenMetrics(artW, scene.artH, scene.waterTop, life.krakenNormX, life.krakenNormY)
        const kWaterY = baseWaterY + Math.round(Math.sin(t * 2.2) * 0.7)
        const kHeadX = kx + Math.round(life.krakenPose.headOffX * scale)
        const portals = getSwordGatePortals(bx, by, kHeadX, kWaterY, scale, artW, hzTop)

        // Subtle Summoner's Arcane Halo behind the Sovereign during Gate casting
        if (euAura < 0.82) {
            const haloEnv = euAura < 0.16 ? (euAura - 0.08) / 0.08 : euAura > 0.70 ? (0.82 - euAura) / 0.12 : 1
            const haloR = 13.5
            const haloSteps = 44
            for (let h = 0; h < haloSteps; h++) {
                const a = (h / haloSteps) * Math.PI * 2 + t * 0.9
                const px = Math.round(bx + Math.cos(a) * haloR)
                const py = Math.round(by - 5 + Math.sin(a) * haloR * 0.65)
                if (h % 4 === 0) {
                    blendSkyPx(px, py, P_GATE.goldWhite, haloEnv * 0.62)
                } else if (h % 2 === 0) {
                    blendSkyPx(px, py, P_GATE.goldMid, haloEnv * 0.36)
                }
                if (h % 11 === 0) {
                    blendSkyPx(Math.round(bx + Math.cos(a) * (haloR + 1.5)), Math.round(by - 5 + Math.sin(a) * (haloR + 1.5) * 0.65), P_GATE.crimsonBright, haloEnv * 0.55)
                }
            }
        }

        const drawEllipseSeg = (
            x0: number,
            y0: number,
            x1: number,
            y1: number,
            col: number,
            a: number
        ) => {
            const sCount = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.45))
            for (let k = 0; k <= sCount; k++) {
                const f = k / sCount
                blendSkyPx(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), col, a)
            }
        }

        for (let i = 0; i < portals.length; i++) {
            const pt = portals[i]
            if (euAura < pt.openAt || euAura > pt.closeAt) continue
            const openU = Math.min(1, (euAura - pt.openAt) / 0.075)
            const openEnv = easeOutCubic(openU)
            const closeEnv = euAura > pt.closeAt - 0.09 ? Math.max(0, (pt.closeAt - euAura) / 0.09) : 1
            const scaleR = pt.r * openEnv * (0.45 + 0.55 * closeEnv)
            const alpha = Math.min(1, openEnv * 1.4) * closeEnv
            if (scaleR < 1.2 || alpha <= 0.04) continue

            const dxT = pt.tx - pt.x
            const dyT = pt.ty - pt.y
            const lenT = Math.hypot(dxT, dyT) || 1
            const dirX = dxT / lenT
            const dirY = dyT / lenT
            const perpX = -dirY
            const perpY = dirX
            const minorRatio = pt.isGrand ? 0.48 : 0.56
            const scanR = Math.ceil(scaleR + 3.8)
            const isEmerging = euAura >= pt.emergeAt - 0.03 && euAura <= pt.launchAt + 0.04
            const spinAng = t * 1.85 * pt.spinDir + pt.seed
            const segCount = pt.isGrand ? 24 : 16

            for (let oy = -scanR; oy <= scanR; oy++) {
                for (let ox = -scanR; ox <= scanR; ox++) {
                    const projMaj = ox * perpX + oy * perpY
                    const projMin = ox * dirX + oy * dirY
                    const normDist = Math.hypot(projMaj / scaleR, projMin / (scaleR * minorRatio))
                    if (normDist > 1.32) continue

                    const px = pt.x + ox
                    const py = pt.y + oy
                    const ang = Math.atan2(projMin / minorRatio, projMaj)
                    const relAng = ang - spinAng
                    const rawSector = ((relAng / (Math.PI * 2)) * segCount) % segCount
                    const sectorPos = rawSector < 0 ? rawSector + segCount : rawSector
                    const sectorIdx = Math.floor(sectorPos)
                    const sectorFrac = sectorPos - sectorIdx
                    const isMortarGap = sectorFrac < 0.16 || sectorFrac > 0.84
                    const cardSpire = Math.max(0, Math.cos(relAng * 4)) // 4 cardinal arcane spires

                    if (normDist > 1.03) {
                        // Crisp 4-Cardinal Diamond Crown Spires + Quantized Outer Star Ticks
                        if (cardSpire > 0.72 && normDist <= 1.03 + (cardSpire - 0.72) * 0.95) {
                            const spireCol = normDist > 1.18 ? P_GATE.goldWhite : cardSpire > 0.88 ? P_GATE.goldBright : P_GATE.crimsonBright
                            blendSkyPx(px, py, spireCol, alpha * 0.92)
                        } else if (normDist <= 1.14 && !isMortarGap && (sectorIdx & 1) === 0) {
                            blendSkyPx(px, py, pt.isGrand ? P_GATE.goldBright : P_GATE.ringCrimson, alpha * 0.44)
                        }
                    } else if (normDist >= 0.84) {
                        // Crisp Engraved Runic Glyph Brick Ring with dark separator grooves
                        if (normDist > 0.98 && (sectorIdx & 1) === 1) continue
                        if (isMortarGap && normDist < 0.97) {
                            blendSkyPx(px, py, P_GATE.ringDark, alpha * 0.82)
                        } else {
                            const glyphCore = sectorIdx % 3 === 0
                            const col =
                                openU < 0.38 || (glyphCore && normDist > 0.88 && normDist < 0.96)
                                    ? P_GATE.goldWhite
                                    : (sectorIdx & 1) === 0
                                      ? P_GATE.goldBright
                                      : pt.isGrand
                                        ? P_GATE.crimsonBright
                                        : P_GATE.goldMid
                            blendSkyPx(px, py, col, alpha * 0.98)
                        }
                    } else if (normDist >= 0.56 && normDist <= 0.69) {
                        // Counter-Rotating Inner Bead & Cipher Ring (accent-tinted per weaponStyle)
                        const innerCount = pt.isGrand ? 16 : 12
                        const rawInner = (((ang + spinAng * 1.4) / (Math.PI * 2)) * innerCount) % innerCount
                        const innerPos = rawInner < 0 ? rawInner + innerCount : rawInner
                        const innerIdx = Math.floor(innerPos)
                        const innerSub = innerPos - innerIdx
                        if (innerSub < 0.24) {
                            blendSkyPx(px, py, P_GATE.voidInner, alpha * 0.7)
                        } else {
                            const accentCol =
                                pt.isGrand
                                    ? P_GATE.ringCrimson
                                    : pt.weaponStyle === 2
                                      ? P_GATE.runeCyan
                                      : pt.weaponStyle === 3
                                        ? P_GATE.steelEdge
                                        : pt.weaponStyle === 4
                                          ? P_GATE.crimsonBright
                                          : P_GATE.ringCrimson
                            const col = (innerIdx & 1) === 0 ? P_GATE.goldBright : accentCol
                            blendSkyPx(px, py, col, alpha * 0.92)
                        }
                    } else if (pt.isGrand && normDist >= 0.39 && normDist <= 0.47) {
                        // Third Innermost Imperial Crown Ring exclusive to Grand Gate
                        const coreBrick = (Math.floor(((ang - spinAng * 2) / (Math.PI * 2)) * 12) & 1) === 0
                        blendSkyPx(px, py, coreBrick ? P_GATE.goldWhite : P_GATE.crimsonBright, alpha * 0.92)
                    } else {
                        // Deep Dimensional Void Aperture with Ordered Pixel Spiral Dither + Golden Weapon Slit
                        const swirl = Math.sin(ang * 4 - t * 7.2 * pt.spinDir + pt.seed + normDist * 5)
                        const checker = ((px + py) & 1) === 0
                        if (isEmerging && Math.abs(projMin) <= 1.25 && Math.abs(projMaj) <= scaleR * 0.44) {
                            blendSkyPx(
                                px,
                                py,
                                Math.abs(projMin) < 0.65
                                    ? pt.weaponStyle === 2 && !pt.isGrand
                                        ? P_GATE.runeCyanCore
                                        : P_GATE.goldWhite
                                    : P_GATE.goldBright,
                                alpha * 0.98
                            )
                        } else {
                            blendSkyPx(
                                px,
                                py,
                                normDist > 0.32 && swirl > 0.35 && checker ? P_GATE.voidInner : P_GATE.voidCore,
                                alpha * 0.95
                            )
                        }
                    }
                }
            }

            // Crisp Counter-Rotating Sacred Geometry Polygons + Glowing Vertex Jewel Nodes
            const sigilR = scaleR * 0.80
            const polyVerts = pt.isGrand ? 6 : 8
            const sigilAng0 = -spinAng * 0.85
            const sigPts: Array<{ x: number; y: number }> = []
            for (let k = 0; k < polyVerts; k++) {
                const a = sigilAng0 + (k * Math.PI * 2) / polyVerts
                const lx = Math.cos(a) * sigilR
                const ly = Math.sin(a) * sigilR * minorRatio
                sigPts.push({
                    x: pt.x + perpX * lx + dirX * ly,
                    y: pt.y + perpY * lx + dirY * ly,
                })
            }
            if (pt.isGrand) {
                // Grand Gate: Dual interlocking Crimson-Gold Hexagram + Counter-Rotating Sacred Square + 8 Radial Spokes
                for (let k = 0; k < 3; k++) {
                    const a1 = sigPts[(k * 2) % 6]
                    const b1 = sigPts[((k + 1) * 2) % 6]
                    const a2 = sigPts[(k * 2 + 1) % 6]
                    const b2 = sigPts[((k + 1) * 2 + 1) % 6]
                    drawEllipseSeg(a1.x, a1.y, b1.x, b1.y, P_GATE.crimsonBright, alpha * 0.88)
                    drawEllipseSeg(a2.x, a2.y, b2.x, b2.y, P_GATE.goldBright, alpha * 0.86)
                }
                const sqR = scaleR * 0.56
                const sqPts: Array<{ x: number; y: number }> = []
                for (let s = 0; s < 4; s++) {
                    const sa = spinAng * 1.15 + (s * Math.PI) / 2
                    const sx = Math.cos(sa) * sqR
                    const sy = Math.sin(sa) * sqR * minorRatio
                    sqPts.push({ x: pt.x + perpX * sx + dirX * sy, y: pt.y + perpY * sx + dirY * sy })
                }
                for (let s = 0; s < 4; s++) {
                    drawEllipseSeg(sqPts[s].x, sqPts[s].y, sqPts[(s + 1) % 4].x, sqPts[(s + 1) % 4].y, P_GATE.goldWhite, alpha * 0.78)
                }
                for (let sp = 0; sp < 8; sp++) {
                    const ra = spinAng + (sp * Math.PI) / 4
                    const x0 = pt.x + perpX * Math.cos(ra) * scaleR * 0.45 + dirX * Math.sin(ra) * scaleR * 0.45 * minorRatio
                    const y0 = pt.y + perpY * Math.cos(ra) * scaleR * 0.45 + dirY * Math.sin(ra) * scaleR * 0.45 * minorRatio
                    const x1 = pt.x + perpX * Math.cos(ra) * scaleR * 0.84 + dirX * Math.sin(ra) * scaleR * 0.84 * minorRatio
                    const y1 = pt.y + perpY * Math.cos(ra) * scaleR * 0.84 + dirY * Math.sin(ra) * scaleR * 0.84 * minorRatio
                    drawEllipseSeg(x0, y0, x1, y1, P_GATE.goldMid, alpha * 0.52)
                }
            } else {
                // Flanking Gates: Crisp Interlocking Dual-Square Octagram
                const polyColA =
                    pt.weaponStyle === 2
                        ? P_GATE.runeCyan
                        : pt.weaponStyle === 3
                          ? P_GATE.steelEdge
                          : pt.weaponStyle === 4
                            ? P_GATE.crimsonBright
                            : P_GATE.ringCrimson
                const polyColB = pt.weaponStyle === 4 ? P_GATE.goldBright : P_GATE.goldMid
                for (let k = 0; k < 4; k++) {
                    const a1 = sigPts[(k * 2) % 8]
                    const b1 = sigPts[((k + 1) * 2) % 8]
                    const a2 = sigPts[(k * 2 + 1) % 8]
                    const b2 = sigPts[((k + 1) * 2 + 1) % 8]
                    drawEllipseSeg(a1.x, a1.y, b1.x, b1.y, polyColA, alpha * 0.78)
                    drawEllipseSeg(a2.x, a2.y, b2.x, b2.y, polyColB, alpha * 0.78)
                }
            }
            // Glowing Corner Jewel Nodes at Polygon Vertices
            for (let k = 0; k < polyVerts; k += pt.isGrand ? 1 : 2) {
                const vx = Math.round(sigPts[k].x)
                const vy = Math.round(sigPts[k].y)
                blendSkyPx(vx, vy, pt.weaponStyle === 2 && !pt.isGrand ? P_GATE.runeCyanCore : P_GATE.goldWhite, alpha * 0.96)
            }

            // Orbiting Pixelated Mana Dust Motes around Each Open Portal
            const moteCount = pt.isGrand ? 8 : 4
            for (let m = 0; m < moteCount; m++) {
                const ma = spinAng * 1.4 + (m / moteCount) * Math.PI * 2 + pt.seed
                const mr = scaleR * (1.06 + 0.16 * Math.sin(t * 6 + m * 1.7))
                const mx = Math.round(pt.x + perpX * Math.cos(ma) * mr + dirX * Math.sin(ma) * mr * minorRatio)
                const my = Math.round(pt.y + perpY * Math.cos(ma) * mr + dirY * Math.sin(ma) * mr * minorRatio)
                const moteAccent =
                    pt.weaponStyle === 2 && !pt.isGrand
                        ? P_GATE.runeCyanCore
                        : pt.weaponStyle === 3 && !pt.isGrand
                          ? P_GATE.steelEdge
                          : P_GATE.crimsonBright
                blendSkyPx(mx, my, m % 2 === 0 ? P_GATE.goldWhite : moteAccent, alpha * 0.88)
            }

            // Portal Ignition Shock-Ring Flare when tearing open
            if (openU < 0.85) {
                const flareR = pt.r * (0.4 + openU * 1.05)
                const fAlpha = (1 - openU / 0.85) * 0.85
                const fSteps = Math.max(20, Math.round(flareR * 3.8))
                for (let f = 0; f < fSteps; f++) {
                    const fa = (f / fSteps) * Math.PI * 2
                    const fxPt = Math.round(pt.x + Math.cos(fa) * perpX * flareR + Math.sin(fa) * dirX * flareR * minorRatio)
                    const fyPt = Math.round(pt.y + Math.cos(fa) * perpY * flareR + Math.sin(fa) * dirY * flareR * minorRatio)
                    blendSkyPx(fxPt, fyPt, f % 2 === 0 ? P_GATE.goldWhite : P_GATE.goldBright, fAlpha)
                }
            }
        }
    }

    // 1C. Combat Teleportation Dodge VFX (Departure Decoy Afterimage + Mini Warp Tears + Distortion Conduit)
    const drawMiniWarpCrack = (cx: number, cy: number, halfH: number, openW: number, alpha: number, seed: number) => {
        if (alpha <= 0.04) return
        const R = RIFT_PALETTE
        for (let dy = -halfH; dy <= halfH; dy++) {
            const yn = dy / Math.max(1, halfH)
            const spine = Math.sin(yn * 5.2 + seed) * 1.9 + Math.cos(yn * 11.4 - seed) * 0.85
            const cavity = Math.max(0, 1 - yn * yn) * 3.4 * openW
            const py = Math.round(cy + dy)
            const lLip = spine - cavity
            const rLip = spine + cavity
            for (let dx = Math.floor(lLip - 1); dx <= Math.ceil(rLip + 1); dx++) {
                const px = Math.round(cx + dx)
                if (dx < lLip || dx > rLip) {
                    blendSkyPx(px, py, R.rimMain, alpha * 0.68)
                } else if (dx <= lLip + 0.8 || dx >= rLip - 0.8 || cavity < 0.6) {
                    blendSkyPx(px, py, Math.abs(yn) < 0.55 ? R.whiteHot : R.rimHot, alpha * 0.96)
                } else {
                    blendSkyPx(px, py, R.voidDeep, alpha * 0.94)
                }
            }
        }
        // Horizontal snap-flash flare across center of crack
        if (openW > 0.25) {
            const flashSpan = Math.round(5 + openW * 6)
            for (let fxOff = -flashSpan; fxOff <= flashSpan; fxOff++) {
                const fa = alpha * (1 - Math.abs(fxOff) / (flashSpan + 1)) * 0.85
                blendSkyPx(Math.round(cx + fxOff), Math.round(cy), Math.abs(fxOff) < 3 ? R.whiteHot : R.rimHot, fa)
            }
        }
    }

    let arrivalWarpShimmer = 0
    if (life.warpBlinks.length > 0) {
        const R = RIFT_PALETTE
        for (let b = 0; b < life.warpBlinks.length; b++) {
            const wb = life.warpBlinks[b]
            const uBlink = Math.max(0, Math.min(1, wb.age / Math.max(0.1, wb.life)))
            if (uBlink >= 1) continue

            // Arrival shimmer active right after arriving
            if (wb.age < 0.20) {
                arrivalWarpShimmer = Math.max(arrivalWarpShimmer, 1 - wb.age / 0.20)
            }

            // A. Departure Shadow-Mirage Decoy (glitches at fromX, fromY then shatters when Kraken strikes!)
            const shatterElapsed = wb.age - wb.shatterAt
            if (shatterElapsed < 0) {
                // Shimmering glitch decoy standing where Sovereign was before teleporting
                const preU = wb.age / Math.max(0.05, wb.shatterAt)
                const decoyAlpha = 0.82 * (1 - preU * 0.25)
                const glitchTick = Math.floor(t * 48)
                const putDecoyPx = (pxX: number, pxY: number, col: number) => {
                    const rowShear = Math.round(Math.sin(pxY * 1.7 + glitchTick * 2.3 + b) * (1.2 + preU * 1.4))
                    const isRim = ((pxX + pxY + glitchTick) & 3) === 0
                    const dCol = isRim ? C.auraBright : mixPacked(col, C.auraVoid, 0.45)
                    blendSkyPx(pxX + rowShear, pxY, dCol, decoyAlpha)
                }
                renderCreaturePose(putDecoyPx, Math.round(wb.fromX), Math.round(wb.fromY), wb.yaw, wb.cloakTrail, wb.cloakLift, false, 0.28)
            } else if (shatterElapsed < 0.36) {
                // Kraken strike hits empty mirage — shadow decoy bursts into fractured obsidian/crimson shards!
                const shU = shatterElapsed / 0.36
                const shAlpha = (1 - Math.pow(shU, 1.3)) * 0.96
                for (let k = 0; k < 14; k++) {
                    const ang = (k / 14) * Math.PI * 2 + b * 1.3
                    const dist = 2 + easeOutCubic(shU) * (12 + (k % 3) * 4)
                    const sx = Math.round(wb.fromX + Math.cos(ang) * dist)
                    const sy = Math.round(wb.fromY - 3 + Math.sin(ang) * dist * 0.85)
                    blendSkyPx(sx, sy, k % 3 === 0 ? R.whiteHot : k % 2 === 0 ? C.auraBright : C.auraVoid, shAlpha)
                    if (shU < 0.6) {
                        blendSkyPx(Math.round(wb.fromX + Math.cos(ang) * (dist * 0.6)), Math.round(wb.fromY - 3 + Math.sin(ang) * (dist * 0.6) * 0.85), C.auraCrimson, shAlpha * 0.68)
                    }
                }
            }

            // B. Departure Compact Dimensional Crack snapping shut at fromX, fromY
            if (wb.age < 0.44) {
                const depU = wb.age / 0.44
                const depOpen = depU < 0.25 ? 1 - depU / 0.25 * 0.2 : Math.max(0, 1 - (depU - 0.25) / 0.45)
                const depAlpha = 1 - Math.pow(depU, 1.4)
                drawMiniWarpCrack(wb.fromX, wb.fromY - 3, 12, depOpen, depAlpha * 0.92, b * 2.7 + 1.1)
            }

            // C. Space-Time Fracture Conduit bridging departure -> arrival (first 0.26s)
            if (wb.age < 0.26) {
                const conU = wb.age / 0.26
                const conAlpha = (1 - conU) * 0.88
                const dx = wb.toX - wb.fromX
                const dy = wb.toY - wb.fromY
                const steps = Math.max(6, Math.min(22, Math.round(Math.hypot(dx, dy) * 0.42)))
                for (let s = 1; s < steps; s++) {
                    const f = s / steps
                    const jag = Math.sin(f * 15 + b * 4 + t * 28) * 1.8
                    const dist = Math.hypot(dx, dy) || 1
                    const px = Math.round(wb.fromX + dx * f + (-dy / dist) * jag)
                    const py = Math.round(wb.fromY - 3 + dy * f + (dx / dist) * jag)
                    blendSkyPx(px, py, s % 3 === 0 ? R.whiteHot : s % 2 === 0 ? R.rimMain : C.auraVoid, conAlpha * Math.sin(f * Math.PI))
                }
            }

            // D. Arrival Dimensional Crack tearing open behind Sovereign at toX, toY
            if (wb.age < 0.46) {
                const arrU = wb.age / 0.46
                const arrOpen = arrU < 0.22 ? easeOutCubic(arrU / 0.22) : Math.max(0, 1 - (arrU - 0.22) / 0.55)
                const arrAlpha = arrU < 0.14 ? 1 : 1 - Math.pow((arrU - 0.14) / 0.86, 1.3)
                drawMiniWarpCrack(wb.toX, wb.toY - 3, 14, arrOpen, arrAlpha * 0.96, b * 3.1 + 4.5)
            }
        }
    }

    // 2. Render Crisp Foreground Figure & Cloak (3D doorway clipping cleanly through the jagged space-time lips)
    if (!figureHiddenInRift) {
        const travelDir = life.flyerDir
        const emergeProg = isRiftEnter
            ? Math.max(0, Math.min(1, (fuPhase - 0.22) / 0.32))
            : isRiftExit
              ? Math.max(0, Math.min(1, (fuPhase - 0.26) / 0.38))
              : 0

        const putFigurePx = (pxX: number, pxY: number, col: number) => {
            if (isRiftActive && !figureSteppedFree) {
                const dy = Math.max(-CRACK_HALF_H, Math.min(CRACK_HALF_H, pxY - riftY))
                const [leftLip, rightLip] = getRiftLips(dy, riftOpenW)
                const relX = pxX - riftX

                if (isRiftEnter) {
                    // Moving out along travelDir: clip trailing pixels still behind the near doorway lip
                    const behindTrailingLip = travelDir >= 0 ? relX < leftLip - 0.35 : relX > rightLip + 0.35
                    if (behindTrailingLip) return

                    // Depth-darkening while stepping out of the abyssal void cavity
                    const voidShadow = Math.max(0, (1 - emergeProg * 1.45) * 0.62)
                    if (voidShadow > 0.05) {
                        const isInsideVoid = relX >= leftLip && relX <= rightLip
                        if (isInsideVoid) {
                            plotPx(pxX, pxY, mixPacked(col, RIFT_PALETTE.voidDeep, voidShadow))
                            return
                        }
                    }
                } else if (isRiftExit) {
                    // Moving into rift along travelDir: clip leading pixels that crossed past the far lip
                    const pastFarLip = travelDir >= 0 ? relX > rightLip + 0.35 : relX < leftLip - 0.35
                    if (pastFarLip && emergeProg > 0.14) return

                    // Sink smoothly into void darkness as the figure steps deep into the rift
                    const inThreshold = relX >= leftLip && relX <= rightLip
                    const voidSink = inThreshold ? Math.min(0.82, Math.max(0, (emergeProg - 0.32) * 1.55)) : 0
                    if (voidSink > 0.05) {
                        plotPx(pxX, pxY, mixPacked(col, RIFT_PALETTE.voidDeep, voidSink))
                        return
                    }
                }
            }
            if (arrivalWarpShimmer > 0.06 && ((pxX + pxY) & 1) === 0) {
                plotPx(pxX, pxY, mixPacked(col, RIFT_PALETTE.rimHot, arrivalWarpShimmer * 0.55))
                return
            }
            plotPx(pxX, pxY, col)
        }
        renderCreaturePose(putFigurePx, figBx, by, yaw, life.cloakTrail, life.cloakLift, isDive, -1)
    }

    // Subtle crimson space-time summoning sparks projecting toward the crack before exit
    if (isRiftExit && fuPhase < 0.32) {
        const sumAlpha = Math.sin((fuPhase / 0.32) * Math.PI) * 0.92
        const handX = figBx + life.flyerDir * 6
        const handY = by - 4
        drawCrackSegment(handX, handY, riftX - life.flyerDir * 3, riftY, 3.2, 1, sumAlpha * 0.65, true)
        blendSkyPx(handX, handY, RIFT_PALETTE.whiteHot, sumAlpha)
        blendSkyPx(handX + life.flyerDir, handY - 1, RIFT_PALETTE.rimMain, sumAlpha * 0.85)
    }

    drawDimensionalRiftFront()

    // 2B. Glowing Eye Flare Radiance When Awakened Eyes Blaze
    const standoffGlow =
        life.encounterActive && ekAura === "tense_standoff" && euAura >= 0.18 && euAura < 0.80
            ? Math.sin(((euAura - 0.18) / 0.62) * Math.PI) * 0.92
            : 0
    if ((hasFlameAura && auraEnv > 0.08) || standoffGlow > 0.08) {
        const effEyeGlow = Math.max(auraEnv, standoffGlow)
        if (absYaw < 0.72) {
            const eyeY = by - 10
            const leftEx = absYaw < 0.24 ? figBx - 1 : figBx
            const rightEx = absYaw < 0.24 ? figBx + 1 : figBx + 2 * turnDir
            blendSkyPx(leftEx - 1, eyeY, C.auraCore, effEyeGlow * 0.88)
            blendSkyPx(rightEx + 1, eyeY, C.auraCore, effEyeGlow * 0.88)
            blendSkyPx(leftEx, eyeY - 1, C.auraBright, effEyeGlow * 0.62)
            blendSkyPx(rightEx, eyeY - 1, C.auraBright, effEyeGlow * 0.62)
        }
    }

    // 3. Conjured Abyssal Crimson Gauntlet Blades, Gauntlet Sparks, Abyssal Lightning & Rising Void-Flame Embers
    const hasConjuredBlades =
        life.encounterActive &&
        ((ekAura === "tentacle_snare" && euAura >= 0.36 && euAura < 0.56) ||
            (ekAura === "abyssal_duel" && euAura >= 0.24 && euAura < 0.50) ||
            (ekAura === "kraken_ambush" && euAura >= 0.48 && euAura < 0.74))
    if (hasConjuredBlades) {
        const handDist = absYaw < 0.24 ? 11 : 9
        const handY = by + (absYaw < 0.24 ? -8 : -7)
        for (const bSign of [-1, 1] as const) {
            const hx = figBx + bSign * handDist
            const bladeLen = ekAura === "kraken_ambush" ? 11 : 9
            for (let b = 0; b < bladeLen; b++) {
                const bxPt = hx + bSign * Math.round(b * 0.75)
                const byPt = handY + Math.round(b * 0.65)
                const bCol = b < 2 ? C.auraBlaze : b < 5 ? C.auraCore : b < 8 ? C.auraBright : C.auraCrimson
                blendSkyPx(bxPt, byPt, bCol, 0.95 - b * 0.05)
                blendSkyPx(bxPt - bSign, byPt, C.auraVoid, 0.68)
            }
        }
    }

    if ((hasFlameAura && auraEnv > 0.08) || standoffGlow > 0.08) {
        const sparkStrength = Math.max(auraEnv, standoffGlow)
        if (euAura >= 0.16 && euAura < 0.85) {
            const handDist = absYaw < 0.24 ? 11 : 9
            const handYOffset = absYaw < 0.24 ? -9 : -8
            for (const pSign of [-1, 1] as const) {
                const px = figBx + pSign * handDist
                const py = by + handYOffset
                blendSkyPx(px, py, C.auraBlaze, sparkStrength * 0.96)
                blendSkyPx(px + pSign, py, C.auraCore, sparkStrength * 0.86)
                blendSkyPx(px, py - 1, C.auraBright, sparkStrength * 0.80)
                blendSkyPx(px, py + 1, C.auraCrimson, sparkStrength * 0.72)

                // Crackling abyssal lightning snapping around gauntlets & crown during peak clash surges
                if (hasFlameAura && (burstSpike > 0.04 || ekAura === "abyssal_cataclysm" || ekAura === "gate_barrage" || ekAura === "abyssal_scythe" || Math.sin(t * 16 + pSign * 2.1) > 0.35)) {
                    drawPixelLightning(
                        px,
                        py - 1,
                        bx + pSign * 6,
                        by - 19,
                        pSign * 7 + 5,
                        C.auraCore,
                        C.auraCrimson,
                        Math.min(1, auraEnv) * 0.88,
                        1.9
                    )
                    if (ekAura === "gate_barrage" && euAura >= 0.12 && euAura < 0.74) {
                        const ringTipX = bx + pSign * 22
                        const ringTipY = Math.max(8, by - 14)
                        drawPixelLightning(
                            px,
                            py,
                            ringTipX,
                            ringTipY,
                            pSign * 11 + Math.floor(t * 14),
                            PORTAL_PALETTE.goldBright,
                            C.auraCrimson,
                            Math.min(1, auraEnv) * 0.78,
                            2.2
                        )
                    }
                }
            }
        }

        // Ascending flame sparks & dark void wisps peeling off the top flame tongues
        const sparkScroll = t * 24
        for (let k = 0; k < 12; k++) {
            const side = k % 2 === 0 ? -1 : 1
            const rise = (sparkScroll + k * 4.2) % 32
            const sx = Math.round(bx + side * (3.5 + ((k * 3) % 7)) + Math.sin(t * 7.5 + k) * 1.1)
            const sy = Math.round(by + 6 - rise)
            const fade = Math.min(1, rise < 4 ? rise / 4 : (32 - rise) / 10) * Math.min(1, auraEnv)
            const col = k % 3 === 0 ? C.auraCore : k % 2 === 0 ? C.auraBright : C.auraVoid
            blendSkyPx(sx, sy, col, fade * 0.90)
            blendSkyPx(sx, sy - 1, C.auraCrimson, fade * 0.55)
        }
    }

    // 4. Rising Crimson Embers & Abyssal Shadow Wisps Drifting Around Cloak & Shoulders
    if (!figureHiddenInRift) {
        const diveFloor = isDive && absYaw >= 0.45
        for (let m = 0; m < 10; m++) {
            const mPhase = (t * (0.85 + (m % 3) * 0.18) + m * 0.13) % 1
            const side = m % 2 === 0 ? -1 : 1
            const spread = 4.5 + ((m * 3) % 8)
            const frontMoteX = bx + side * spread + Math.sin(t * 2.6 + m * 1.9) * 1.6
            const sideMoteX = bx - turnDir * (2.2 + (m % 5) * 2.1) + Math.sin(t * 2.7 + m * 1.9) * 1.5
            const mx = Math.round(frontMoteX + (sideMoteX - frontMoteX) * sYaw)
            const startY = diveFloor ? by + 3 : by + 8
            const my = Math.round(startY - mPhase * (hasFlameAura ? 24 : 15))
            const moteAlpha = Math.sin(mPhase * Math.PI) * (hasFlameAura ? 0.85 : 0.68) * (isRiftActive ? 0.55 : 1)
            const isHotSpark = m % 3 === 0
            const col = isHotSpark
                ? mPhase < 0.45
                    ? C.haloRune
                    : C.auraCrimson
                : mPhase < 0.5
                  ? C.auraDark
                  : C.auraVoid
            blendSkyPx(mx, my, col, moteAlpha)
        }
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

    const P = BLOOD_KRAKEN_PALETTE
    if (!life.bloodTransDone) {
        const tu = Math.max(0, Math.min(1, life.bloodTransAge / Math.max(0.5, life.bloodTransDur)))
        if (tu >= 0.52) {
            const { kx, baseWaterY } = getKrakenMetrics(artW, artH, waterTop, life.krakenNormX, life.krakenNormY)
            const waterY = baseWaterY + Math.round(Math.sin(t * 2.2) * 0.7)
            const wakeEnv = Math.min(1, (tu - 0.52) / 0.44)
            // Subtle stirring abyssal glow & waterline churn beneath the surface right before the Kraken peeks up
            if (tu >= 0.62) {
                const span = Math.round(6 + wakeEnv * 8)
                for (let dx = -span; dx <= span; dx++) {
                    if (((dx + Math.floor(t * 6)) & 3) === 0) continue
                    const pxX = kx + dx
                    if (pxX >= 0 && pxX < artW && waterY >= waterTop && waterY < artH) {
                        const isMid = Math.abs(dx) < span * 0.45
                        out[(waterY - waterTop) * artW + pxX] = mixPacked(
                            out[(waterY - waterTop) * artW + pxX],
                            isMid ? P.foamLight : P.foamMid,
                            wakeEnv * 0.68
                        )
                    }
                }
                if (tu >= 0.76) {
                    const eyeAlpha = Math.min(0.85, ((tu - 0.76) / 0.24) * 0.85)
                    const eyeY = Math.min(artH - 1, waterY + 2)
                    if (eyeY >= waterTop) {
                        for (const ex of [kx - 3, kx + 3]) {
                            if (ex >= 0 && ex < artW) {
                                out[(eyeY - waterTop) * artW + ex] = mixPacked(
                                    out[(eyeY - waterTop) * artW + ex],
                                    P.eyeGlow,
                                    eyeAlpha
                                )
                            }
                        }
                    }
                }
            }
            for (let i = 0; i < life.krakenBubbles.length; i++) {
                const b = life.krakenBubbles[i]
                const bx = Math.round(b.x + Math.sin(b.age * b.wobbleFreq + b.wobblePhase) * b.wobbleAmp)
                const by = Math.round(b.y)
                if (bx >= 0 && bx < artW && by >= waterTop && by < artH) {
                    out[(by - waterTop) * artW + bx] = b.size >= 2 ? P.bubbleShine : P.foamLight
                }
            }
        }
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
            const absDx = Math.abs(dx)
            const waveBit = (dx + Math.floor(t * 3.4)) & 3
            if (waveBit === 0 && absDx > 2) continue
            const rippleOffset = Math.round(Math.sin(dx * 0.44 + t * 3.8) * 0.56)
            const wy = cy + rippleOffset
            const edgeFade = absDx > span * 0.72
            const col =
                edgeFade
                    ? P.foamDark
                    : intensity > 0.75 && absDx % 3 === 0
                      ? P.foamLight
                      : waveBit === 1
                        ? P.foamMid
                        : P.foamDark
            plot(cx + dx, wy, col)
            if (absDx < span - 1 && ((dx + Math.floor(t * 2)) & 1) === 0) {
                plot(cx + dx, wy + 1, absDx < span * 0.45 ? P.reflDark : P.reflMid)
            }
            if (intensity > 0.85 && absDx < span * 0.55 && (Math.abs(dx + Math.floor(t * 5)) % 7 === 0)) {
                plot(cx + dx, wy - 1, absDx < span * 0.28 ? P.bubbleShine : P.foamLight)
            }
        }
    }

    const drawSplash = (sx: number, sy: number, prog: number, spread = 6) => {
        if (prog <= 0 || prog >= 1) return
        const arc = Math.sin(prog * Math.PI)
        const h = Math.max(2, Math.round(arc * 8 * scale))
        plot(sx - spread, sy - 1, P.foamLight)
        plot(sx + spread, sy - 1, P.foamLight)
        plot(sx - spread - 1, sy, P.foamMid)
        plot(sx + spread + 1, sy, P.foamMid)
        plot(sx - Math.max(1, spread - 3), sy - h, P.foamMid)
        plot(sx + Math.max(1, spread - 3), sy - h, P.foamMid)
        plot(sx, sy - Math.max(2, h - 1), P.foamLight)
        if (h >= 4) {
            plot(sx - 2, sy - h + 1, P.foamLight)
            plot(sx + 2, sy - h + 1, P.foamLight)
            plot(sx - 1, sy - h - 1, P.bubbleShine)
            plot(sx + 1, sy - h - 1, P.bubbleShine)
            if (h >= 6) {
                plot(sx - Math.round(spread * 0.65), sy - Math.round(h * 0.65), P.bubbleShine)
                plot(sx + Math.round(spread * 0.65), sy - Math.round(h * 0.65), P.bubbleShine)
            }
        }
        const ring = 3 + Math.floor(prog * 8 * scale)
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
        thickTier: number,
        hasClub = false
    ) => {
        const wholeLen = Math.round(len)
        if (wholeLen <= 0) return
        const tWeight = Math.max(0, Math.min(1, thickTier - 1))

        // Deep shadowed reflection & underwater trunk mass under tentacle root
        const reflSpan = Math.round(4 + tWeight * 2.5)
        for (let dy = 1; dy <= Math.round(7 * scale); dy++) {
            const rShift = Math.round(Math.sin(t * 2.5 + dy + phase) * 1.1)
            const hw = Math.max(1, reflSpan - Math.floor(dy * 0.6))
            for (let rx = -hw; rx <= hw; rx++) {
                if (dy > 3 && ((rx + dy) & 1) === 1) continue
                plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
            }
        }

        const baseHalf = Math.max(1, Math.round((2.2 + tWeight * 1.35) * scale))
        const steps = Math.max(wholeLen * 2 + 4, Math.round(wholeLen * 2.35))
        const stepDs = wholeLen / Math.max(1, steps)

        type TSpinePt = {
            px: number
            py: number
            nx: number
            ny: number
            rad: number
            frac: number
            sIdx: number
            inClub: boolean
        }
        const spine: TSpinePt[] = []

        // Integrate organic S-curve + true spiral curl at the distal whip/club
        let curFx = anchorX
        let curFy = anchorY
        const baseTilt = curlSign * Math.min(0.46, (bendAmp / Math.max(8, wholeLen)) * 1.35)
        for (let i = 0; i <= steps; i++) {
            const frac = i / Math.max(1, steps)
            const px = Math.round(curFx)
            const py = Math.round(curFy)

            // Tip curl intensifies cleanly past 68% length so mythical Kraken tentacles hook & coil!
            const curlProg = frac > 0.68 ? (frac - 0.68) / 0.32 : 0
            const whipSway = Math.sin(t * freq + phase - frac * 4.2) * (0.34 + frac * 0.56)
            const sCurve = baseTilt * Math.cos(frac * Math.PI * 1.18)
            const spiralCurl = curlProg > 0 ? curlSign * Math.pow(curlProg, 1.45) * (1.85 + Math.sin(t * freq * 0.8 + phase) * 0.42) : 0
            const ang = -Math.PI * 0.5 + sCurve + whipSway * 0.38 + spiralCurl

            const tx = Math.cos(ang)
            const ty = Math.sin(ang)
            // Outward dorsal normal along curlSign side
            const nx = -ty * curlSign
            const ny = tx * curlSign

            if (py >= 0 && py <= anchorY + 2) {
                const baseFlare = frac < 0.16 ? (1 - frac / 0.16) * 0.85 * scale : 0
                let taper = baseHalf * (1 - Math.pow(frac, 1.42)) + baseFlare
                let inClub = false
                if (hasClub && wholeLen > 14 * scale && frac >= 0.66 && frac <= 0.89) {
                    const clubU = (frac - 0.66) / 0.23
                    const clubWave = Math.sin(clubU * Math.PI)
                    taper += clubWave * (1.55 * scale)
                    inClub = clubWave > 0.45
                }
                const rad = frac < 0.91 ? Math.max(1, Math.round(taper)) : Math.max(0, Math.round(taper))
                spine.push({ px, py, nx, ny, rad, frac, sIdx: i, inClub })
            }

            curFx += tx * stepDs
            curFy += ty * stepDs
        }

        if (spine.length === 0) return

        // Pass 1: Crisp contiguous silhouette border envelope (clipped cleanly at waterline anchorY)
        for (let i = 0; i < spine.length; i++) {
            const pt = spine[i]
            const oR = pt.rad + 1
            const oR2 = oR * oR + 0.35
            for (let oy = -oR; oy <= oR; oy++) {
                if (pt.py + oy > anchorY) continue
                for (let ox = -oR; ox <= oR; ox++) {
                    if (ox * ox + oy * oy <= oR2) {
                        plot(pt.px + ox, pt.py + oy, P.outline)
                    }
                }
            }
        }

        // Pass 2: Cylindrical cephalopod flesh, chromatophore spots, chitin armor seams, wet sheen & barnacles
        for (let i = 0; i < spine.length; i++) {
            const pt = spine[i]
            if (pt.rad === 0) {
                if (pt.py <= anchorY) {
                    plot(pt.px, pt.py, pt.frac > 0.86 ? P.bodyRim : pt.sIdx % 3 === 0 ? P.bodyLight : P.bodyMid)
                }
                continue
            }
            const isArmorSeam = pt.sIdx % 9 === 0 && pt.frac > 0.08 && pt.frac < 0.82 && !pt.inClub
            const isArmorBevel = pt.sIdx % 9 === 1 && pt.frac > 0.08 && pt.frac < 0.82 && !pt.inClub
            const r2 = pt.rad * pt.rad + 0.35
            for (let oy = -pt.rad; oy <= pt.rad; oy++) {
                if (pt.py + oy > anchorY) continue
                for (let ox = -pt.rad; ox <= pt.rad; ox++) {
                    if (ox * ox + oy * oy > r2) continue
                    // Signed projection along dorsal/ventral normal: negative = sucker/lit side, positive = spine/shadow side
                    const nProj = ox * pt.nx + oy * pt.ny
                    let col = P.bodyMid
                    if (isArmorSeam && pt.rad >= 2) {
                        col = nProj < -0.4 ? P.bodyDark : P.chitinDark
                    } else if (isArmorBevel && pt.rad >= 2 && nProj < 0.35) {
                        col = nProj < -0.5 ? P.wetHighlight : P.chitinShine
                    } else if (pt.inClub && Math.abs(nProj) < 0.45) {
                        col = pt.sIdx % 4 === 0 ? P.chromaSpot : P.bodyLight
                    } else if (nProj <= -(pt.rad - 0.55)) {
                        col = pt.sIdx % 4 === 0 ? P.wetHighlight : P.bodyRim
                    } else if (nProj < -0.25) {
                        col = P.bodyLight
                    } else if (nProj >= pt.rad - 0.55) {
                        col = P.bodyDeep
                    } else if (nProj > 0.3) {
                        col = P.bodyDark
                    } else if (pt.sIdx % 7 === 3 && pt.rad >= 2) {
                        col = tWeight > 0.35 && pt.sIdx % 14 === 3 ? P.eyeGlow : P.chromaSpot
                    } else if (((pt.px + pt.py + ox) & 3) === 0 && pt.rad >= 2) {
                        col = P.bodyDark
                    }
                    plot(pt.px + ox, pt.py + oy, col)
                }
            }

            // Encrusted pale deep-sea barnacles clustered on the lower muscular trunk
            if (pt.rad >= 2 && pt.frac > 0.05 && pt.frac < 0.44 && pt.sIdx % 10 === 4) {
                const bx = pt.px + Math.round(pt.nx * Math.max(0, pt.rad - 1))
                const by = pt.py + Math.round(pt.ny * Math.max(0, pt.rad - 1))
                if (by <= anchorY) {
                    plot(bx, by, P.barnacleMid)
                    plot(bx - Math.round(Math.sign(pt.nx) || curlSign), by, P.boneLight)
                    if (by + 1 <= anchorY) plot(bx, by + 1, P.chitinDark)
                }
            }
        }

        // Pass 3: Serrated dorsal keel spikes, 3D concave suckers with chitin hooks & club barbs
        for (let i = 0; i < spine.length; i++) {
            const pt = spine[i]
            if (pt.rad >= 1) {
                const dirX = Math.round(Math.sign(pt.nx) || curlSign)
                const dirY = Math.round(Math.sign(pt.ny))
                // Multi-pixel dorsal bone-chitin spines along outer arc (and sharper barbs along feeding club!)
                const spineInterval = pt.inClub ? 5 : 7
                if (pt.sIdx % spineInterval === 3 && pt.frac > 0.09 && pt.frac < 0.88) {
                    const bx0 = pt.px + Math.round(pt.nx * (pt.rad + 1))
                    const by0 = pt.py + Math.round(pt.ny * (pt.rad + 1))
                    if (by0 <= anchorY) {
                        plot(bx0, by0, P.chitinDark)
                        plot(bx0 + dirX, by0 - 1, pt.rad >= 2 ? P.boneLight : P.barnacleMid)
                        plot(bx0 + dirX, by0, P.outline)
                        if (pt.rad >= 2 || pt.inClub) {
                            plot(bx0, by0 - 1, P.boneDark)
                            plot(bx0 + dirX * 2, by0 - 1, pt.rad >= 3 || pt.inClub ? P.ivoryTip : P.outline)
                        }
                        if (pt.rad >= 3) {
                            plot(bx0 + dirX * 2, by0 - 2, P.outline)
                            plot(bx0 + dirX * 3, by0 - 1, P.outline)
                        }
                    }
                }

                // Detailed 3D cupped suckers along inner face (with dark pit + hooked teeth on big arms & club!)
                const suckerStride = pt.inClub ? 4 : 5
                if (pt.sIdx % suckerStride === 1 && pt.frac > 0.05 && pt.frac < 0.90) {
                    const sx = pt.px - Math.round(pt.nx * Math.max(1, pt.rad))
                    const sy = pt.py - Math.round(pt.ny * Math.max(1, pt.rad))
                    if (sy <= anchorY) {
                        const isHooked = pt.inClub || (pt.rad >= 2 && pt.sIdx % 10 === 1)
                        plot(sx, sy, isHooked ? P.suckerHook : P.sucker)
                        if (pt.rad >= 2) {
                            plot(sx - dirX, sy - dirY, isHooked ? P.ivoryTip : P.outline)
                            plot(sx, sy + 1, P.suckerPit)
                            plot(sx + dirX, sy, P.suckerDim)
                            if (pt.rad >= 3 && (pt.inClub || pt.sIdx % 10 === 1)) {
                                // Staggered twin 3D sucker cup with dark pit & rim highlight
                                plot(sx + dirX, sy - 1, P.sucker)
                                plot(sx + dirX, sy, P.suckerPit)
                                plot(sx + dirX * 2, sy - 1, P.chitinDark)
                            }
                        }
                    }
                }
            }
        }

        // Hooked bone-scythe terminal claw (aligned with tangent curl tip) & dripping sea-water droplets
        if (spine.length > 5 && wholeLen > 6) {
            const last = spine[spine.length - 1]
            const dirX = Math.round(Math.sign(last.nx) || curlSign)
            if (last.py <= anchorY) {
                plot(last.px, last.py - 1, P.ivoryTip)
                plot(last.px - dirX, last.py - 1, P.boneLight)
                plot(last.px - dirX * 2, last.py, P.barnacleMid)
                plot(last.px - dirX, last.py, P.outline)
                plot(last.px + dirX, last.py - 1, P.outline)
                plot(last.px, last.py - 2, P.outline)
                plot(last.px - dirX, last.py - 2, P.outline)
            }

            // Falling crimson seawater droplets off curled tip
            if (wholeLen > 14 * scale) {
                const dripY = last.py + 2 + (Math.floor(t * 7 + phase * 3) % 6)
                if (dripY < anchorY && dripY >= 0) {
                    blendGlobalPx(last.px - dirX, dripY, P.foamLight, 0.78)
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

        // 1. Expanding multi-crested harmonic acoustic shockwave rings blasting out of the Kraken's gaping maw
        const maxRad = Math.round(38 * scale * (0.76 + strength * 0.36))
        for (let w = 0; w < 4; w++) {
            const wavePhase = roarProg * 3.4 - w * 0.26
            if (wavePhase <= 0 || wavePhase >= 1.38) continue
            const wp = wavePhase % 1
            const radX = Math.max(4, Math.round(4 * scale + wp * maxRad))
            const radY = Math.max(3, Math.round(radX * 0.78))
            const waveFade = (1 - wp * 0.72) * strength
            if (waveFade <= 0.08) continue

            const steps = Math.max(32, Math.round(radX * 5.2))
            const harmFreq = 12 + w * 2
            for (let s = 0; s < steps; s++) {
                const ang = (s / steps) * Math.PI * 2
                // Break lower underwater half softly while beaming wide across horizon & crimson sky
                if (Math.sin(ang) > 0.56 && (s & 1) === 0) continue

                const ripple = Math.sin(ang * harmFreq + t * 30 + w * 1.7) * (1.25 * scale * (1 - wp * 0.35))
                const rX = Math.max(2, radX + ripple)
                const rY = Math.max(2, radY + ripple * 0.78)
                const cosA = Math.cos(ang)
                const sinA = Math.sin(ang)

                const rx = centerX + Math.round(cosA * rX)
                const ry = mouthY + Math.round(sinA * rY)
                if (ry > waterY + 2) continue

                const crestPulse = Math.sin(ang * (harmFreq * 0.5) - t * 24 + w)
                const isGap = wp > 0.52 && (s + Math.floor(t * 24)) % 9 === 0
                if (isGap) continue

                const col =
                    wp < 0.22
                        ? crestPulse > 0.2
                            ? P.bubbleShine
                            : P.eyeBright
                        : wp < 0.50
                          ? crestPulse > 0.35
                              ? P.eyeBright
                              : P.eyeGlow
                          : wp < 0.78
                            ? P.foamLight
                            : P.foamMid
                blendGlobalPx(rx, ry, col, waveFade * (wp < 0.38 ? 0.96 : 0.80))

                // Bright outer leading edge thickness + dark abyssal pressure wake directly inside the wavefront
                if (wp < 0.78) {
                    const ox = centerX + Math.round(cosA * (rX + 1))
                    const oy = mouthY + Math.round(sinA * (rY + 0.8))
                    if (oy <= waterY && (s & 1) === 0) {
                        blendGlobalPx(ox, oy, wp < 0.32 ? P.eyeBright : P.foamLight, waveFade * 0.52)
                    }
                    const ix = centerX + Math.round(cosA * Math.max(2, rX - 1.5))
                    const iy = mouthY + Math.round(sinA * Math.max(2, rY - 1.2))
                    if (iy <= waterY) {
                        blendGlobalPx(ix, iy, wp < 0.28 ? P.foamMid : P.reflDark, waveFade * 0.56)
                    }
                }
            }
        }

        // 2. Radial acoustic refraction rays & conical sound-shear streaks blasting from the maw
        const rayCount = 10
        for (let r = 0; r < rayCount; r++) {
            const rayAng = -Math.PI * 0.90 + (r / (rayCount - 1)) * (Math.PI * 0.80)
            const rPhase = (roarProg * 3.8 + r * 0.13) % 1
            const rStart = (5 + rPhase * 12) * scale
            const rLen = Math.round((5 + (1 - rPhase) * 7) * strength * scale)
            const rAlpha = (1 - rPhase * 0.8) * strength * 0.86
            for (let step = 0; step < rLen; step++) {
                const d = rStart + step
                const jitter = Math.sin(step * 1.4 + t * 26 + r) * 0.75
                const px = centerX + Math.round(Math.cos(rayAng) * d - Math.sin(rayAng) * jitter)
                const py = mouthY + Math.round(Math.sin(rayAng) * d * 0.82 + Math.cos(rayAng) * jitter)
                if (py <= waterY) {
                    const col = step >= rLen - 2 ? P.eyeBright : step % 2 === 0 ? P.foamLight : P.eyeGlow
                    blendGlobalPx(px, py, col, rAlpha * (0.45 + 0.55 * (step / Math.max(1, rLen))))
                }
            }
        }

        // 3. Blasting crimson sonic spray droplets & spittle clusters jetting outward from the maw
        const sprayCount = 20
        for (let d = 0; d < sprayCount; d++) {
            const dPhase = (roarProg * 3.9 + d * 0.14) % 1
            const arcAng = -Math.PI * 0.88 + (((d * 7) % sprayCount) / (sprayCount - 1)) * (Math.PI * 0.76)
            const dist = (3 + dPhase * 26 * strength) * scale
            const sx = centerX + Math.round(Math.cos(arcAng) * dist)
            const sy = mouthY + Math.round(Math.sin(arcAng) * dist * 0.82 + dPhase * dPhase * 5.5 * scale)
            if (sy <= waterY + 1) {
                const dropCol = d % 4 === 0 ? P.bubbleShine : d % 3 === 0 ? P.eyeBright : d % 2 === 0 ? P.foamLight : P.foamMid
                const dAlpha = (1 - dPhase) * strength * 0.94
                blendGlobalPx(sx, sy, dropCol, dAlpha)
                if (d % 4 === 0 && dPhase < 0.65) {
                    blendGlobalPx(sx, sy - 1, P.foamMid, dAlpha * 0.58)
                }
            }
        }

        // 4. Expanding dual foaming shock-ripples & pressure spray racing left and right along the sea surface
        for (let waveIdx = 0; waveIdx < 2; waveIdx++) {
            const rp = (roarProg * 2.6 + waveIdx * 0.48) % 1
            const rippleSpan = Math.round((7 + rp * 32 * strength) * scale)
            const rippleAlpha = (1 - rp * 0.68) * strength
            for (const rSign of [-1, 1] as const) {
                const rBase = centerX + rSign * rippleSpan
                blendGlobalPx(rBase, waterY, P.bubbleShine, rippleAlpha)
                blendGlobalPx(rBase - rSign, waterY, P.foamLight, rippleAlpha * 0.88)
                blendGlobalPx(rBase - rSign * 2, waterY - 1, P.foamLight, rippleAlpha * 0.80)
                blendGlobalPx(rBase - rSign * 3, waterY - 1, P.eyeBright, rippleAlpha * 0.60)
                blendGlobalPx(rBase - rSign * 4, waterY, P.foamMid, rippleAlpha * 0.68)
                blendGlobalPx(rBase - rSign * 6, waterY, P.foamDark, rippleAlpha * 0.55)
            }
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

        // Taller bulbous cephalopod mantle + pinched collar + wide flared tentacle oral skirt
        const headH = Math.max(24, Math.round((38 + roar * 3.0) * scale))
        const headHalfMax = Math.max(10, Math.round((13.6 + roar * 1.2) * scale))
        const vr = Math.round(headH * Math.max(0, Math.min(1, emergeRatio)))
        if (vr <= 3) return

        // Colossal abyssal shadow reflection beneath the Kraken's oral collar
        const maxReflW = headHalfMax + 8
        for (let dy = 1; dy <= Math.round(10 * scale); dy++) {
            const wShift = Math.round(Math.sin(t * 2.2 + dy * 1.1) * 1.3)
            const hw = Math.max(3, maxReflW - Math.floor(dy * 1.1))
            for (let dx = -hw; dx <= hw; dx++) {
                if (((dx + dy + Math.floor(t * 2)) & 3) === 0 && dy >= 4) continue
                plot(headCx + dx + wShift, hy + dy, dy <= 3 ? P.reflDark : P.reflMid)
            }
        }

        const headTop = hy - vr
        const eyeRowTop = Math.round(headH * (0.49 - roar * 0.03))
        const eyeRowBot = eyeRowTop + Math.max(2, Math.round(3.4 * scale))
        const eyeCenter = Math.max(4, Math.round(headHalfMax * 0.45))
        const eyeHalfW = Math.max(2, Math.round(2.7 * scale))
        const subEyeRow = Math.round(headH * (0.39 - roar * 0.03))
        const subEyeX = Math.max(5, Math.round(headHalfMax * 0.70))
        const tertEyeRow = Math.round(headH * (0.29 - roar * 0.02))
        const tertEyeX = Math.max(3, Math.round(headHalfMax * 0.42))
        const mouthTopRf = 0.72 - roar * 0.17
        const roarPulse = Math.sin(t * 28) > 0
        const glowPulse = Math.sin(t * 4.2) > 0.35

        // Multi-pronged armored bone crown crest at the cephalopod mantle apex
        if (vr > 5) {
            const crownRise = Math.min(1, (vr - 4) / (headH * 0.30))
            const spireH = Math.max(3, Math.round(6.6 * scale * crownRise))
            for (let sy = 1; sy <= spireH; sy++) {
                const sw = sy <= 2 ? 2 : sy <= 4 ? 1 : 0
                plot(headCx - sw - 1, headTop - sy, P.outline)
                plot(headCx + sw + 1, headTop - sy, P.outline)
                for (let dx = -sw; dx <= sw; dx++) {
                    plot(
                        headCx + dx,
                        headTop - sy,
                        sy === spireH
                            ? P.ivoryTip
                            : sy === spireH - 1
                              ? P.boneLight
                              : dx === -sw
                                ? P.wetHighlight
                                : sy >= 3
                                  ? P.barnacleMid
                                  : sy === 2
                                    ? P.boneDark
                                    : P.chitinEdge
                    )
                }
            }
            plot(headCx, headTop - spireH - 1, P.outline)

            // Flanking jagged dorsal crest spurs along upper spearhead mantle
            if (vr > 8) {
                const sideCrestH = Math.max(2, Math.round(3.4 * scale * crownRise))
                const crestDx = Math.max(3, Math.round(headHalfMax * 0.32))
                for (const cSign of [-1, 1] as const) {
                    const cx0 = headCx + cSign * crestDx
                    for (let sy = 0; sy < sideCrestH; sy++) {
                        const px = cx0 + cSign * Math.floor(sy * 0.4)
                        const py = headTop + Math.round(headH * 0.07) - sy
                        plot(px - cSign, py, P.outline)
                        plot(px + cSign, py, P.outline)
                        plot(px, py - 1, P.outline)
                        plot(px, py, sy === sideCrestH - 1 ? P.boneLight : sy === 0 ? P.chitinEdge : P.boneDark)
                    }
                }
            }
        }

        for (let row = 0; row <= vr && row <= headH; row++) {
            const py = headTop + row
            if (py < 0 || py > hy) continue
            const rf = row / headH

            // Authentic Kraken silhouette: pointed arrowhead mantle -> bulbous upper dome -> pinched muscular collar -> flared brow/cheeks -> scalloped oral tentacle-skirt
            let hwF = 0
            if (rf < 0.14) hwF = 0.22 + Math.sin((rf / 0.14) * Math.PI * 0.5) * 0.56
            else if (rf < 0.36) hwF = 0.78 + Math.sin(((rf - 0.14) / 0.22) * Math.PI * 0.5) * 0.22
            else if (rf < 0.47) hwF = 1.0 - ((rf - 0.36) / 0.11) * 0.18
            else if (rf < 0.72) hwF = 0.82 + Math.sin(((rf - 0.47) / 0.25) * Math.PI * 0.5) * (0.20 + roar * 0.08)
            else hwF = (1.02 + roar * 0.08) + ((rf - 0.72) / 0.28) * (0.14 + roar * 0.10)

            const crag = rf > 0.16 && rf < 0.86 && row % 4 === 0 ? 1 : 0
            const skirtScallop = rf > 0.86 ? Math.round(Math.sin((rf - 0.86) * 28) * 1.2) : 0
            const hw = Math.max(2, Math.round(hwF * headHalfMax) + crag + skirtScallop)

            plot(headCx - hw - 1, py, P.outline)
            plot(headCx + hw + 1, py, P.outline)

            if (row === 0) {
                for (let dx = -hw; dx <= hw; dx++) plot(headCx + dx, py, P.outline)
                continue
            }

            // Broad undulating delta Kraken mantle fins with ribbed fin-rays & battle-notched trailing edges (rf = 0.10..0.44)
            if (rf >= 0.10 && rf <= 0.44) {
                const finProg = (rf - 0.10) / 0.34
                // Swept arrowhead fin profile: sweeps fiercely outward high up, curves gracefully inward to collar
                const finShape = Math.sin(Math.pow(finProg, 0.58) * Math.PI)
                const finUndulate = Math.sin(t * 2.8 - finProg * 3.0) * 0.85 * scale
                const isRayRow = row % 3 === 0 || Math.abs(finProg - 0.24) < 0.06 || Math.abs(finProg - 0.58) < 0.06
                const isBattleNotch = Math.abs(finProg - 0.44) < 0.045 || Math.abs(finProg - 0.74) < 0.04
                const raySpur = isRayRow && finProg < 0.86 ? 1 : 0
                const notchCut = isBattleNotch ? -Math.max(1, Math.round(1.6 * scale)) : 0
                const finExt = Math.max(
                    1,
                    Math.round(finShape * (8.8 + roar * 2.2) * scale + finUndulate) + raySpur + notchCut
                )
                plot(headCx - hw - finExt - 1, py, P.outline)
                plot(headCx + hw + finExt + 1, py, P.outline)
                for (let fx = 1; fx <= finExt; fx++) {
                    const isTip = fx === finExt
                    const isSpurTip = isTip && isRayRow && finShape > 0.55 && !isBattleNotch
                    const finFrac = fx / Math.max(1, finExt)
                    const leftCol = isSpurTip
                        ? P.ivoryTip
                        : isTip
                          ? P.wetHighlight
                          : fx <= 1
                            ? P.chitinDark
                            : isRayRow
                              ? finFrac > 0.62
                                  ? P.boneLight
                                  : P.chitinShine
                              : finFrac > 0.72
                                ? P.bodyRim
                                : fx % 2 === 0
                                  ? P.bodyLight
                                  : P.bodyMid
                    const rightCol = isSpurTip
                        ? P.boneLight
                        : isTip
                          ? P.bodyRim
                          : fx <= 1
                            ? P.chitinDark
                            : isRayRow
                              ? finFrac > 0.62
                                  ? P.barnacleMid
                                  : P.chitinEdge
                              : finFrac > 0.72
                                ? P.bodyLight
                                : fx % 2 === 0
                                  ? P.bodyDark
                                  : P.bodyMid
                    plot(headCx - hw - fx, py, leftCol)
                    plot(headCx + hw + fx, py, rightCol)
                }
            }

            // Paired flared cephalopod mantle siphon / gill vents at the neck collar constriction (rf = 0.42..0.52)
            if (rf >= 0.42 && rf <= 0.52) {
                const siphProg = (rf - 0.42) / 0.10
                const siphExt = Math.max(1, Math.round(Math.sin(siphProg * Math.PI) * 2.8 * scale))
                for (const sSign of [-1, 1] as const) {
                    plot(headCx + sSign * (hw + siphExt + 1), py, P.outline)
                    for (let sx = 1; sx <= siphExt; sx++) {
                        plot(
                            headCx + sSign * (hw + sx),
                            py,
                            sx === siphExt ? (roar > 0.2 ? P.eyeGlow : P.chitinShine) : P.eyeSocket
                        )
                    }
                }
            }

            // Armored V-chevron carapace plates, bioluminescent chromatophore spots, battle scar, barnacles, oral webbing & hooked parrot beak
            const plateRow = row % 5 === 0 && rf < 0.62
            const plateBevel = row % 5 === 1 && rf < 0.62
            for (let dx = -hw; dx <= hw; dx++) {
                const absDx = Math.abs(dx)
                let col = rf > 0.74 ? P.webbingMid : P.bodyMid

                if (dx <= -hw + 1 || row <= 2) col = P.bodyLight
                else if (dx === -hw + 2 && rf < 0.52) col = P.bodyRim
                else if (dx >= hw - 1) col = P.abyssBlack
                else if (dx >= hw - 3) col = P.bodyDark
                else if (((dx * 3 + row * 5) & 7) === 0 && rf < mouthTopRf) col = P.bodyDark

                // Wet moonlight specular crescent curving along upper-left cranium dome
                if (rf >= 0.08 && rf <= 0.36 && dx === -Math.round(hw * 0.56)) {
                    col = row % 2 === 0 ? P.wetHighlight : P.bodyRim
                }

                // Overlapping V-shaped chitin armor plates & segmented dorsal spine keel
                if (rf >= 0.08 && rf <= 0.46) {
                    const plateDip = Math.round(absDx * 0.38)
                    if (((row - plateDip) % 5) === 0 && absDx >= 2 && absDx < hw - 1) {
                        col = P.chitinDark
                    } else if (((row - plateDip) % 5) === 1 && absDx >= 2 && absDx < hw - 1) {
                        col = dx < 0 ? P.bodyRim : P.chitinShine
                    } else if (
                        absDx >= Math.round(hw * 0.42) &&
                        absDx <= Math.round(hw * 0.72) &&
                        ((Math.abs(dx * 5 + row * 7)) % 11 === 0)
                    ) {
                        // Subtle pulsing cephalopod chromatophore pigment speckles
                        col = glowPulse || roar > 0.2 ? P.chromaSpot : P.bodySpot
                    }
                    if (absDx <= 1 && row % 3 === 0) col = P.chitinDark
                    else if (dx === -1 && row % 3 === 1) col = P.wetHighlight
                    else if (dx === 0 && row % 3 === 2) col = P.boneDark
                } else if (plateRow && absDx > 2 && absDx < hw - 2 && rf < mouthTopRf) {
                    col = P.chitinDark
                } else if (plateBevel && absDx > 2 && absDx < hw - 2 && rf < mouthTopRf) {
                    col = dx < 0 ? P.chitinShine : P.bodyDark
                }

                // Muscular oral skirt ribbing radiating downward around the collar
                if (rf >= 0.74) {
                    if (absDx % 4 === 0) col = P.webbingDark
                    else if (absDx % 4 === 1 && dx < 0) col = P.chitinEdge
                }

                // Glowing crimson forehead vein-runes & cheek gill slits
                if (rf >= 0.14 && rf <= 0.44 && absDx === Math.round(hw * 0.34) && row % 3 === 0) {
                    col = roar > 0.25 || glowPulse ? P.veinGlow : P.bodySpot
                }
                if (rf >= 0.56 && rf <= 0.84 && absDx >= hw - 3 && absDx <= hw - 1 && row % 2 === 0) {
                    col = roar > 0.22 ? (roarPulse ? P.eyeBright : P.eyeGlow) : row % 4 === 0 ? P.veinGlow : P.eyeSocket
                }

                // Sculpted abyssal forehead third-eye diamond & bone-ribbed nasal bridge above main eyes
                if (rf >= 0.30 && rf <= 0.41 && absDx <= 1) {
                    if (absDx === 0 && rf >= 0.33 && rf <= 0.39) {
                        col = roar > 0.25 || flareEyes ? P.eyeBright : glowPulse ? P.eyeIris : P.eyeGlow
                    } else {
                        col = P.eyeSocket
                    }
                } else if (rf >= 0.42 && rf <= 0.54 && absDx === 0) {
                    col = row % 2 === 0 ? P.barnacleMid : P.chitinDark
                }

                // Diagonal battle scar across left brow & bone-encrusted barnacle clusters on temples & jaw
                if (rf >= 0.26 && rf <= 0.52 && dx === -Math.round(hw * 0.34 + (rf - 0.26) * 5)) {
                    col = P.outline
                } else if (rf >= 0.27 && rf <= 0.50 && dx === -Math.round(hw * 0.34 + (rf - 0.26) * 5) + 1) {
                    col = P.barnacleMid
                }

                if (
                    (rf >= 0.16 && rf <= 0.25 && dx >= Math.round(hw * 0.36) && dx <= Math.round(hw * 0.58) && row % 2 === 0) ||
                    (rf >= 0.60 && rf <= 0.74 && dx <= -Math.round(hw * 0.52) && dx >= -Math.round(hw * 0.78) && row % 2 === 1) ||
                    (rf >= 0.58 && rf <= 0.70 && dx >= Math.round(hw * 0.50) && dx <= Math.round(hw * 0.72) && row % 2 === 0)
                ) {
                    col = (dx + row) % 2 === 0 ? P.boneLight : P.barnacleMid
                }

                // Armored cheek-mandible lip ridges bordering the hooked Kraken parrot-beak maw
                if (rf >= mouthTopRf - 0.04) {
                    const jawProgPre = (rf - mouthTopRf) / Math.max(0.08, 1 - mouthTopRf)
                    const mawHW = Math.round((3.6 + roar * 4.0) * scale * (1 - Math.max(0, jawProgPre) * (0.28 - roar * 0.16)))
                    if (absDx === mawHW + 1 && rf >= mouthTopRf) {
                        col = dx < 0 ? P.chitinShine : P.chitinDark
                    }
                    if (rf >= mouthTopRf && absDx <= mawHW) {
                        const jawProg = Math.max(0, jawProgPre)
                        if (roar > 0.18) {
                            const coreDist = Math.max(absDx / Math.max(1, mawHW), Math.abs(jawProg - 0.50) * 1.85)
                            const isUpperFang =
                                jawProg < 0.34 &&
                                (absDx === Math.max(1, mawHW - 1) ||
                                    absDx === Math.max(1, Math.round(mawHW * 0.52)) ||
                                    (jawProg < 0.20 && absDx <= 1))
                            const isLowerFang =
                                jawProg > 0.64 &&
                                (absDx === Math.max(1, mawHW - 1) || absDx === Math.max(1, Math.round(mawHW * 0.46)))
                            if (isUpperFang || isLowerFang) {
                                col = jawProg > 0.55 ? P.boneLight : P.ivoryTip
                            } else if (coreDist < 0.44 * roar) {
                                col = roarPulse ? P.eyeBright : P.eyeIris
                            } else if (coreDist < 0.76) {
                                col = roarPulse ? P.eyeGlow : P.foamMid
                            } else {
                                col = P.outline
                            }
                        } else {
                            // Sculpted hooked obsidian & ivory Kraken parrot-beak + concentric tooth-rings
                            const beakSpan = Math.max(1, Math.round((1 - Math.abs(jawProg - 0.40) * 1.4) * 2.2 * scale))
                            if (absDx <= beakSpan && jawProg > 0.10 && jawProg < 0.90) {
                                if (jawProg < 0.52) {
                                    col = absDx === 0 ? P.ivoryTip : absDx === 1 ? P.beakEdge : P.beakDark
                                } else {
                                    col = absDx === 0 ? P.beakDark : P.boneDark
                                }
                            } else if (
                                (row % 3 === 1 && absDx === Math.max(2, Math.round(mawHW * 0.76))) ||
                                (jawProg > 0.58 && absDx === Math.max(1, Math.round(mawHW * 0.48)))
                            ) {
                                col = jawProg > 0.55 ? P.barnacleMid : P.ivoryTip
                            } else {
                                col = absDx === mawHW ? P.chitinDark : P.eyeSocket
                            }
                        }
                    } else if (rf >= mouthTopRf && absDx % 3 === 0) {
                        col = P.chitinDark
                    } else if (rf >= mouthTopRf && absDx % 3 === 1) {
                        col = P.bodyDeep
                    }
                }

                plot(headCx + dx, py, col)
            }

            // Tertiary upper crown pit-eyes & secondary temple ocelli (6-eyed eldritch terror)
            if (row >= tertEyeRow && row <= tertEyeRow + 1 && vr > tertEyeRow + 1) {
                const tCol = isBlinking ? P.outline : row === tertEyeRow ? (roar > 0.25 ? P.eyeBright : P.eyeGlow) : P.eyeSocket
                plot(headCx - tertEyeX, py, tCol)
                plot(headCx + tertEyeX, py, tCol)
                plot(headCx - tertEyeX - 1, py, P.outline)
                plot(headCx + tertEyeX + 1, py, P.outline)
            }
            if (row >= subEyeRow && row <= subEyeRow + 1 && vr > subEyeRow + 1) {
                const subCol = isBlinking
                    ? P.outline
                    : row === subEyeRow
                      ? roar > 0.25
                          ? P.eyeBright
                          : P.eyeIris
                      : P.eyeSocket
                plot(headCx - subEyeX, py, subCol)
                plot(headCx + subEyeX, py, subCol)
                plot(headCx - subEyeX - 1, py, P.outline)
                plot(headCx + subEyeX + 1, py, P.outline)
            }

            // Heavy armored scowling brow plates with bone brow-spurs angling sharply over main eyes
            if (row >= eyeRowTop - 2 && row <= eyeRowTop && vr >= eyeRowTop) {
                for (let ex = -eyeHalfW - 1; ex <= eyeHalfW + 1; ex++) {
                    const browDipL = ex >= 0 ? 1 : 0
                    const browDipR = ex <= 0 ? 1 : 0
                    if (row === eyeRowTop - 1 + browDipL || (row === eyeRowTop - 2 && ex <= 0)) {
                        plot(
                            headCx - eyeCenter + ex,
                            py,
                            ex === -eyeHalfW - 1 ? P.ivoryTip : ex === -eyeHalfW ? P.boneLight : P.outline
                        )
                    }
                    if (row === eyeRowTop - 1 + browDipR || (row === eyeRowTop - 2 && ex >= 0)) {
                        plot(
                            headCx + eyeCenter + ex,
                            py,
                            ex === eyeHalfW + 1 ? P.boneLight : ex === eyeHalfW ? P.barnacleMid : P.outline
                        )
                    }
                }
            }

            // Main abyssal predator Kraken eyes: sunken socket, crimson sclera, amber iris, razor slit pupil & wet corneal glint
            if (row >= eyeRowTop && row <= eyeRowBot && vr >= eyeRowBot) {
                for (let ex = -eyeHalfW; ex <= eyeHalfW; ex++) {
                    if (isBlinking) {
                        plot(headCx - eyeCenter + ex, py, P.outline)
                        plot(headCx + eyeCenter + ex, py, P.outline)
                    } else {
                        const atCorner = Math.abs(ex) === eyeHalfW && (row === eyeRowTop || row === eyeRowBot)
                        const isSlit = ex === lookDir && row >= eyeRowTop && row <= eyeRowBot
                        const isGlint = ex === lookDir - 1 && row === eyeRowTop + 1 && !flareEyes
                        const isInnerIris = Math.abs(ex - lookDir) === 1 && row > eyeRowTop && row < eyeRowBot
                        let col = P.eyeGlow
                        if (atCorner) col = P.eyeSocket
                        else if (isGlint) col = P.bubbleShine
                        else if (isSlit) col = flareEyes || roar > 0.2 ? P.eyeBright : P.eyeSlit
                        else if (isInnerIris) col = flareEyes || roar > 0.25 ? P.eyeBright : P.eyeIris
                        plot(headCx - eyeCenter + ex, py, col)
                        plot(headCx + eyeCenter + ex, py, col)
                    }
                }
            }

            // Under-eye orbital bone ridge highlight directly beneath eye sockets
            if (row === eyeRowBot + 1 && vr > eyeRowBot + 1) {
                for (let ex = -eyeHalfW + 1; ex <= eyeHalfW - 1; ex++) {
                    plot(headCx - eyeCenter + ex, py, ex < 0 ? P.chitinShine : P.chitinDark)
                    plot(headCx + eyeCenter + ex, py, ex > 0 ? P.chitinDark : P.chitinEdge)
                }
            }
        }

        // Twin thick S-curved leviathan horns emerging cleanly out of armored collar sockets + temple & cheek bone spurs
        if (vr > 5) {
            const crownRise = Math.min(1, (vr - 4) / (headH * 0.30))
            const hornStartY = headTop + Math.max(2, Math.round(headH * 0.30))
            const hornLen = Math.max(8, Math.round(14.5 * scale * crownRise))
            if (hornStartY <= hy - 2) {
                for (const hSign of [-1, 1] as const) {
                    const baseOffX = Math.max(3, Math.round(headHalfMax * 0.56))
                    for (let hs = 0; hs < hornLen; hs++) {
                        const hf = hs / Math.max(1, hornLen - 1)
                        const hookIn = hf > 0.65 ? ((hf - 0.65) / 0.35) * 3.8 : 0
                        const curveOut = (Math.sin(hf * Math.PI * 0.68) * 6.0 + hf * 1.4 - hookIn) * scale
                        const curveUp = (Math.pow(hf, 1.12) * 13.0) * scale
                        const hx = headCx + hSign * (baseOffX + Math.round(curveOut))
                        const hyPt = hornStartY - Math.round(curveUp)
                        if (hyPt < 0 || hyPt > hy - 1) continue

                        const halfThick = hf < 0.28 ? 2 : hf < 0.68 ? 1 : 0
                        if (hs === 0) {
                            for (let st = -halfThick - 1; st <= halfThick + 1; st++) {
                                plot(hx + hSign * st, hyPt + 1, P.chitinDark)
                                plot(hx + hSign * st, hyPt, Math.abs(st) === halfThick + 1 ? P.outline : P.chitinShine)
                            }
                            continue
                        }
                        plot(hx, hyPt - 1, P.outline)
                        plot(hx, hyPt + 1, P.outline)
                        plot(hx + hSign * (halfThick + 1), hyPt, P.outline)
                        plot(hx - hSign * (halfThick + 1), hyPt, P.outline)

                        for (let ht = -halfThick; ht <= halfThick; ht++) {
                            const px = hx + hSign * ht
                            const isRingGroove = hs % 3 === 0 && hf < 0.78
                            const isOuterLit = ht === -halfThick
                            const col =
                                hf > 0.84
                                    ? P.ivoryTip
                                    : hf > 0.66
                                      ? P.boneLight
                                      : isRingGroove
                                        ? P.chitinDark
                                        : isOuterLit
                                          ? P.boneLight
                                          : hs % 3 === 1
                                            ? P.barnacleMid
                                            : P.boneDark
                            plot(px, hyPt, col)
                        }
                    }

                    // Upper temple horn-spur jutting cleanly above the eye ridge
                    const spurY = headTop + Math.max(4, Math.round(headH * 0.42))
                    if (spurY <= hy - 2) {
                        const spurRootX = headCx + hSign * Math.max(5, Math.round(headHalfMax * 0.86))
                        const spurLen = Math.max(3, Math.round(4.6 * scale * crownRise))
                        for (let sp = 0; sp < spurLen; sp++) {
                            const sx = spurRootX + hSign * sp
                            const sy = spurY - Math.floor(sp * 0.72)
                            plot(sx, sy - 1, P.outline)
                            plot(sx, sy + 1, P.outline)
                            plot(sx + hSign, sy, P.outline)
                            plot(sx, sy, sp === spurLen - 1 ? P.ivoryTip : sp === spurLen - 2 ? P.boneLight : sp === 0 ? P.chitinEdge : P.boneDark)
                        }
                    }

                    // Lower jagged cheek-jaw bone spike flaring from the lower jaw armor plate
                    if (vr >= headH * 0.74) {
                        const jawSpurY = headTop + Math.round(headH * 0.72)
                        if (jawSpurY <= hy - 2) {
                            const jawRootX = headCx + hSign * Math.round(headHalfMax * 0.98)
                            const jawSpurLen = Math.max(2, Math.round(3.6 * scale))
                            for (let sp = 0; sp < jawSpurLen; sp++) {
                                const sx = jawRootX + hSign * sp
                                const sy = jawSpurY - Math.floor(sp * 0.45)
                                plot(sx, sy - 1, P.outline)
                                plot(sx, sy + 1, P.outline)
                                plot(sx + hSign, sy, P.outline)
                                plot(sx, sy, sp === jawSpurLen - 1 ? P.boneLight : P.boneDark)
                            }
                        }
                    }
                }
            }
        }

        // Six segmented oral feeding barbels / jaw tentacles writhing around the Kraken parrot-beak
        if (vr >= headH * 0.66) {
            const swayFreq = 4.2 + roar * 11.5
            const swayAmp = 1.2 + roar * 2.3
            const barbels = [
                { offF: 0.34, lenF: 3.6, phaseOff: 0.9 },
                { offF: 0.56, lenF: 4.8, phaseOff: 0.2 },
                { offF: 0.78, lenF: 6.2, phaseOff: 1.5 },
            ]
            for (const bSpec of barbels) {
                const barbLen = Math.max(3, Math.round((bSpec.lenF + roar * 1.6) * scale))
                for (const bSign of [-1, 1] as const) {
                    const bx0 = headCx + bSign * Math.round(headHalfMax * (bSpec.offF + roar * 0.14))
                    for (let k = 0; k < barbLen; k++) {
                        const kf = k / Math.max(1, barbLen - 1)
                        const sway =
                            Math.round(Math.sin(t * swayFreq + bSign + bSpec.phaseOff + k * 0.75) * swayAmp * (0.4 + kf * 0.8)) +
                            Math.round(bSign * roar * (k * 0.55))
                        const bx = bx0 + sway
                        const by = hy - barbLen + k + 1
                        if (by > hy + 1) continue
                        const thickRoot = kf < 0.45
                        plot(bx - bSign, by, P.outline)
                        plot(bx + bSign * (thickRoot ? 2 : 1), by, P.outline)
                        plot(
                            bx,
                            by,
                            k === barbLen - 1
                                ? P.ivoryTip
                                : k % 2 === 0
                                  ? P.bodyLight
                                  : P.bodyDark
                        )
                        if (thickRoot) {
                            plot(bx + bSign, by, k % 2 === 0 ? P.chitinDark : P.sucker)
                        }
                    }
                }
            }
        }

        drawWaterlineFoam(headCx, hy, headHalfMax + 8, 1.0)
    }

    const drawTargetedTentacle = (
        anchorX: number,
        anchorY: number,
        tipX: number,
        tipY: number,
        reach: number,
        tremorAmp: number,
        curlSign: 1 | -1,
        sliceElapsed = -1,
        phase = 0,
        bendScale = 1,
        thickMul = 1
    ) => {
        if (reach <= 0.03 && sliceElapsed < 0) return
        const ctrlX = (anchorX + tipX) * 0.5 + curlSign * 16 * bendScale * scale
        const ctrlY = (anchorY + tipY) * 0.5 - 4 * scale
        const dist = Math.hypot(tipX - anchorX, tipY - anchorY)
        const steps = Math.max(28, Math.round(dist * 1.5))
        const effectiveReach = sliceElapsed >= 0 ? 1 : Math.min(1, reach)
        const maxS = Math.max(2, Math.round(steps * effectiveReach))
        const baseHalf = Math.max(2, Math.round(3.4 * thickMul * scale))

        type SpinePt = {
            px: number
            py: number
            nx: number
            ny: number
            rad: number
            frac: number
            sIdx: number
            inClub: boolean
        }

        const spine: SpinePt[] = []
        for (let s = 0; s <= maxS; s++) {
            const f = s / steps
            const inv = 1 - f
            const wave = Math.sin(t * 3.4 + phase - f * 5.0) * (1.2 + f * 2.5) * scale
            const tremor = tremorAmp > 0 ? Math.sin(t * 34 + phase + f * 9.0) * tremorAmp : 0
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
            const baseFlare = localFrac < 0.12 ? (1 - localFrac / 0.12) * 0.65 * scale : 0
            let taper = (baseHalf * (1 - Math.pow(localFrac, 1.28)) + baseFlare) * Math.min(1, 0.45 + effectiveReach * 0.55)
            let inClub = false
            if (localFrac >= 0.68 && localFrac <= 0.90) {
                const clubWave = Math.sin(((localFrac - 0.68) / 0.22) * Math.PI)
                taper += clubWave * 1.35 * scale
                inClub = clubWave > 0.4
            }
            const rad = Math.max(0, Math.round(taper))
            spine.push({
                px: Math.round(fxPos),
                py,
                nx,
                ny,
                rad,
                frac: localFrac,
                sIdx: s,
                inClub,
            })
        }

        const renderTentacleSegment = (
            pts: SpinePt[],
            drawHookTip: boolean,
            bleedStartCap: boolean,
            bleedEndCap: boolean
        ) => {
            if (pts.length === 0) return

            // Pass 1: Outer dark silhouette border envelope (clipped cleanly above waterline anchorY)
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                const oR = pt.rad + 1
                const oR2 = oR * oR + 0.35
                for (let oy = -oR; oy <= oR; oy++) {
                    if (!bleedStartCap && pt.py + oy > anchorY) continue
                    for (let ox = -oR; ox <= oR; ox++) {
                        if (ox * ox + oy * oy <= oR2) {
                            plot(pt.px + ox, pt.py + oy, P.outline)
                        }
                    }
                }
            }

            // Pass 2: Muscular crimson flesh, chromatophores, chitin armor rings, wet sheen & barnacles
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                if (pt.rad === 0) {
                    if (bleedStartCap || pt.py <= anchorY) {
                        plot(pt.px, pt.py, pt.frac > 0.85 ? P.bodyRim : P.bodyMid)
                    }
                    continue
                }
                const isArmorSeam = pt.sIdx % 9 === 0 && pt.frac > 0.08 && pt.frac < 0.84 && !pt.inClub
                const isArmorBevel = pt.sIdx % 9 === 1 && pt.frac > 0.08 && pt.frac < 0.84 && !pt.inClub
                const r2 = pt.rad * pt.rad + 0.35
                for (let oy = -pt.rad; oy <= pt.rad; oy++) {
                    if (!bleedStartCap && pt.py + oy > anchorY) continue
                    for (let ox = -pt.rad; ox <= pt.rad; ox++) {
                        if (ox * ox + oy * oy > r2) continue
                        const nProj = ox * pt.nx + oy * pt.ny
                        let col = P.bodyMid
                        if (isArmorSeam && pt.rad >= 2) {
                            col = nProj < -0.4 ? P.bodyDark : P.chitinDark
                        } else if (isArmorBevel && pt.rad >= 2 && nProj < 0.3) {
                            col = nProj < -0.5 ? P.wetHighlight : P.chitinEdge
                        } else if (pt.inClub && Math.abs(nProj) < 0.45) {
                            col = pt.sIdx % 4 === 0 ? P.chromaSpot : P.bodyLight
                        } else if (nProj <= -(pt.rad - 0.55)) {
                            col = pt.sIdx % 5 === 0 ? P.wetHighlight : P.bodyRim
                        } else if (nProj < -0.25) {
                            col = P.bodyLight
                        } else if (nProj >= pt.rad - 0.55) {
                            col = P.bodyDeep
                        } else if (nProj > 0.25) {
                            col = P.bodyDark
                        } else if (pt.sIdx % 6 === 3 && pt.rad >= 2) {
                            col = P.veinGlow
                        } else if (((pt.px + pt.py + ox) & 3) === 0 && pt.rad >= 2) {
                            col = P.bodyDark
                        }
                        plot(pt.px + ox, pt.py + oy, col)
                    }
                }

                if (pt.rad >= 2 && pt.frac > 0.06 && pt.frac < 0.42 && pt.sIdx % 11 === 4) {
                    const bx = pt.px + Math.round(pt.nx * Math.max(0, pt.rad - 1))
                    const by = pt.py + Math.round(pt.ny * Math.max(0, pt.rad - 1))
                    plot(bx, by, P.barnacleMid)
                    plot(bx - curlSign, by, P.boneLight)
                }
            }

            // Pass 3: Serrated chitinous dorsal barbs & 3D concave hooked suckers
            for (let i = 0; i < pts.length; i++) {
                const pt = pts[i]
                if (pt.rad >= 1) {
                    if (pt.sIdx % (pt.inClub ? 5 : 7) === 3 && pt.frac > 0.10 && pt.frac < 0.86) {
                        const bx0 = pt.px + Math.round(pt.nx * (pt.rad + 1))
                        const by0 = pt.py + Math.round(pt.ny * (pt.rad + 1))
                        plot(bx0, by0, P.boneDark)
                        plot(bx0 + curlSign, by0 - 1, pt.rad >= 2 || pt.inClub ? P.ivoryTip : P.barnacleMid)
                        plot(bx0 + curlSign, by0, P.outline)
                    }
                    if (pt.sIdx % (pt.inClub ? 4 : 5) === 1 && pt.frac > 0.05 && pt.frac < 0.88) {
                        const sx = pt.px - Math.round(pt.nx * Math.max(1, pt.rad))
                        const sy = pt.py - Math.round(pt.ny * Math.max(1, pt.rad))
                        plot(sx, sy, pt.inClub || pt.sIdx % 10 === 1 ? P.suckerHook : P.sucker)
                        if (pt.rad >= 2) {
                            plot(sx - curlSign, sy, pt.inClub ? P.ivoryTip : P.outline)
                            plot(sx, sy + 1, P.suckerPit)
                            plot(sx + curlSign, sy, P.suckerDim)
                        }
                    }
                }
            }

            if (drawHookTip && pts.length > 4) {
                const last = pts[pts.length - 1]
                plot(last.px - curlSign, last.py - 1, P.ivoryTip)
                plot(last.px - curlSign * 2, last.py, P.barnacleMid)
                plot(last.px - curlSign, last.py, P.outline)
                plot(last.px, last.py - 2, P.boneLight)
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
            for (let dy = 1; dy <= 6; dy++) {
                const rShift = Math.round(Math.sin(t * 2.5 + dy) * 1.1)
                for (let rx = -5; rx <= 5; rx++) {
                    if (dy > 3 && Math.abs(rx) > 3) continue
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

        const stumpRetract = Math.max(0, 1 - easeOutCubic(Math.min(1, sliceElapsed / 2.0)))
        const stumpCount = Math.round(cutIdx * stumpRetract)
        if (stumpCount >= 2) {
            for (let dy = 1; dy <= 6; dy++) {
                const rShift = Math.round(Math.sin(t * 2.5 + dy) * 1.1)
                for (let rx = -5; rx <= 5; rx++) {
                    if (dy > 3 && Math.abs(rx) > 3) continue
                    plot(anchorX + rx + rShift, anchorY + dy, dy <= 2 ? P.reflDark : P.reflMid)
                }
            }
            renderTentacleSegment(spine.slice(0, stumpCount), false, false, true)
            drawWaterlineFoam(anchorX, anchorY, baseHalf + 4, 1.0)
        }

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
                inClub: orig.inClub,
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

    const pose = life.krakenPose

    if (!scene.isBlood && life.bloodExitActive) {
        const exitU = Math.max(0, Math.min(1, life.bloodExitAge / Math.max(0.5, life.bloodExitDur)))
        const sinkEnv = Math.max(0, 1 - easeOutCubic(Math.min(1, exitU / 0.56)))
        if (sinkEnv > 0.04) {
            const exHead = pose.headVis * sinkEnv
            const exLMid = Math.round(pose.lMidH * sinkEnv * scale)
            const exRMid = Math.round(pose.rMidH * sinkEnv * scale)
            const exLOut = Math.round(pose.lOuterH * sinkEnv * scale)
            const exROut = Math.round(pose.rOuterH * sinkEnv * scale)
            if (exLOut > 2) drawTentacle(kx + Math.round(pose.lOuterDx * scale), waterY, exLOut, 4.4 * scale, 2.7, 0.5, -1, 2, true)
            if (exROut > 2) drawTentacle(kx + Math.round(pose.rOuterDx * scale), waterY, exROut, 4.4 * scale, 2.8, 2.3, 1, 2, true)
            if (exLMid > 2) drawTentacle(kx + Math.round(pose.lMidDx * scale), waterY, exLMid, 3.2 * scale, 2.3, 0.4, -1, pose.lMidThick, false)
            if (exRMid > 2) drawTentacle(kx + Math.round(pose.rMidDx * scale), waterY, exRMid, 3.2 * scale, 2.5, 2.1, 1, pose.rMidThick, false)
            if (exHead > 0.04) {
                drawHead(kx + Math.round(pose.headOffX * scale), waterY, exHead, false, 0, exitU > 0.25)
            }
            drawWaterlineFoam(kx, waterY, Math.round((5 + sinkEnv * 11) * scale), 0.85 * sinkEnv)
        }
        for (let i = 0; i < life.krakenBubbles.length; i++) {
            const b = life.krakenBubbles[i]
            const bx = Math.round(b.x + Math.sin(b.age * b.wobbleFreq + b.wobblePhase) * b.wobbleAmp)
            const by = Math.round(b.y)
            if (bx >= 0 && bx < artW && by >= waterTop && by < artH) {
                plot(bx, by, b.size >= 2 ? P.bubbleShine : P.foamLight)
            }
        }
        if (skyImg) actx.putImageData(skyImg, 0, 0)
        if (hzImg) actx.putImageData(hzImg, 0, hzTop)
        return
    }

    // Unified Continuous Kraken Renderer (synced smoothly across idle, peek, tentacles, roar, slam, rise, lurk & encounters)
    const isEncounter = life.encounterActive
    const ek = life.encounterKind
    const eu = isEncounter ? Math.max(0, Math.min(1, life.encounterAge / Math.max(0.5, life.encounterDur))) : 0
    const fx = Math.round(life.flyerX)
    const fy = Math.round(life.flyerY)
    const grabSide: 1 | -1 = kx >= fx ? -1 : 1
    const recoilTremor =
        isEncounter && ek === "tentacle_snare" && eu >= 0.24 && eu < 0.74
            ? eu < 0.44
                ? 0.9
                : (1 - (eu - 0.44) / 0.30) * 2.6
            : isEncounter &&
                ek === "abyssal_duel" &&
                ((eu >= 0.30 && eu < 0.35) ||
                    (eu >= 0.40 && eu < 0.45) ||
                    (eu >= 0.53 && eu < 0.57) ||
                    (eu >= 0.59 && eu < 0.63) ||
                    (eu >= 0.65 && eu < 0.69) ||
                    (eu >= 0.71 && eu < 0.75) ||
                    (eu >= 0.77 && eu < 0.82))
              ? 2.1
              : isEncounter && ek === "kraken_ambush" && eu >= 0.58 && eu < 0.80
                ? (1 - (eu - 0.58) / 0.22) * 2.5
                : isEncounter && ek === "abyssal_cataclysm" && eu >= 0.24 && eu < 0.84
                  ? eu >= 0.62
                      ? 2.8 * (1 - (eu - 0.62) / 0.22)
                      : 1.1
                  : isEncounter && ek === "gate_barrage" && eu >= 0.44 && eu < 0.89
                    ? eu >= 0.77
                        ? 3.1 * (1 - (eu - 0.77) / 0.12)
                        : Math.sin(eu * 125) > -0.2
                          ? 1.9
                          : 0.7
                    : isEncounter && ek === "abyssal_scythe" && eu >= 0.54 && eu < 0.86
                      ? 3.5 * (1 - (eu - 0.54) / 0.32)
                      : 0
    const moveDir: 1 | -1 = life.krakenDir
    const headX = kx + Math.round(pose.headOffX * scale)

    // 1. Submerged silhouette coils & colossal shadow beneath the crimson waves
    if (pose.lurkShadow > 0.04 || pose.headVis > 0.15) {
        const shadowStrength = Math.max(pose.lurkShadow, pose.headVis * 0.72)
        const shadowRx = Math.round((14 + shadowStrength * 5) * scale)
        for (let dy = 1; dy <= Math.round(8 * scale); dy++) {
            const hw = Math.max(3, Math.round(shadowRx * (1 - dy / (9.5 * scale))))
            const rippleShift = Math.round(Math.sin(t * 2.4 + dy) * 1.2)
            for (let dx = -hw; dx <= hw; dx++) {
                if (dy > 3 && ((dx + dy + Math.floor(t * 2)) & 3) === 0) continue
                plot(kx + dx + rippleShift, waterY + dy, dy <= 3 ? P.reflDark : P.reflMid)
            }
        }
        // Submerged writhing coil shadows glimpsed underwater to left and right of the Kraken mass
        if (shadowStrength > 0.25) {
            for (const cSign of [-1, 1] as const) {
                for (let s = 0; s < 10; s++) {
                    const sx = kx + cSign * Math.round((18 + s * 1.8) * scale + Math.sin(t * 2.1 + s * 0.4) * 1.4)
                    const sy = waterY + Math.round((2 + Math.sin(s * 0.55) * 2.5) * scale)
                    if (sy > waterY && sy < artH) {
                        plot(sx, sy, s % 3 === 0 ? P.bodyDeep : P.reflDark)
                        plot(sx, sy + 1, P.reflMid)
                    }
                }
            }
        }
    }
    if (pose.lurkShadow > 0.2 || mode === "idle") {
        const wakeTick = Math.floor(t * 2.6) % 4
        for (let w = 0; w < 6; w++) {
            const wx = kx - moveDir * Math.round((11 + w * 4.8 + wakeTick * 0.7) * scale)
            plot(wx, waterY + (w & 1), w === 0 ? P.foamLight : w <= 2 ? P.foamMid : P.foamDark)
        }
    }

    // 2. Back-layer towering Kraken feeding-club tentacles & lower flanking arch coils
    if (pose.cArmH > 1.5) {
        drawTentacle(kx, waterY, Math.round(pose.cArmH * scale), 4.2 * scale, 2.4, 2.7, 1, 2, true)
    }
    if (pose.lOuterH > 1.5) {
        drawTentacle(
            kx + Math.round(pose.lOuterDx * scale),
            waterY,
            Math.round(pose.lOuterH * scale),
            (mode === "rise" ? 5.8 : 4.8) * scale,
            mode === "roar" ? 3.2 : 2.6,
            0.5,
            -1,
            2,
            true
        )
    }
    if (pose.rOuterH > 1.5) {
        drawTentacle(
            kx + Math.round(pose.rOuterDx * scale),
            waterY,
            Math.round(pose.rOuterH * scale),
            (mode === "rise" ? 5.8 : 4.8) * scale,
            mode === "roar" ? 3.3 : 2.7,
            2.3,
            1,
            2,
            true
        )
    }

    // Extra outer curling flank coils when the Kraken surges or unleashes tentacles (completing an 8-10 arm silhouette)
    const outerFlankH = Math.max(pose.lOuterH, pose.rOuterH) * 0.46
    if (outerFlankH > 4.5) {
        drawTentacle(
            kx + Math.round((pose.lOuterDx - 8) * scale),
            waterY + 1,
            Math.round(outerFlankH * scale),
            6.2 * scale,
            2.8,
            1.4,
            -1,
            1,
            false
        )
        drawTentacle(
            kx + Math.round((pose.rOuterDx + 8) * scale),
            waterY + 1,
            Math.round(outerFlankH * scale),
            6.2 * scale,
            2.9,
            3.1,
            1,
            1,
            false
        )
    }

    // 3. Mid-layer muscular grasping tentacles
    if (pose.lMidH > 1.5) {
        const slamWhip = mode === "slam" && u >= 0.44 && u < 0.62
        drawTentacle(
            kx + Math.round(pose.lMidDx * scale),
            waterY,
            Math.round(pose.lMidH * scale),
            slamWhip ? 2.2 * scale : (3.0 + (pose.lMidThick - 1) * 1.6) * scale,
            slamWhip ? 4.4 : mode === "slam" ? 3.4 : 2.1,
            0.4,
            -1,
            pose.lMidThick,
            false
        )
    }
    if (pose.rMidH > 1.5) {
        drawTentacle(
            kx + Math.round(pose.rMidDx * scale),
            waterY,
            Math.round(pose.rMidH * scale),
            (3.0 + (pose.rMidThick - 1) * 1.6) * scale,
            2.3,
            2.1,
            1,
            pose.rMidThick,
            false
        )
    }

    // 4. Unified Kraken head + roar acoustics (never snaps in/out between modes)
    if (pose.headVis > 0.04) {
        let flareEyes = false
        let lookDir: -1 | 0 | 1 = 0
        let isBlink = (t % 4.3) > 4.14 && pose.roar < 0.15

        if (isEncounter) {
            if (ek === "abyssal_duel") {
                flareEyes = eu >= 0.08 && eu < 0.84
                lookDir = eu < 0.82 ? grabSide : 0
                if (flareEyes) isBlink = false
            } else if (ek === "kraken_ambush") {
                flareEyes = eu >= 0.14 && eu < 0.80
                lookDir = eu < 0.66 ? grabSide : 0
                if (flareEyes) isBlink = false
            } else if (ek === "tense_standoff") {
                flareEyes = eu >= 0.16 && eu < 0.82
                lookDir = grabSide
                isBlink = false
            } else if (ek === "abyssal_cataclysm") {
                flareEyes = eu >= 0.10 && eu < 0.86
                lookDir = eu < 0.74 ? grabSide : 0
                isBlink = false
            } else if (ek === "gate_barrage") {
                flareEyes = eu >= 0.06 && eu < 0.86
                lookDir = eu < 0.78 ? grabSide : 0
                isBlink = false
            } else if (ek === "abyssal_scythe") {
                flareEyes = eu >= 0.06 && eu < 0.86
                lookDir = eu < 0.76 ? grabSide : 0
                isBlink = false
            } else {
                flareEyes = eu >= 0.10 && eu < 0.54
                lookDir = eu < 0.50 ? grabSide : 0
                isBlink = isBlink || (eu > 0.46 && eu < 0.54) || (eu > 0.64 && eu < 0.72)
            }
        } else if (mode === "peek") {
            if (life.flyerPhase === "dive") {
                flareEyes = true
                lookDir = fx < kx - 8 ? -1 : fx > kx + 8 ? 1 : 0
            } else {
                const scanPhase = Math.sin(u * Math.PI * 3.0)
                lookDir = scanPhase < -0.35 ? -1 : scanPhase > 0.35 ? 1 : 0
            }
        } else if (mode === "idle") {
            if (life.flyerPhase === "dive") {
                flareEyes = true
                lookDir = fx < kx - 8 ? -1 : fx > kx + 8 ? 1 : 0
            } else if (life.flyerPhase !== "absent" && Math.abs(fx - kx) < artW * 0.28) {
                lookDir = fx < kx - 8 ? -1 : fx > kx + 8 ? 1 : 0
            } else {
                lookDir = moveDir
            }
        } else if (mode === "tentacles") {
            flareEyes = u > 0.10 && u < 0.88
            lookDir = 0
        } else if (mode === "roar") {
            flareEyes = pose.roar > 0.12
            lookDir = 0
            if (flareEyes) isBlink = false
        } else if (mode === "rise") {
            flareEyes = true
            isBlink = false
            const lookPulse = Math.sin(u * Math.PI * 2.5)
            lookDir = pose.roar > 0.2 ? 0 : lookPulse < -0.35 ? -1 : lookPulse > 0.35 ? 1 : 0
        } else if (mode === "slam") {
            flareEyes = u > 0.16 && u < 0.68
            lookDir = u < 0.78 ? -1 : 0
            if (flareEyes) isBlink = false
        }

        drawHead(headX, waterY, pose.headVis, flareEyes, lookDir, isBlink, pose.roar)

        if (pose.roar > 0.20) {
            const roarMouthY = waterY - Math.round(36 * scale * pose.headVis * 0.22)
            const roarProg = isEncounter
                ? ek === "abyssal_duel"
                    ? eu >= 0.40
                        ? (eu - 0.42) / 0.14
                        : (eu - 0.12) / 0.18
                    : ek === "kraken_ambush"
                      ? (eu - 0.28) / 0.28
                      : ek === "abyssal_cataclysm"
                        ? (eu - 0.16) / 0.48
                        : ek === "gate_barrage"
                          ? eu >= 0.48
                              ? (eu - 0.50) / 0.22
                              : (eu - 0.08) / 0.16
                          : ek === "abyssal_scythe"
                            ? eu >= 0.34
                                ? (eu - 0.36) / 0.18
                                : (eu - 0.08) / 0.20
                            : ek === "tense_standoff"
                              ? (eu - 0.34) / 0.32
                              : (eu - 0.12) / 0.22
                : mode === "rise"
                  ? (u - 0.38) / 0.26
                  : (u - 0.18) / 0.60
            drawKrakenRoarEffects(headX, roarMouthY, Math.max(0.01, Math.min(0.99, roarProg)), Math.min(1, pose.roar * 1.05))
        }
    }

    // 5. Foreground muscular oral arms (rise apex, ambush triumph & standoff)
    if (pose.jawArmH > 1.5) {
        drawTentacle(kx - Math.round(9 * scale), waterY + 1, Math.round(pose.jawArmH * scale), 2.3 * scale, 3.4, 0.9, -1, 1.35, false)
        drawTentacle(kx + Math.round(9 * scale), waterY + 1, Math.round(pose.jawArmH * scale), 2.3 * scale, 3.6, 2.6, 1, 1.35, false)
    }

    // 6. Encounter sky-reaching targeted tentacles (multi-limbed 4–6 arm assaults, parries & mass severs!)
    if (isEncounter) {
        if (ek === "tentacle_snare" && eu < 0.88) {
            const reach = eu < 0.24 ? easeOutCubic(eu / 0.24) : eu < 0.44 ? 1 : 0
            const reachOuter = eu >= 0.05 ? (eu < 0.27 ? easeOutCubic((eu - 0.05) / 0.22) : eu < 0.44 ? 1 : 0) : 0
            const reachCenter = eu >= 0.09 ? (eu < 0.29 ? easeOutCubic((eu - 0.09) / 0.20) : eu < 0.44 ? 1 : 0) : 0
            const sliceElapsed = eu >= 0.44 ? (eu - 0.44) * life.encounterDur : -1
            if (reach > 0.02 || (sliceElapsed >= 0 && sliceElapsed < 3.1)) {
                // 5-Tentacle Abyssal Snare converging from inner pincers, outer flanking whips & central underside lash!
                drawTargetedTentacle(kx - Math.round(22 * scale), waterY, fx - 12, fy - 2, reachOuter, recoilTremor, -1, sliceElapsed, 1.4, 1.35, 0.9)
                drawTargetedTentacle(kx + Math.round(22 * scale), waterY, fx + 12, fy - 2, reachOuter, recoilTremor, 1, sliceElapsed, 2.7, 1.35, 0.9)
                drawTargetedTentacle(kx - Math.round(12 * scale), waterY, fx - 5, fy + 1, reach, recoilTremor, -1, sliceElapsed, 0.2, 0.95, 1.08)
                drawTargetedTentacle(kx + Math.round(12 * scale), waterY, fx + 5, fy + 1, reach, recoilTremor, 1, sliceElapsed, 1.9, 0.95, 1.08)
                drawTargetedTentacle(kx, waterY, fx, fy + 7, reachCenter, recoilTremor, grabSide, sliceElapsed, 3.8, 0.72, 1.12)
            }
        } else if (ek === "abyssal_duel" && eu >= 0.13 && eu < 0.84) {
            const origX = Math.round(life.encounterOriginX)
            const origY = Math.round(life.encounterOriginY)
            // Volley 1 (0.13..0.44): 3 staggered whips converging on Sovereign's original hover spot, parried at eu=0.30
            if (eu < 0.44) {
                const whipStarts = [0.13, 0.16, 0.19]
                const whipAnchors = [
                    kx + grabSide * Math.round(13 * scale),
                    kx - grabSide * Math.round(10 * scale),
                    kx + grabSide * Math.round(22 * scale),
                ]
                const whipTipOffsets = [
                    { dx: -grabSide * 2, dy: 1, bend: 1.0, curl: grabSide, thick: 1.05 },
                    { dx: grabSide * 6, dy: 5, bend: 1.25, curl: (grabSide === 1 ? -1 : 1) as 1 | -1, thick: 0.9 },
                    { dx: -grabSide * 9, dy: -3, bend: 1.35, curl: grabSide, thick: 0.95 },
                ]
                for (let w = 0; w < 3; w++) {
                    const ws = whipStarts[w]
                    if (eu < ws) continue
                    const reachW =
                        eu < ws + 0.11
                            ? easeOutCubic((eu - ws) / 0.11)
                            : eu < 0.32
                              ? 1
                              : Math.max(0, 1 - smoothstep01((eu - 0.32) / 0.12))
                    if (reachW > 0.02) {
                        const clashTremor1 = eu >= 0.28 && eu < 0.38 ? 1.9 : 0
                        drawTargetedTentacle(
                            whipAnchors[w],
                            waterY,
                            origX + whipTipOffsets[w].dx,
                            origY + whipTipOffsets[w].dy,
                            reachW,
                            clashTremor1,
                            whipTipOffsets[w].curl,
                            -1,
                            w * 1.6,
                            whipTipOffsets[w].bend,
                            whipTipOffsets[w].thick
                        )
                    }
                }
            }
            // Volley 2 (0.26..0.55): 3 counter-sweep whips arcing to intercept Sovereign's dash flank, parried at eu=0.41
            if (eu >= 0.26 && eu < 0.55) {
                const dashFarX = Math.max(
                    24,
                    Math.min(artW - 24, life.encounterOriginX + life.encounterDashDir * Math.min(50, artW * 0.29))
                )
                const oppSide = (grabSide === 1 ? -1 : 1) as 1 | -1
                const v2Specs = [
                    { start: 0.26, anchor: kx + oppSide * Math.round(12 * scale), dx: 0, dy: -3, curl: oppSide, bend: 1.0, thick: 1.05 },
                    { start: 0.29, anchor: kx + oppSide * Math.round(22 * scale), dx: -7 * oppSide, dy: 2, curl: oppSide, bend: 1.3, thick: 0.92 },
                    { start: 0.31, anchor: kx, dx: 6 * oppSide, dy: -6, curl: grabSide, bend: 0.85, thick: 0.88 },
                ]
                for (let w = 0; w < v2Specs.length; w++) {
                    const sp = v2Specs[w]
                    if (eu < sp.start) continue
                    const reach2 =
                        eu < sp.start + 0.10
                            ? easeOutCubic((eu - sp.start) / 0.10)
                            : eu < 0.43
                              ? 1
                              : Math.max(0, 1 - smoothstep01((eu - 0.43) / 0.12))
                    if (reach2 > 0.02) {
                        const clashTremor2 = eu >= 0.39 && eu < 0.49 ? 2.1 : 0
                        drawTargetedTentacle(
                            sp.anchor,
                            waterY,
                            Math.round(dashFarX + sp.dx),
                            Math.round(Math.max(16, life.encounterOriginY + sp.dy)),
                            reach2,
                            clashTremor2,
                            sp.curl,
                            -1,
                            w * 2.1 + 0.7,
                            sp.bend,
                            sp.thick
                        )
                    }
                }
            }
            // Volley 3 (0.48..0.82): 3 towering mid-sky guard & strike tentacles intercepting the shadow-lance barrage
            if (eu >= 0.48 && eu < 0.82) {
                const guardEnv =
                    eu < 0.56 ? easeOutCubic((eu - 0.48) / 0.08) : eu > 0.72 ? Math.max(0, 1 - smoothstep01((eu - 0.72) / 0.10)) : 1
                const gTargets = [
                    { ax: kx - Math.round(20 * scale), tx: headX - Math.round(14 * scale), ty: waterY - Math.round(27 * scale), curl: -1 as const, bend: 1.1 },
                    { ax: kx, tx: headX, ty: waterY - Math.round(33 * scale), curl: grabSide, bend: 0.75 },
                    { ax: kx + Math.round(20 * scale), tx: headX + Math.round(14 * scale), ty: waterY - Math.round(27 * scale), curl: 1 as const, bend: 1.1 },
                ]
                for (let g = 0; g < gTargets.length; g++) {
                    const gt = gTargets[g]
                    drawTargetedTentacle(
                        gt.ax,
                        waterY,
                        gt.tx + Math.round(Math.sin(t * 7 + g * 2) * 2),
                        Math.max(14, gt.ty),
                        guardEnv,
                        recoilTremor,
                        gt.curl,
                        -1,
                        g * 1.9,
                        gt.bend,
                        0.96
                    )
                }
            }
        } else if (ek === "kraken_ambush") {
            // Ambush Strike 1 (0.12..0.40): 4 ferocious tentacles slamming onto Sovereign's dive spot (crushing Decoy 1 after eu=0.235!)
            if (eu >= 0.12 && eu < 0.40) {
                const swatSweep = eu >= 0.24 && eu < 0.34 ? Math.sin(((eu - 0.24) / 0.10) * Math.PI) * 5 * life.encounterDashDir : 0
                const tipBaseX = Math.round(life.encounterOriginX + swatSweep)
                const tipBaseY = Math.round(Math.min(hzTop - 12, life.encounterOriginY + 12))
                const ambSpecs = [
                    { start: 0.12, ax: kx + grabSide * Math.round(11 * scale), dx: 0, dy: 0, curl: grabSide, bend: 1.0, thick: 1.10 },
                    { start: 0.13, ax: kx + grabSide * Math.round(22 * scale), dx: -7, dy: 2, curl: grabSide, bend: 1.35, thick: 0.96 },
                    { start: 0.15, ax: kx - grabSide * Math.round(13 * scale), dx: 7, dy: 2, curl: (grabSide === 1 ? -1 : 1) as 1 | -1, bend: 1.2, thick: 0.94 },
                    { start: 0.16, ax: kx, dx: -3 * life.encounterDashDir, dy: -4, curl: grabSide, bend: 0.85, thick: 0.90 },
                ]
                for (let a = 0; a < ambSpecs.length; a++) {
                    const sp = ambSpecs[a]
                    if (eu < sp.start) continue
                    const reach1 =
                        eu < sp.start + 0.11
                            ? easeOutCubic((eu - sp.start) / 0.11)
                            : eu < 0.29
                              ? 1
                              : Math.max(0, 1 - smoothstep01((eu - 0.29) / 0.11))
                    if (reach1 > 0.02) {
                        drawTargetedTentacle(sp.ax, waterY, tipBaseX + sp.dx, tipBaseY + sp.dy, reach1, 1.35, sp.curl, -1, a * 1.8, sp.bend, sp.thick)
                    }
                }
            }
            // Ambush Strike 2 (0.31..0.56): Kraken lashes toward Sovereign's first teleport flank before Sovereign blinks overhead!
            if (eu >= 0.31 && eu < 0.56) {
                const blinkFlankX = Math.round(
                    Math.max(24, Math.min(artW - 24, life.encounterOriginX + life.encounterDashDir * Math.min(44, artW * 0.25)))
                )
                const blinkFlankY = Math.round(Math.max(16, life.encounterOriginY - 5))
                const oppSide = (grabSide === 1 ? -1 : 1) as 1 | -1
                const chaseSpecs = [
                    { start: 0.31, ax: kx + oppSide * Math.round(14 * scale), dx: 0, dy: 0, curl: oppSide, bend: 1.15, thick: 1.04 },
                    { start: 0.33, ax: kx + oppSide * Math.round(24 * scale), dx: -6 * life.encounterDashDir, dy: 3, curl: oppSide, bend: 1.35, thick: 0.94 },
                    { start: 0.35, ax: kx, dx: 5 * life.encounterDashDir, dy: -4, curl: grabSide, bend: 0.95, thick: 0.90 },
                ]
                for (let c = 0; c < chaseSpecs.length; c++) {
                    const cs = chaseSpecs[c]
                    if (eu < cs.start) continue
                    const reachChase =
                        eu < cs.start + 0.10
                            ? easeOutCubic((eu - cs.start) / 0.10)
                            : eu < 0.48
                              ? 1
                              : Math.max(0, 1 - smoothstep01((eu - 0.48) / 0.08))
                    if (reachChase > 0.02) {
                        drawTargetedTentacle(cs.ax, waterY, blinkFlankX + cs.dx, blinkFlankY + cs.dy, reachChase, 1.25, cs.curl, -1, c * 2.1 + 0.5, cs.bend, cs.thick)
                    }
                }
            }
            // Intercepting Guard Wall (0.48..0.94): 3 sky-guard tentacles rising; twin central arms severed by Sovereign's counter-dive at eu=0.60!
            if (eu >= 0.48 && eu < 0.94) {
                const reach2 = eu < 0.57 ? easeOutCubic((eu - 0.48) / 0.09) : eu < 0.60 ? 1 : 0
                const sliceElapsed2 = eu >= 0.60 ? (eu - 0.60) * life.encounterDur : -1
                const flankSign: 1 | -1 = grabSide === 1 ? -1 : 1
                const oppSign: 1 | -1 = flankSign === 1 ? -1 : 1
                if (reach2 > 0.02 || (sliceElapsed2 >= 0 && sliceElapsed2 < 2.9)) {
                    drawTargetedTentacle(
                        kx + flankSign * Math.round(11 * scale),
                        waterY,
                        kx + flankSign * Math.round(7 * scale),
                        Math.max(14, waterY - Math.round(29 * scale)),
                        reach2,
                        recoilTremor,
                        flankSign,
                        sliceElapsed2,
                        0.4,
                        1.05,
                        1.02
                    )
                    drawTargetedTentacle(
                        kx + oppSign * Math.round(12 * scale),
                        waterY,
                        kx + oppSign * Math.round(8 * scale),
                        Math.max(14, waterY - Math.round(27 * scale)),
                        reach2,
                        recoilTremor,
                        oppSign,
                        sliceElapsed2,
                        2.1,
                        1.05,
                        0.96
                    )
                }
                const outerSurv = eu < 0.57 ? easeOutCubic((eu - 0.48) / 0.09) : Math.max(0, 1 - smoothstep01((eu - 0.60) / 0.24))
                if (outerSurv > 0.02) {
                    drawTargetedTentacle(
                        kx,
                        waterY,
                        kx + flankSign * Math.round(2 * scale),
                        Math.max(14, waterY - Math.round(33 * scale)),
                        outerSurv,
                        recoilTremor,
                        flankSign,
                        -1,
                        3.5,
                        0.8,
                        1.05
                    )
                }
            }
        } else if (ek === "tense_standoff" && eu >= 0.18 && eu < 0.82) {
            // 4 Coiling Perimeter Tentacles surging upward into the sky pressure field
            const reachEnv =
                eu < 0.30 ? easeOutCubic((eu - 0.18) / 0.12) : eu > 0.68 ? Math.max(0, 1 - smoothstep01((eu - 0.68) / 0.14)) : 1
            const lungePush = eu >= 0.50 && eu < 0.68 ? Math.sin(((eu - 0.50) / 0.18) * Math.PI) * 6 : 0
            const standoffArms = [
                { ax: kx - Math.round(22 * scale), tx: Math.round((kx + fx) * 0.5) - 18, ty: fy + 16 - lungePush, curl: -1 as const, bend: 1.25 },
                { ax: kx - Math.round(10 * scale), tx: Math.round((kx + fx) * 0.5) - 7, ty: fy + 21 - lungePush, curl: -1 as const, bend: 0.9 },
                { ax: kx + Math.round(10 * scale), tx: Math.round((kx + fx) * 0.5) + 7, ty: fy + 21 - lungePush, curl: 1 as const, bend: 0.9 },
                { ax: kx + Math.round(22 * scale), tx: Math.round((kx + fx) * 0.5) + 18, ty: fy + 16 - lungePush, curl: 1 as const, bend: 1.25 },
            ]
            for (let s = 0; s < standoffArms.length; s++) {
                const arm = standoffArms[s]
                drawTargetedTentacle(
                    arm.ax,
                    waterY,
                    arm.tx,
                    Math.max(14, Math.min(waterY - 12, arm.ty)),
                    reachEnv,
                    recoilTremor,
                    arm.curl,
                    -1,
                    s * 1.4,
                    arm.bend,
                    s === 0 || s === 3 ? 1.04 : 0.92
                )
            }
        } else if (ek === "abyssal_cataclysm" && eu >= 0.16 && eu < 0.82) {
            // 4 Towering Flanking Tentacles framing the abyssal beam struggle before recoiling under overpowering blast!
            const reachEnv =
                eu < 0.28 ? easeOutCubic((eu - 0.16) / 0.12) : eu >= 0.64 ? Math.max(0, 1 - smoothstep01((eu - 0.64) / 0.18)) : 1
            const catArms = [
                { ax: kx - Math.round(24 * scale), tx: headX - Math.round(28 * scale), ty: Math.max(16, fy + 12), curl: -1 as const, bend: 1.35, thick: 1.1 },
                { ax: kx - Math.round(12 * scale), tx: headX - Math.round(16 * scale), ty: Math.max(20, fy + 20), curl: -1 as const, bend: 0.95, thick: 0.95 },
                { ax: kx + Math.round(12 * scale), tx: headX + Math.round(16 * scale), ty: Math.max(20, fy + 20), curl: 1 as const, bend: 0.95, thick: 0.95 },
                { ax: kx + Math.round(24 * scale), tx: headX + Math.round(28 * scale), ty: Math.max(16, fy + 12), curl: 1 as const, bend: 1.35, thick: 1.1 },
            ]
            for (let c = 0; c < catArms.length; c++) {
                const arm = catArms[c]
                drawTargetedTentacle(
                    arm.ax,
                    waterY,
                    arm.tx,
                    Math.min(waterY - 10, arm.ty),
                    reachEnv,
                    recoilTremor,
                    arm.curl,
                    -1,
                    c * 1.5,
                    arm.bend,
                    arm.thick
                )
            }
        } else if (ek === "gate_barrage" && eu >= 0.26 && eu < 0.84) {
            // 5 Active Sky Tentacles: 3 snappy sword-parrying whips intercepting parried gates + 2 outer counter-whips!
            const parrySpecs = [
                // Matches parried Portal 6 (arrives 0.451)
                { start: 0.34, peak: 0.45, end: 0.60, ax: kx - Math.round(21 * scale), tx: headX - Math.round(20 * scale), ty: waterY - Math.round(18 * scale), curl: -1 as const },
                // Matches parried Portal 5 (arrives 0.536)
                { start: 0.41, peak: 0.53, end: 0.68, ax: kx + Math.round(18 * scale), tx: headX + Math.round(14 * scale), ty: waterY - Math.round(23 * scale), curl: 1 as const },
                // Matches parried Portal 8 (arrives 0.566)
                { start: 0.45, peak: 0.56, end: 0.72, ax: kx - Math.round(9 * scale), tx: headX - Math.round(3 * scale), ty: waterY - Math.round(26 * scale), curl: 1 as const },
            ]
            for (let pIdx = 0; pIdx < parrySpecs.length; pIdx++) {
                const ps = parrySpecs[pIdx]
                if (eu < ps.start || eu > ps.end) continue
                const rEnv =
                    eu < ps.peak
                        ? easeOutCubic((eu - ps.start) / (ps.peak - ps.start))
                        : Math.max(0, 1 - smoothstep01((eu - ps.peak) / (ps.end - ps.peak)))
                drawTargetedTentacle(ps.ax, waterY, ps.tx, Math.max(14, ps.ty), rEnv, recoilTremor, ps.curl, -1, pIdx * 2.1, 1.15, 0.94)
            }

            // Twin Outer Berserk Counter-Whips lunging skyward toward the Sovereign before the Grand Greatsword smash (0.26..0.82)
            const counterEnv =
                eu < 0.38 ? easeOutCubic((eu - 0.26) / 0.12) : eu >= 0.76 ? Math.max(0, 1 - smoothstep01((eu - 0.76) / 0.08)) : 1
            drawTargetedTentacle(
                kx - Math.round(25 * scale),
                waterY,
                fx - 15,
                Math.min(waterY - 12, fy + 16),
                counterEnv,
                recoilTremor,
                -1,
                -1,
                0.8,
                1.3,
                1.05
            )
            drawTargetedTentacle(
                kx + Math.round(25 * scale),
                waterY,
                fx + 15,
                Math.min(waterY - 12, fy + 16),
                counterEnv,
                recoilTremor,
                1,
                -1,
                2.9,
                1.3,
                1.05
            )
        } else if (ek === "abyssal_scythe" && eu >= 0.18 && eu < 0.88) {
            // 4 Towering Guard Tentacles lunging up to shield Kraken -> cleanly severed by Abyssal Scythe plunge at eu=0.54!
            const reachG = eu < 0.32 ? easeOutCubic((eu - 0.18) / 0.14) : eu < 0.54 ? 1 : 0
            const reachOuter = eu >= 0.22 ? (eu < 0.36 ? easeOutCubic((eu - 0.22) / 0.14) : eu < 0.54 ? 1 : Math.max(0, 1 - smoothstep01((eu - 0.54) / 0.20))) : 0
            const sliceElapsed = eu >= 0.54 ? (eu - 0.54) * life.encounterDur : -1
            if (reachG > 0.02 || (sliceElapsed >= 0 && sliceElapsed < 3.0)) {
                drawTargetedTentacle(
                    kx - Math.round(13 * scale),
                    waterY,
                    headX - Math.round(9 * scale),
                    Math.max(14, Math.min(waterY - 16, fy + 12)),
                    reachG,
                    recoilTremor,
                    -1,
                    sliceElapsed,
                    0.9,
                    1.05,
                    1.04
                )
                drawTargetedTentacle(
                    kx + Math.round(13 * scale),
                    waterY,
                    headX + Math.round(9 * scale),
                    Math.max(14, Math.min(waterY - 16, fy + 12)),
                    reachG,
                    recoilTremor,
                    1,
                    sliceElapsed,
                    2.2,
                    1.05,
                    1.04
                )
            }
            if (reachOuter > 0.02) {
                drawTargetedTentacle(
                    kx - Math.round(24 * scale),
                    waterY,
                    fx - 11 * life.encounterDashDir,
                    Math.max(16, Math.min(waterY - 14, fy + 15)),
                    reachOuter,
                    recoilTremor,
                    -1,
                    -1,
                    1.6,
                    1.3,
                    0.96
                )
                drawTargetedTentacle(
                    kx + Math.round(24 * scale),
                    waterY,
                    headX + Math.round(20 * scale),
                    Math.max(16, Math.min(waterY - 14, fy + 18)),
                    reachOuter,
                    recoilTremor,
                    1,
                    -1,
                    3.1,
                    1.3,
                    0.96
                )
            }
        }
    }

    // 7. Synchronized surface splashes & impact shockwaves
    drawWaterlineFoam(
        kx,
        waterY,
        Math.round((11 + pose.headVis * 6 + (pose.lOuterH > 4 ? 5 : 0)) * scale),
        0.74 + pose.headVis * 0.26
    )
    if (isEncounter) {
        if (ek === "kraken_ambush") {
            if (eu >= 0.14 && eu < 0.38) {
                drawSplash(kx, waterY, (eu - 0.14) / 0.24, Math.round(9 * scale))
            } else if (eu >= 0.58 && eu < 0.84) {
                const sp = (eu - 0.58) / 0.26
                drawSplash(kx - Math.round(17 * scale), waterY, sp, Math.round(10 * scale))
                drawSplash(kx + Math.round(17 * scale), waterY, sp, Math.round(10 * scale))
            }
        } else if (ek === "abyssal_duel") {
            if (eu < 0.20) {
                drawSplash(kx, waterY, eu / 0.20, Math.round(7 * scale))
            } else if (eu >= 0.52 && eu < 0.80) {
                drawSplash(kx + Math.round(Math.sin(eu * 40) * 8 * scale), waterY, ((eu - 0.52) * 3.5) % 1, Math.round(6 * scale))
            } else if (eu >= 0.80 && eu < 0.96) {
                drawSplash(kx, waterY, (eu - 0.80) / 0.16, Math.round(7 * scale))
            }
        } else if (ek === "tense_standoff") {
            if (eu < 0.24) {
                drawSplash(kx, waterY, eu / 0.24, Math.round(6 * scale))
            } else if (eu >= 0.62 && eu < 0.86) {
                const sp = (eu - 0.62) / 0.24
                drawSplash(kx - Math.round(18 * scale), waterY, sp, Math.round(7 * scale))
                drawSplash(kx + Math.round(18 * scale), waterY, sp, Math.round(7 * scale))
            }
        } else if (ek === "abyssal_cataclysm") {
            if (eu < 0.22) {
                drawSplash(kx, waterY, eu / 0.22, Math.round(8 * scale))
            } else if (eu >= 0.64 && eu < 0.92) {
                const sp = (eu - 0.64) / 0.28
                drawSplash(kx, waterY, sp, Math.round(11 * scale))
                drawSplash(kx - Math.round(20 * scale), waterY, sp, Math.round(8 * scale))
                drawSplash(kx + Math.round(20 * scale), waterY, sp, Math.round(8 * scale))
            }
        } else if (ek === "gate_barrage") {
            if (eu < 0.20) {
                drawSplash(kx, waterY, eu / 0.20, Math.round(8 * scale))
            } else if (eu >= 0.44 && eu < 0.77) {
                const sp1 = ((eu - 0.44) * 5.2) % 1
                const sp2 = ((eu - 0.44) * 5.2 + 0.48) % 1
                drawSplash(kx + Math.round(Math.sin(eu * 58) * 14 * scale), waterY, sp1, Math.round(7 * scale))
                drawSplash(kx - Math.round(Math.cos(eu * 46) * 17 * scale), waterY, sp2, Math.round(6 * scale))
            } else if (eu >= 0.77 && eu < 0.96) {
                const sp = (eu - 0.77) / 0.19
                drawSplash(kx, waterY, sp, Math.round(14 * scale))
                drawSplash(kx - Math.round(16 * scale), waterY, sp, Math.round(10 * scale))
                drawSplash(kx + Math.round(16 * scale), waterY, sp, Math.round(10 * scale))
                drawSplash(kx - Math.round(28 * scale), waterY, Math.min(0.99, sp * 1.15), Math.round(8 * scale))
                drawSplash(kx + Math.round(28 * scale), waterY, Math.min(0.99, sp * 1.15), Math.round(8 * scale))
            }
        } else if (ek === "abyssal_scythe") {
            if (eu < 0.20) {
                drawSplash(kx, waterY, eu / 0.20, Math.round(8 * scale))
            } else if (eu >= 0.54 && eu < 0.94) {
                const attackDir = life.encounterDashDir
                const impactX = Math.max(22, Math.min(artW - 22, headX + Math.round(attackDir * 5 * scale)))
                const sp = (eu - 0.54) / 0.40
                drawSplash(impactX, waterY, Math.min(0.99, sp * 1.1), Math.round(15 * scale))
                drawSplash(impactX - Math.round(14 * scale), waterY, sp, Math.round(11 * scale))
                drawSplash(impactX + Math.round(14 * scale), waterY, sp, Math.round(11 * scale))
                drawSplash(impactX - Math.round(26 * scale), waterY, Math.min(0.99, sp * 1.2), Math.round(8 * scale))
                drawSplash(impactX + Math.round(26 * scale), waterY, Math.min(0.99, sp * 1.2), Math.round(8 * scale))
            }
        } else {
            if (eu < 0.24) {
                drawSplash(kx, waterY, eu / 0.24, Math.round(7 * scale))
            } else if (eu >= 0.64 && eu < 0.88) {
                const sp = (eu - 0.64) / 0.24
                drawSplash(kx - Math.round(12 * scale), waterY, sp, Math.round(8 * scale))
                drawSplash(kx + Math.round(12 * scale), waterY, sp, Math.round(8 * scale))
            }
        }
    } else if (mode === "peek" && u < 0.34) {
        drawSplash(kx, waterY, u / 0.34, Math.round(6 * scale))
    } else if (mode === "tentacles" && u < 0.38) {
        drawSplash(kx - Math.round(26 * scale), waterY, Math.max(0, (u - 0.06) / 0.30), Math.round(4 * scale))
        drawSplash(kx + Math.round(26 * scale), waterY, Math.max(0, (u - 0.14) / 0.24), Math.round(4 * scale))
    } else if ((mode === "roar" || mode === "rise") && u < 0.32) {
        const sx = Math.round((mode === "rise" ? 22 : 16) * scale)
        drawSplash(kx - sx, waterY, u / 0.32, Math.round(5 * scale))
        drawSplash(kx + sx, waterY, u / 0.32, Math.round(5 * scale))
    } else if (mode === "lurk" && u >= 0.12 && u < 0.34) {
        drawSplash(kx, waterY, (u - 0.12) / 0.22, Math.round(5 * scale))
    } else if (mode === "slam") {
        if (u >= 0.51 && u < 0.88) {
            const sp = (u - 0.51) / 0.37
            const slamL = kx - Math.round(22 * scale)
            drawSplash(slamL, waterY, sp, Math.round(9 * scale))
            if (sp < 0.68) {
                const shock = Math.round(sp * 20 * scale)
                plot(slamL - shock, waterY, P.foamLight)
                plot(slamL + shock, waterY, P.foamLight)
                plot(slamL - Math.round(shock * 0.6), waterY - 1, P.foamMid)
                plot(slamL + Math.round(shock * 0.6), waterY - 1, P.foamMid)
            }
        }
        if (u >= 0.61 && u < 0.98) {
            const sp2 = (u - 0.61) / 0.37
            const slamR = kx + Math.round(22 * scale)
            drawSplash(kx, waterY, sp2, Math.round(8 * scale))
            drawSplash(slamR, waterY, sp2, Math.round(9 * scale))
            if (sp2 < 0.68) {
                const shock2 = Math.round(sp2 * 22 * scale)
                plot(slamR - shock2, waterY, P.foamLight)
                plot(slamR + shock2, waterY, P.foamLight)
                plot(slamR - Math.round(shock2 * 0.6), waterY - 1, P.foamMid)
                plot(slamR + Math.round(shock2 * 0.6), waterY - 1, P.foamMid)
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

    // Kraken & Floating Figure Encounter Visual Effects (intense multi-hit combat choreography!)
    if (life.encounterActive) {
        const C = SKY_CREATURE_PALETTE

        const drawHitStar = (
            cx: number,
            cy: number,
            radius: number,
            coreCol: number,
            rimCol: number,
            alpha: number,
            diagRatio = 0.62
        ) => {
            if (alpha <= 0.03 || radius < 1) return
            const mainArm = Math.max(2, Math.round(radius))
            const diagArm = Math.max(1, Math.round(mainArm * diagRatio))
            blendGlobalPx(cx, cy, C.auraBlaze, alpha)
            for (let k = -mainArm; k <= mainArm; k++) {
                if (k === 0) continue
                const kf = 1 - Math.abs(k) / (mainArm + 1.2)
                const c = Math.abs(k) <= Math.max(1, Math.floor(mainArm * 0.32)) ? coreCol : rimCol
                blendGlobalPx(cx + k, cy, c, alpha * kf)
                blendGlobalPx(cx, cy + k, c, alpha * kf)
                if (Math.abs(k) <= 2) {
                    blendGlobalPx(cx + k, cy + 1, C.auraVoid, alpha * 0.45)
                }
            }
            for (let k = -diagArm; k <= diagArm; k++) {
                if (k === 0) continue
                const kf = 1 - Math.abs(k) / (diagArm + 1.2)
                const c = Math.abs(k) <= 1 ? coreCol : rimCol
                blendGlobalPx(cx + k, cy + k, c, alpha * 0.85 * kf)
                blendGlobalPx(cx + k, cy - k, c, alpha * 0.85 * kf)
            }
        }

        const drawClashLightning = (
            x0: number,
            y0: number,
            x1: number,
            y1: number,
            seed: number,
            coreCol: number,
            glowCol: number,
            alpha: number,
            amp = 2.4
        ) => {
            const dist = Math.hypot(x1 - x0, y1 - y0)
            const segs = Math.max(5, Math.min(16, Math.round(dist * 0.52)))
            const dx = x1 - x0
            const dy = y1 - y0
            const nx = dist > 0.01 ? -dy / dist : 0
            const ny = dist > 0.01 ? dx / dist : 0
            const tick = Math.floor(t * 28)
            const beadU = (t * 3.8 + seed * 0.37) % 1
            let prevX = x0
            let prevY = y0
            for (let s = 1; s <= segs; s++) {
                const f = s / segs
                const env = Math.sin(f * Math.PI)
                const jitter =
                    s === segs
                        ? 0
                        : (Math.sin(tick * 7.3 + seed * 3.1 + s * 2.7) * 0.66 +
                              Math.cos(tick * 11.9 + seed * 5.7 - s * 4.1) * 0.34) *
                          amp *
                          env
                const curX = x0 + dx * f + nx * jitter
                const curY = y0 + dy * f + ny * jitter
                const subSteps = Math.max(1, Math.ceil(Math.hypot(curX - prevX, curY - prevY)))
                for (let k = 0; k <= subSteps; k++) {
                    const kf = k / subSteps
                    const segF = (s - 1 + kf) / segs
                    const px = Math.round(prevX + (curX - prevX) * kf)
                    const py = Math.round(prevY + (curY - prevY) * kf)
                    const nearBead = Math.abs(segF - beadU) < 0.14
                    blendGlobalPx(px, py - 1, C.auraVoid, alpha * 0.42)
                    blendGlobalPx(px, py + 1, glowCol, alpha * (nearBead ? 0.82 : 0.56))
                    blendGlobalPx(px, py, nearBead ? C.auraBlaze : coreCol, alpha)
                    if (nearBead) {
                        blendGlobalPx(px + 1, py, coreCol, alpha * 0.72)
                    }
                }
                // Dynamic short forked offshoot spark spurs jumping off vertices
                if (s > 1 && s < segs && ((s + tick + Math.floor(seed * 3)) % 4 === 0)) {
                    const spurDir = ((s + tick) & 1) === 0 ? 1 : -1
                    const spurLen = 3 + ((s + tick) % 3)
                    for (let sp = 1; sp <= spurLen; sp++) {
                        const sx = Math.round(curX + (nx * spurDir * 0.85 + dx / Math.max(1, dist) * 0.45) * sp)
                        const sy = Math.round(curY + (ny * spurDir * 0.85 + dy / Math.max(1, dist) * 0.45) * sp)
                        blendGlobalPx(sx, sy, sp === 1 ? coreCol : glowCol, alpha * (1 - sp / (spurLen + 1)) * 0.85)
                    }
                }
                prevX = curX
                prevY = curY
            }
        }

        const drawSlashArc = (
            cx: number,
            cy: number,
            radius: number,
            angStart: number,
            angEnd: number,
            prog: number,
            alpha: number
        ) => {
            if (prog <= 0 || prog >= 1 || alpha <= 0.03) return
            const headProg = easeOutCubic(Math.min(1, prog * 1.38))
            const tailProg = Math.max(0, (prog - 0.22) / 0.78)
            const curStart = angStart + (angEnd - angStart) * tailProg
            const curEnd = angStart + (angEnd - angStart) * headProg
            const steps = Math.max(20, Math.round(radius * 2.9))
            for (let i = 0; i <= steps; i++) {
                const uArc = i / steps
                const ang = curStart + (curEnd - curStart) * uArc
                const thickness = Math.sin(uArc * Math.PI)
                const px = Math.round(cx + Math.cos(ang) * radius)
                const py = Math.round(cy + Math.sin(ang) * radius * 0.78)
                const col = uArc > 0.70 ? C.auraBlaze : uArc > 0.36 ? C.auraCore : C.auraBright
                blendGlobalPx(px, py, col, alpha * (0.55 + 0.45 * thickness))
                if (thickness > 0.35) {
                    const ix = Math.round(cx + Math.cos(ang) * Math.max(1, radius - 1.4))
                    const iy = Math.round(cy + Math.sin(ang) * Math.max(1, radius - 1.4) * 0.78)
                    blendGlobalPx(ix, iy, C.auraVoid, alpha * 0.76)
                    const ox = Math.round(cx + Math.cos(ang) * (radius + 1.2))
                    const oy = Math.round(cy + Math.sin(ang) * (radius + 1.2) * 0.78)
                    blendGlobalPx(ox, oy, uArc > 0.65 ? C.auraCore : C.auraCrimson, alpha * 0.72)
                }
                if (thickness > 0.68) {
                    const ix2 = Math.round(cx + Math.cos(ang) * Math.max(1, radius - 2.4))
                    const iy2 = Math.round(cy + Math.sin(ang) * Math.max(1, radius - 2.4) * 0.78)
                    blendGlobalPx(ix2, iy2, C.auraCrimson, alpha * 0.42)
                }
            }
            // Razor crescent tip ember sparks flying along sweep tangent
            if (prog < 0.85) {
                const headTan = curEnd + Math.sign(angEnd - angStart) * Math.PI * 0.45
                for (let k = 1; k <= 3; k++) {
                    const ex = Math.round(cx + Math.cos(curEnd) * radius + Math.cos(headTan) * k * 1.4)
                    const ey = Math.round(cy + Math.sin(curEnd) * radius * 0.78 + Math.sin(headTan) * k * 1.2)
                    blendGlobalPx(ex, ey, k === 1 ? C.auraBlaze : C.auraCore, alpha * (1 - k * 0.25))
                }
            }
        }

        const drawClashBurst = (cx: number, cy: number, prog: number, maxR: number, seed: number, alpha: number) => {
            if (prog <= 0 || prog >= 1 || alpha <= 0.03) return
            const fade = (1 - Math.pow(prog, 1.22)) * alpha
            const rRing = 2 + easeOutCubic(prog) * maxR
            const ringSteps = Math.max(18, Math.round(rRing * 3.4))
            // Brief sharp 4-point Impact Hit-Star on detonation onset
            if (prog < 0.36) {
                const starAlpha = (1 - prog / 0.36) * alpha
                drawHitStar(Math.round(cx), Math.round(cy), Math.max(4, maxR * 0.56), C.auraBlaze, C.auraCore, starAlpha, 0.58)
            }
            // Outer shockwave ring + trailing inner dark-void echo ring
            for (let i = 0; i < ringSteps; i++) {
                const a = (i / ringSteps) * Math.PI * 2
                const cA = Math.cos(a)
                const sA = Math.sin(a)
                blendGlobalPx(
                    Math.round(cx + cA * rRing),
                    Math.round(cy + sA * rRing * 0.85),
                    prog < 0.30 && (i & 1) === 0 ? C.auraBlaze : i % 3 === 0 ? C.auraCore : C.auraBright,
                    fade * 0.90
                )
                if (prog > 0.08 && prog < 0.82 && (i & 1) === 0) {
                    const innerR = Math.max(1.5, rRing * 0.72)
                    blendGlobalPx(
                        Math.round(cx + cA * innerR),
                        Math.round(cy + sA * innerR * 0.85),
                        C.auraVoid,
                        fade * 0.62
                    )
                }
            }
            // Elongated 2-3px high-velocity directional spark streaks + ember puffs
            for (let sp = 0; sp < 12; sp++) {
                const a = (sp / 12) * Math.PI * 2 + seed * 0.7
                const cA = Math.cos(a)
                const sA = Math.sin(a)
                const d = 2.5 + prog * maxR * (0.90 + (sp % 3) * 0.28)
                const headCol = sp % 3 === 0 ? C.auraBlaze : sp % 2 === 0 ? P.ivoryTip : P.eyeBright
                for (let seg = 0; seg <= 2; seg++) {
                    const distSeg = Math.max(0.5, d - seg * 1.15)
                    const sx = Math.round(cx + cA * distSeg)
                    const sy = Math.round(cy + sA * distSeg * 0.85)
                    blendGlobalPx(sx, sy, seg === 0 ? headCol : seg === 1 ? C.auraCore : C.auraCrimson, fade * (1 - seg * 0.26))
                }
            }
        }

        if (ek === "tentacle_snare" && eu >= 0.20 && eu < 0.82) {
            // 1. Crackling Struggle Lightning & Hit-Flash Sparks between gauntlets and ALL 5 coiling snare tentacles
            if (eu >= 0.22 && eu < 0.45) {
                const struggleFade = Math.sin(((eu - 0.22) / 0.23) * Math.PI) * 0.95
                drawClashLightning(fx - 9, fy - 7, fx - 5, fy + 1, 1.3, C.auraBlaze, C.auraBright, struggleFade, 2.0)
                drawClashLightning(fx + 9, fy - 7, fx + 5, fy + 1, 2.7, C.auraBlaze, C.auraBright, struggleFade, 2.0)
                drawClashLightning(fx - 10, fy - 5, fx - 12, fy - 2, 4.1, C.auraCore, C.auraCrimson, struggleFade * 0.85, 1.8)
                drawClashLightning(fx + 10, fy - 5, fx + 12, fy - 2, 5.5, C.auraCore, C.auraCrimson, struggleFade * 0.85, 1.8)
                if (Math.sin(t * 28) > -0.1) {
                    drawHitStar(fx - 5, fy + 1, 3, C.auraBlaze, C.auraCore, struggleFade * 0.85)
                    drawHitStar(fx + 5, fy + 1, 3, C.auraBlaze, C.auraCore, struggleFade * 0.85)
                }
            }

            // 2. Twin X-Cross Crimson Blade Slashes severing all 5 snare tentacles simultaneously at eu=0.42..0.58!
            if (eu >= 0.42 && eu < 0.58) {
                const su = (eu - 0.42) / 0.16
                drawSlashArc(fx, fy - 1, 17, -Math.PI * 0.85, Math.PI * 0.15, su, 0.98)
                drawSlashArc(fx, fy - 1, 17, -Math.PI * 0.15, Math.PI * 0.85, su, 0.98)
                drawClashBurst(fx - 6, fy + 1, su, 12, 1.1, 0.96)
                drawClashBurst(fx + 6, fy + 1, su, 12, 2.4, 0.96)
                drawClashBurst(fx - 12, fy - 1, su, 10, 3.8, 0.88)
                drawClashBurst(fx + 12, fy - 1, su, 10, 5.1, 0.88)
            }

            // 3. Expanding dark-void pressure rings & lightning pinning the Kraken
            const maxSpan = Math.max(46, Math.round(artW * 0.36))
            const pulseConfigs: ReadonlyArray<{ start: number; span: number; reachMul: number; peakAlpha: number }> = [
                { start: 0.42, span: 0.18, reachMul: 0.82, peakAlpha: 0.95 },
                { start: 0.50, span: 0.24, reachMul: 1.08, peakAlpha: 0.84 },
            ]

            for (let w = 0; w < pulseConfigs.length; w++) {
                const cfg = pulseConfigs[w]
                if (eu < cfg.start || eu > cfg.start + cfg.span) continue
                const wu = (eu - cfg.start) / cfg.span
                const rx = 8 + easeOutCubic(wu) * maxSpan * cfg.reachMul
                const ry = rx * 0.54
                const ringFade = (wu < 0.12 ? wu / 0.12 : Math.pow(1 - (wu - 0.12) / 0.88, 1.25)) * cfg.peakAlpha
                if (ringFade <= 0.04) continue

                const steps = Math.max(48, Math.round(rx * 4.2))
                for (let i = 0; i < steps; i++) {
                    const ang = (i / steps) * Math.PI * 2
                    const cosA = Math.cos(ang)
                    const sinA = Math.sin(ang)
                    const px = Math.round(fx + cosA * rx)
                    const py = Math.round(fy - 1 + sinA * ry)
                    const wakeX = Math.round(fx + cosA * Math.max(2, rx - 1.6))
                    const wakeY = Math.round(fy - 1 + sinA * Math.max(1.2, ry - 0.9))
                    const dirBias = sinA > 0 ? 1.0 : 0.65

                    blendGlobalPx(wakeX, wakeY, C.auraVoid, ringFade * 0.62 * dirBias)
                    blendGlobalPx(
                        px,
                        py,
                        wu < 0.28 && w === 0 ? C.auraBlaze : sinA > 0.25 ? C.auraBright : C.auraCrimson,
                        ringFade * dirBias
                    )
                }

                const dyWater = waterY - (fy - 1)
                if (dyWater > 2 && dyWater < ry - 1) {
                    const hitSpanX = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dyWater * dyWater) / (ry * ry))))
                    for (const hSign of [-1, 1] as const) {
                        const hx = fx + hSign * hitSpanX
                        blendGlobalPx(hx, waterY, P.foamLight, ringFade * 0.88)
                        blendGlobalPx(hx, waterY - 1, P.bubbleShine, ringFade * 0.72)
                        blendGlobalPx(hx - hSign, waterY, P.foamMid, ringFade * 0.62)
                    }
                }
            }

            // 4. Downward void-pressure slash veils + plasma lightning + impact bursts hammering Kraken!
            const aimDx = kx - fx
            const aimDy = Math.max(12, waterY - fy)
            const aimLen = Math.hypot(aimDx, aimDy) || 1
            const dirX = aimDx / aimLen
            const dirY = aimDy / aimLen
            const perpX = -dirY
            const perpY = dirX

            const dominionEnv = eu < 0.48 ? Math.max(0, (eu - 0.42) / 0.06) : eu > 0.66 ? (0.82 - eu) / 0.16 : 1
            if (dominionEnv > 0.05) {
                const streakScroll = t * 52
                for (let k = 0; k < 12; k++) {
                    const latOff = ((k - 5.5) / 5.5) * 17
                    const prog = (streakScroll * 0.025 + k * 0.17) % 1
                    const travelDist = 9 + prog * (aimLen - 4)
                    const sx = Math.round(fx + dirX * travelDist + perpX * latOff)
                    const sy = Math.round(fy + dirY * travelDist + perpY * latOff)
                    const sAlpha = Math.sin(prog * Math.PI) * dominionEnv * 0.78
                    blendGlobalPx(sx, sy, k % 2 === 0 ? C.auraBright : C.auraCrimson, sAlpha)
                    blendGlobalPx(Math.round(sx - dirX * 1.4), Math.round(sy - dirY * 1.4), C.auraVoid, sAlpha * 0.85)
                }
                if (Math.sin(t * 22) > 0.05) {
                    drawClashLightning(fx - 7, fy - 4, headX - 8 * scale, waterY - 12 * scale, 4.1, C.auraBlaze, C.auraCrimson, dominionEnv * 0.82, 2.5)
                    drawClashLightning(fx + 7, fy - 4, headX + 8 * scale, waterY - 12 * scale, 8.9, C.auraBlaze, C.auraCrimson, dominionEnv * 0.82, 2.5)
                }
            }

            for (let arc = 0; arc < 2; arc++) {
                const arcStart = 0.45 + arc * 0.12
                const arcSpan = 0.22
                if (eu < arcStart || eu > arcStart + arcSpan) continue
                const au = (eu - arcStart) / arcSpan
                const travel = 12 + easeOutCubic(au) * aimLen * 1.05
                const arcSpread = 10 + au * 19
                const arcAlpha = (1 - Math.pow(au, 1.35)) * 0.96
                const arcSteps = Math.max(18, Math.round(arcSpread * 2.4))

                for (let i = -arcSteps; i <= arcSteps; i++) {
                    const uArc = i / arcSteps
                    const bow = (1 - uArc * uArc) * (3.5 + au * 4.2)
                    const distAlong = travel + bow
                    const lat = uArc * arcSpread
                    const px = Math.round(fx + dirX * distAlong + perpX * lat)
                    const py = Math.round(fy + dirY * distAlong + perpY * lat)
                    const edgeFade = 1 - Math.abs(uArc) * 0.56
                    const leadCol = Math.abs(uArc) < 0.25 ? C.auraBlaze : Math.abs(uArc) < 0.60 ? C.auraCore : C.auraCrimson
                    blendGlobalPx(px, py, leadCol, arcAlpha * edgeFade)
                    blendGlobalPx(Math.round(px - dirX), Math.round(py - dirY), C.auraVoid, arcAlpha * edgeFade * 0.82)
                }
                if (au >= 0.58) {
                    const impU = (au - 0.58) / 0.42
                    drawClashBurst(headX + (arc === 0 ? -5 : 5) * scale, waterY - 9 * scale, impU, 15 * scale, arc * 4.3, 0.94)
                }
            }
        } else if (ek === "abyssal_duel") {
            const dashFarX = Math.max(
                24,
                Math.min(artW - 24, life.encounterOriginX + life.encounterDashDir * Math.min(50, artW * 0.29))
            )
            // Clash 1: Razor Parry Slash + Hit-Star Spark Shower on Whip 1 (eu=0.28..0.40)
            if (eu >= 0.28 && eu < 0.40) {
                const su = (eu - 0.28) / 0.12
                const cx1 = Math.round(life.encounterOriginX) - grabSide * 2
                const cy1 = Math.round(life.encounterOriginY)
                drawSlashArc(cx1, cy1, 14, -Math.PI * 0.85, Math.PI * 0.25, su, 0.98)
                drawClashBurst(cx1, cy1, su, 15, 1.8, 0.98)
                if (su < 0.65) {
                    drawClashLightning(fx, fy - 4, cx1, cy1, 3.3, C.auraBlaze, C.auraBright, (1 - su / 0.65) * 0.90, 2.2)
                }
            }

            // Clash 2: Kraken's Counter-Sweep Whip 2 slams into Sovereign's Blink-Dodge Decoy & erupts in dimensional fracture sparks (eu=0.39..0.52)
            if (eu >= 0.39 && eu < 0.52) {
                const su = (eu - 0.39) / 0.13
                const cx2 = Math.round(dashFarX)
                const cy2 = Math.round(Math.max(16, life.encounterOriginY - 3))
                drawSlashArc(cx2, cy2, 15, Math.PI * 0.85, -Math.PI * 0.25, su, 0.98)
                drawClashBurst(cx2, cy2, su, 16, 4.2, 0.98)
                // Cyan-crimson dimensional fracture sparks bursting off the shattered blink afterimage
                for (let sp = 0; sp < 8; sp++) {
                    const a = (sp / 8) * Math.PI * 2 + 0.4
                    const d = 3 + su * 15
                    blendGlobalPx(Math.round(cx2 + Math.cos(a) * d), Math.round(cy2 + Math.sin(a) * d), sp % 2 === 0 ? RIFT_PALETTE.rimHot : C.auraBlaze, (1 - su) * 0.92)
                }
            }

            // Counter-barrage: 5 staggered Void-Spearheads with Dark Wakes, Hit-Stars & Kraken Mantle Shock-Spray!
            const lanceStarts = [0.50, 0.56, 0.62, 0.68, 0.74]
            const lanceOffsets = [-13 * scale, 13 * scale, -6 * scale, 7 * scale, 0]
            for (let idx = 0; idx < lanceStarts.length; idx++) {
                const start = lanceStarts[idx]
                const span = 0.095
                if (eu < start || eu > start + span) continue
                const lu = (eu - start) / span
                const sx = fx + (idx % 2 === 0 ? -10 : 10)
                const sy = fy - 5
                const tx = headX + Math.round(lanceOffsets[idx])
                const ty = waterY - Math.round((idx === 4 ? 19 : 13) * scale)
                const dx = tx - sx
                const dy = ty - sy
                const len = Math.hypot(dx, dy) || 1
                const ndx = dx / len
                const ndy = dy / len
                const pX = -ndy
                const pY = ndx

                if (lu < 0.58) {
                    const flyU = easeOutCubic(lu / 0.58)
                    const headPos = flyU * len
                    const lanceLen = 15
                    // Broad flared lance arrowhead
                    const tipPx = sx + ndx * headPos
                    const tipPy = sy + ndy * headPos
                    blendGlobalPx(Math.round(tipPx), Math.round(tipPy), C.auraBlaze, 1.0)
                    blendGlobalPx(Math.round(tipPx - ndx * 1.4 + pX * 1.1), Math.round(tipPy - ndy * 1.4 + pY * 1.1), C.auraCore, 0.92)
                    blendGlobalPx(Math.round(tipPx - ndx * 1.4 - pX * 1.1), Math.round(tipPy - ndy * 1.4 - pY * 1.1), C.auraCore, 0.92)
                    for (let p = 0; p < lanceLen; p++) {
                        const back = headPos - p
                        if (back < 0) continue
                        const px = Math.round(sx + ndx * back)
                        const py = Math.round(sy + ndy * back)
                        const col = p === 0 ? C.auraBlaze : p <= 3 ? C.auraCore : p <= 8 ? C.auraBright : C.auraVoid
                        blendGlobalPx(px, py, col, 0.98 - p * 0.045)
                        if (p <= 6) {
                            blendGlobalPx(Math.round(px + pX), Math.round(py + pY), C.auraCrimson, 0.72)
                            blendGlobalPx(Math.round(px - pX), Math.round(py - pY), C.auraVoid, 0.62)
                        }
                    }
                } else {
                    const impU = (lu - 0.58) / 0.42
                    const isGrandFin = idx === 4
                    drawClashBurst(tx, ty, impU, (isGrandFin ? 18 : 13) * scale, idx * 1.9, 0.98)
                    if (impU < 0.35) {
                        drawHitStar(tx, ty, (isGrandFin ? 9 : 6) * scale, C.auraBlaze, C.auraCore, 1 - impU / 0.35)
                    }
                    if (impU < 0.65) {
                        drawClashLightning(tx, ty, headX, waterY - 10 * scale, idx + 2.5, C.auraBlaze, C.auraCrimson, (1 - impU / 0.65) * 0.90, 2.2)
                    }
                    // Rising Kraken carapace shock-spray at waterline
                    const colH = Math.round(Math.sin(impU * Math.PI) * (isGrandFin ? 7 : 4) * scale)
                    for (let cy = 0; cy <= colH; cy++) {
                        blendGlobalPx(tx, waterY - cy, cy >= colH - 1 ? P.bubbleShine : P.foamLight, (1 - impU) * 0.88)
                    }
                    blendGlobalPx(tx - 4, waterY, P.foamLight, (1 - impU) * 0.85)
                    blendGlobalPx(tx + 4, waterY, P.foamLight, (1 - impU) * 0.85)
                }
            }
        } else if (ek === "kraken_ambush") {
            // Beat 1 (0.26..0.40): Kraken's 4 tentacles slam onto Decoy 1 — crushing Void-Crimson Shatter Burst!
            if (eu >= 0.26 && eu < 0.40) {
                const iu = (eu - 0.26) / 0.14
                const hitX = Math.round(life.encounterOriginX)
                const hitY = Math.round(Math.min(hzTop - 12, life.encounterOriginY + 12))
                drawClashBurst(hitX, hitY, iu, 18, 2.1, 0.98)
                if (iu < 0.45) {
                    drawHitStar(hitX, hitY, 9, RIFT_PALETTE.whiteHot, RIFT_PALETTE.rimHot, 1 - iu / 0.45)
                }
                if (iu < 0.72) {
                    drawClashLightning(hitX - 9, hitY - 4, hitX + 10, hitY + 5, 5.5, RIFT_PALETTE.whiteHot, C.auraBright, (1 - iu / 0.72) * 0.92, 2.6)
                }
            }

            // Beat 2 (0.46..0.58): Kraken whips through Decoy 2 on Sovereign's Teleport Flank!
            if (eu >= 0.46 && eu < 0.58) {
                const su2 = (eu - 0.46) / 0.12
                const flankX = Math.round(
                    Math.max(24, Math.min(artW - 24, life.encounterOriginX + life.encounterDashDir * Math.min(44, artW * 0.25)))
                )
                const flankY = Math.round(Math.max(16, life.encounterOriginY - 5))
                drawSlashArc(flankX, flankY, 13, -Math.PI * 0.75, Math.PI * 0.35, su2, 0.96)
                drawClashBurst(flankX, flankY, su2, 16, 4.9, 0.98)
            }

            // Beat 3 (0.56..0.78): Overhead Teleport Counter-Dive Twin Crescent Judgment Slash carving Kraken's crown!
            if (eu >= 0.56 && eu < 0.78) {
                const su = (eu - 0.56) / 0.22
                const slashCx = kx
                const slashCy = Math.max(18, waterY - Math.round(22 * scale))
                drawSlashArc(slashCx, slashCy, Math.round(22 * scale), -Math.PI * 0.90, Math.PI * 0.22, su, 1.0)
                drawSlashArc(slashCx, slashCy + 2, Math.round(17 * scale), Math.PI * 0.16, -Math.PI * 0.85, su, 0.92)
                if (su >= 0.16) {
                    const burstU = (su - 0.16) / 0.84
                    drawClashBurst(slashCx, slashCy, burstU, 22 * scale, 3.7, 1.0)
                    if (burstU < 0.35) {
                        drawHitStar(slashCx, slashCy, 11 * scale, C.auraBlaze, C.auraCrimson, 1 - burstU / 0.35)
                    }
                    if (burstU < 0.70) {
                        drawClashLightning(fx, fy - 4, slashCx, slashCy, 6.4, C.auraBlaze, C.auraBright, (1 - burstU / 0.70) * 0.95, 2.8)
                    }
                    // Directional crimson cleave scar & upward spray column on Kraken
                    if (burstU < 0.68) {
                        const scarFade = (1 - burstU / 0.68) * 0.95
                        for (let k = -9; k <= 9; k++) {
                            blendGlobalPx(slashCx + Math.round(k * scale), slashCy + Math.round(k * 0.45 * scale), Math.abs(k) < 4 ? C.auraBlaze : C.auraCrimson, scarFade)
                        }
                    }
                }
            }
        } else if (ek === "tense_standoff") {
            // Intense Telekinetic Pressure Clash & Crackling Collision Sphere
            if (eu >= 0.18 && eu < 0.80) {
                const resEnv = Math.sin(((eu - 0.18) / 0.62) * Math.PI)
                const midX = Math.round((fx + kx) * 0.5)
                const midY = Math.round((fy + (waterY - 18 * scale)) * 0.52)

                // 1. Opposing high-velocity 2px energy streaks colliding at midX, midY
                for (let w = 0; w < 20; w++) {
                    const side = w % 2 === 0 ? -1 : 1
                    const wp = (t * 0.95 + w * 0.13) % 1
                    const prevWp = Math.max(0, wp - 0.06)
                    // Upward sea-fire jets from Kraken tentacles
                    const sx = kx + side * (8 + (w % 4) * 4) * scale
                    const sy = waterY - 8 * scale
                    const spiral = Math.sin(wp * Math.PI * 2 + t * 5 + w) * 3.5 * (1 - wp)
                    const wx = Math.round(sx + (midX - sx) * wp + spiral)
                    const wy = Math.round(sy + (midY - sy) * wp)
                    const wx2 = Math.round(sx + (midX - sx) * prevWp + spiral)
                    const wy2 = Math.round(sy + (midY - sy) * prevWp)
                    const streamA = Math.sin(wp * Math.PI) * resEnv * 0.92
                    blendGlobalPx(wx, wy, w % 3 === 0 ? P.eyeBright : w % 2 === 0 ? P.foamLight : P.eyeGlow, streamA)
                    blendGlobalPx(wx2, wy2, P.eyeGlow, streamA * 0.58)

                    // Downward abyssal gravity beams from Sovereign gauntlets
                    const gx = fx + side * 10
                    const gy = fy - 7
                    const gwx = Math.round(gx + (midX - gx) * wp - spiral * 0.8)
                    const gwy = Math.round(gy + (midY - gy) * wp)
                    const gwx2 = Math.round(gx + (midX - gx) * prevWp - spiral * 0.8)
                    const gwy2 = Math.round(gy + (midY - gy) * prevWp)
                    blendGlobalPx(gwx, gwy, w % 3 === 0 ? C.auraBlaze : w % 2 === 0 ? C.auraCore : C.auraVoid, streamA)
                    blendGlobalPx(gwx2, gwy2, C.auraCrimson, streamA * 0.62)
                }

                // 2. Crackling collision boundary dome, Hit-Star Pulse & radial plasma lightning
                if (eu >= 0.28 && eu < 0.74) {
                    const domePulse = Math.sin(((eu - 0.28) / 0.46) * Math.PI)
                    const rx = (5.8 + Math.sin(t * 28) * 1.5) * scale * domePulse
                    const ry = rx * 0.78
                    const dSteps = Math.max(22, Math.round(rx * 4.2))
                    for (let i = 0; i < dSteps; i++) {
                        const a = (i / dSteps) * Math.PI * 2
                        const jag = Math.sin(a * 8 + t * 24) * 1.2
                        blendGlobalPx(
                            Math.round(midX + Math.cos(a) * (rx + jag)),
                            Math.round(midY + Math.sin(a) * (ry + jag)),
                            i % 2 === 0 ? C.auraBlaze : P.eyeBright,
                            domePulse * 0.94
                        )
                    }
                    drawHitStar(midX, midY, Math.round((4 + Math.sin(t * 32) * 1.5) * scale), C.auraBlaze, P.eyeBright, domePulse * 0.85)
                    if (Math.sin(t * 19) > -0.25) {
                        drawClashLightning(fx - 10, fy - 7, midX, midY, 1.7, C.auraBlaze, C.auraBright, domePulse * 0.90, 2.1)
                        drawClashLightning(fx + 10, fy - 7, midX, midY, 4.9, C.auraBlaze, C.auraBright, domePulse * 0.90, 2.1)
                        drawClashLightning(headX, waterY - 16 * scale, midX, midY, 7.3, P.eyeBright, P.eyeGlow, domePulse * 0.88, 2.3)
                    }
                }

                // 3. Shattering climax shockwave explosion at eu=0.62..0.78
                if (eu >= 0.62 && eu < 0.78) {
                    const pu = (eu - 0.62) / 0.16
                    drawClashBurst(midX, midY, pu, 30 * scale, 5.2, 0.98)
                }
            }
        } else if (ek === "abyssal_cataclysm") {
            // EPIC BEAM-VS-ROAR STRUGGLE & OVERPOWER DETONATION!
            const srcX = fx
            const srcY = fy - 4
            const mawX = headX
            const mawY = waterY - Math.round(28 * scale * Math.max(0.35, pose.headVis))

            // Phase 1: Charge spirals (0.14..0.24)
            if (eu >= 0.14 && eu < 0.25) {
                const cu = (eu - 0.14) / 0.11
                for (let k = 0; k < 12; k++) {
                    const a = (k / 12) * Math.PI * 2 + cu * 5.5
                    const r = (1 - cu) * 15
                    blendGlobalPx(Math.round(srcX + Math.cos(a) * r), Math.round(srcY + Math.sin(a) * r), k % 2 === 0 ? C.auraBlaze : C.auraBright, cu)
                    blendGlobalPx(Math.round(mawX + Math.cos(-a) * r * scale), Math.round(mawY + Math.sin(-a) * r * scale), k % 2 === 0 ? P.bubbleShine : P.eyeBright, cu)
                }
            }

            // Phase 2: Sustained Beam Struggle & Overpower Surge (0.24..0.74)
            if (eu >= 0.24 && eu < 0.74) {
                const struggleEnd = 0.60
                const clashFrac =
                    eu < struggleEnd
                        ? 0.50 + Math.sin(t * 7.8) * 0.08 + Math.cos(t * 14.2) * 0.04
                        : 0.50 + smoothstep01((eu - struggleEnd) / 0.12) * 0.48
                const clashX = Math.round(srcX + (mawX - srcX) * clashFrac)
                const clashY = Math.round(srcY + (mawY - srcY) * clashFrac)

                const drawPixelBeam = (
                    bx0: number,
                    by0: number,
                    bx1: number,
                    by1: number,
                    halfW: number,
                    coreCol: number,
                    midCol: number,
                    outerCol: number,
                    beamAlpha: number
                ) => {
                    const ddx = bx1 - bx0
                    const ddy = by1 - by0
                    const bLen = Math.hypot(ddx, ddy) || 1
                    const nx = -ddy / bLen
                    const ny = ddx / bLen
                    const steps = Math.max(6, Math.ceil(bLen))
                    for (let s = 0; s <= steps; s++) {
                        const f = s / steps
                        const cxp = bx0 + ddx * f
                        const cyp = by0 + ddy * f
                        const pulseW = halfW + Math.sin(f * 14 - t * 32) * 0.65
                        const span = Math.max(1, Math.ceil(pulseW))
                        for (let o = -span; o <= span; o++) {
                            const ad = Math.abs(o)
                            const col = ad <= 0.6 ? coreCol : ad <= pulseW * 0.6 ? midCol : outerCol
                            blendGlobalPx(Math.round(cxp + nx * o), Math.round(cyp + ny * o), col, beamAlpha * (ad > pulseW ? 0.45 : 0.96))
                        }
                    }
                }

                const beamAlpha = eu < 0.28 ? (eu - 0.24) / 0.04 : eu > 0.68 ? 1 - (eu - 0.68) / 0.06 : 1
                // Upper Sovereign Void Annihilation Beam
                drawPixelBeam(srcX, srcY, clashX, clashY, eu >= struggleEnd ? 3.4 : 2.6, C.auraBlaze, C.auraBright, C.auraVoid, beamAlpha)
                // Lower Kraken Abyssal Roar Beam (vanishes once overpowered into sea)
                if (clashFrac < 0.94) {
                    drawPixelBeam(mawX, mawY, clashX, clashY, 2.7, P.bubbleShine, P.eyeBright, P.eyeGlow, beamAlpha * Math.max(0, 1 - (clashFrac - 0.55) * 2.2))
                }

                // Helical plasma lightning braiding along the active Void Beam
                drawClashLightning(srcX - 4, srcY, clashX, clashY, 2.2 + Math.floor(t * 16), C.auraBlaze, C.auraCrimson, beamAlpha * 0.88, 3.4)
                drawClashLightning(srcX + 4, srcY, clashX, clashY, 6.7 + Math.floor(t * 16), C.auraCore, C.auraVoid, beamAlpha * 0.84, 3.4)

                // Blazing oscillating Beam Collision Star-Core + flying shock rings!
                const coreR = Math.round((4.8 + Math.sin(t * 36) * 1.5) * scale)
                for (let oy = -coreR; oy <= coreR; oy++) {
                    for (let ox = -coreR; ox <= coreR; ox++) {
                        const d2 = ox * ox + oy * oy
                        if (d2 > coreR * coreR) continue
                        const nd = Math.sqrt(d2) / Math.max(1, coreR)
                        blendGlobalPx(
                            clashX + ox,
                            clashY + oy,
                            nd < 0.35 ? C.auraBlaze : nd < 0.68 ? P.eyeBright : C.auraBright,
                            beamAlpha * (1 - nd * 0.28)
                        )
                    }
                }
                drawHitStar(clashX, clashY, Math.round(coreR * 1.45), C.auraBlaze, P.eyeBright, beamAlpha * 0.92, 0.68)
                const ringP = (t * 2.8) % 1
                drawClashBurst(clashX, clashY, ringP, 18 * scale, t * 3, beamAlpha * 0.90)
            }

            // Phase 3: Overpower Cataclysm Explosion across Sea & Sky (0.64..0.88)
            if (eu >= 0.64 && eu < 0.88) {
                const expU = (eu - 0.64) / 0.24
                drawClashBurst(headX, waterY - Math.round(10 * scale), expU, 36 * scale, 9.1, 1.0)
                if (expU > 0.14 && expU < 0.85) {
                    drawClashBurst(headX, waterY - Math.round(4 * scale), (expU - 0.14) / 0.71, 26 * scale, 3.3, 0.90)
                }
                const waveSpan = Math.round(easeOutCubic(expU) * 46 * scale)
                const waveAlpha = (1 - expU) * 0.96
                const crestH = Math.max(2, Math.round(Math.sin(Math.min(1, expU * 1.4) * Math.PI) * 5.5 * scale))
                for (const sgn of [-1, 1] as const) {
                    for (let k = 0; k < 6; k++) {
                        const wx = headX + sgn * Math.max(2, waveSpan - k * 2)
                        blendGlobalPx(wx, waterY, k === 0 ? P.bubbleShine : P.foamLight, waveAlpha)
                        blendGlobalPx(wx, waterY - 1, k <= 1 ? P.eyeBright : P.foamMid, waveAlpha * 0.82)
                        if (k < 3) {
                            const colH = Math.max(1, crestH - k)
                            for (let cy = 2; cy <= colH; cy++) {
                                blendGlobalPx(wx, waterY - cy, cy === colH ? P.bubbleShine : C.auraCrimson, waveAlpha * 0.72)
                            }
                        }
                    }
                }
                if (expU < 0.58) {
                    drawClashLightning(headX - 18 * scale, 10, headX, waterY, 11.4, C.auraBlaze, C.auraBright, (1 - expU / 0.58) * 0.92, 3.6)
                    drawClashLightning(headX + 18 * scale, 12, headX, waterY, 15.8, C.auraBlaze, C.auraBright, (1 - expU / 0.58) * 0.92, 3.6)
                }
            }
        } else if (ek === "gate_barrage") {
            // GATE OF SWORDS: Intricate Magic Circles, Varied Legendary Blades, Sonic Launch Cones, Deflect Sparks & Grand Finisher!
            const P_GATE = PORTAL_PALETTE
            const portals = getSwordGatePortals(fx, fy, headX, waterY, scale, artW, hzTop)

            const drawMagicSword = (
                tipX: number,
                tipY: number,
                dirX: number,
                dirY: number,
                swordLen: number,
                style: 0 | 1 | 2 | 3 | 4,
                isGrand: boolean,
                portalX: number,
                portalY: number,
                usePortalClip: boolean,
                alpha: number,
                isMotionGhost = false,
                showPortalSeam = false,
                animSeed = 0
            ) => {
                if (alpha <= 0.025) return
                const perpX = -dirY
                const perpY = dirX

                // 5 High-Res Unique Weapon Archetypes + 44px Imperial Relic Greatsword:
                // 0 = Solstice Runic Broadsword, 1 = Bloodflame Flamberge, 2 = Celestial Winged Estoc,
                // 3 = Crescent Moonlight Odachi/Katana (curved single-edged + circular Tsuba + diamond-braided Tsuka),
                // 4 = Obsidian Void Executioner Cleaver (hooked saw-toothed dark-iron broadblade + anvil guard + ring pommel)
                const canonLen = isGrand ? 44 : style === 1 || style === 3 ? 31 : style === 2 || style === 4 ? 30 : 29
                const longScale = Math.max(0.38, swordLen / canonLen)
                const latScale = Math.max(0.78, longScale)
                const maxLatExtent = (isGrand ? 11.8 : style === 1 || style === 4 ? 8.2 : style === 3 ? 7.6 : 7.0) * latScale

                const tailX = tipX - dirX * swordLen
                const tailY = tipY - dirY * swordLen
                const cx0 = tipX + perpX * maxLatExtent
                const cy0 = tipY + perpY * maxLatExtent
                const cx1 = tipX - perpX * maxLatExtent
                const cy1 = tipY - perpY * maxLatExtent
                const cx2 = tailX + perpX * maxLatExtent
                const cy2 = tailY + perpY * maxLatExtent
                const cx3 = tailX - perpX * maxLatExtent
                const cy3 = tailY - perpY * maxLatExtent
                const minPx = Math.floor(Math.min(cx0, cx1, cx2, cx3)) - 1
                const maxPx = Math.ceil(Math.max(cx0, cx1, cx2, cx3)) + 1
                const minPy = Math.floor(Math.min(cy0, cy1, cy2, cy3)) - 1
                const maxPy = Math.ceil(Math.max(cy0, cy1, cy2, cy3)) + 1

                const guardU = isGrand ? 30.8 : style === 1 ? 21.4 : style === 3 ? 21.6 : style === 4 ? 20.8 : style === 2 ? 20.4 : 19.6
                const guardThick = isGrand ? 3.3 : style === 3 ? 2.1 : style === 4 ? 2.75 : 2.35
                const gripEndU = canonLen - (isGrand ? 4.4 : style === 3 ? 2.5 : style === 4 ? 3.8 : 3.3)
                const sheenU = ((t * 28 + animSeed * 7) % (guardU + 14)) - 5

                for (let py = minPy; py <= maxPy; py++) {
                    for (let px = minPx; px <= maxPx; px++) {
                        if (usePortalClip) {
                            const proj = (px - portalX) * dirX + (py - portalY) * dirY
                            if (proj < -0.45) continue
                        }
                        const rx = px - tipX
                        const ry = py - tipY
                        const uRaw = -(rx * dirX + ry * dirY)
                        if (uRaw < -0.8 || uRaw > swordLen + 0.8) continue
                        const vRaw = rx * perpX + ry * perpY
                        const u = uRaw / longScale
                        const vBase = vRaw / latScale

                        // Subtle curved sori spine offset for Moonlight Odachi (style === 3)
                        const curveShift =
                            style === 3 && !isGrand
                                ? u <= guardU
                                    ? Math.pow(Math.max(0, 1 - u / guardU), 1.65) * 1.95
                                    : -((u - guardU) / (canonLen - guardU)) * 0.45
                                : 0
                        const v = vBase - curveShift
                        const absV = Math.abs(v)

                        let col: number | null = null
                        let aMul = 1

                        if (u <= guardU) {
                            // 1. Asymmetric & Distinct Relic Blade Silhouettes
                            let halfW = 0
                            let leftW = 0
                            let rightW = 0
                            if (isGrand) {
                                if (u < 0) halfW = 0
                                else if (u < 6.6) halfW = 0.36 + (u / 6.6) * 4.04
                                else if (u < 25.0) halfW = 4.4 - Math.sin(((u - 6.6) / 18.4) * Math.PI) * 0.38
                                else if (u < 28.0) halfW = 5.8 - Math.abs(u - 26.5) * 0.68
                                else halfW = 3.75
                                leftW = halfW
                                rightW = halfW
                            } else if (style === 3) {
                                // Crescent Moonlight Odachi: asymmetrical single-edged curved katana (flat spine -v, sweeping curved cutting edge +v)
                                if (u < 0) {
                                    leftW = 0
                                    rightW = 0
                                } else if (u < 3.6) {
                                    // Razor Kissaki point beveling onto flat mune back
                                    leftW = 0.25 + (u / 3.6) * 0.82
                                    rightW = 0.25 + (u / 3.6) * 1.95
                                } else {
                                    leftW = 1.08
                                    rightW = u > guardU - 2.2 ? 2.18 : 2.15 - ((u - 3.6) / (guardU - 3.6)) * 0.25
                                }
                            } else if (style === 4) {
                                // Obsidian Void Executioner Cleaver: heavy dark broadblade with brutal forward executioner hook & saw-toothed back
                                if (u < 0) {
                                    leftW = 0
                                    rightW = 0
                                } else if (u < 3.2) {
                                    leftW = 0.35 + (u / 3.2) * 1.85
                                    rightW = 0.35 + (u / 3.2) * 2.95
                                } else if (u < 6.8) {
                                    // Brutal forward-swept Executioner Hook Nose (+v)
                                    const hookT = 1 - Math.abs(u - 4.8) / 2.0
                                    leftW = 2.2
                                    rightW = 3.2 + hookT * 1.55
                                } else if (u < 18.0) {
                                    // Saw-toothed spine notches on -v edge, heavy cleaver bevel on +v edge
                                    const toothMod = ((u - 7.0) % 2.9) < 1.35 ? 0.55 : -0.32
                                    leftW = 1.95 + toothMod
                                    rightW = 2.95
                                } else {
                                    leftW = 1.85
                                    rightW = 2.35
                                }
                            } else if (style === 1) {
                                if (u < 0) halfW = 0
                                else if (u < 4.6) halfW = 0.34 + (u / 4.6) * 2.28
                                else if (u < 17.6) {
                                    const wave = Math.sin((u - 4.6) * 1.48)
                                    halfW = 2.52 + wave * 0.68
                                } else if (u < 19.6) halfW = 3.85 - Math.abs(u - 18.6) * 0.58
                                else halfW = 2.35
                                leftW = halfW
                                rightW = halfW
                            } else if (style === 2) {
                                if (u < 0) halfW = 0
                                else if (u < 5.6) halfW = 0.28 + (u / 5.6) * 1.72
                                else if (u >= 11.6 && u <= 16.4) {
                                    const wingF = 1 - Math.abs(u - 14.0) / 2.4
                                    const featherNotch = Math.abs(((u - 11.6) % 1.4) - 0.7) < 0.24 ? -0.34 : 0
                                    halfW = 2.02 + wingF * 1.78 + featherNotch
                                } else halfW = 1.98 - ((u - 5.6) / 14.8) * 0.28
                                leftW = halfW
                                rightW = halfW
                            } else {
                                if (u < 0) halfW = 0
                                else if (u < 4.6) halfW = 0.34 + (u / 4.6) * 2.34
                                else if (u < 17.0) halfW = 2.68 - ((u - 4.6) / 12.4) * 0.32
                                else halfW = 3.02
                                leftW = halfW
                                rightW = halfW
                            }

                            if (v >= -leftW && v <= rightW) {
                                const edgeDist = Math.min(v + leftW, rightW - v)
                                if (isMotionGhost) {
                                    col =
                                        edgeDist > 0.72
                                            ? style === 2
                                                ? P_GATE.runeCyanCore
                                                : style === 3
                                                  ? P_GATE.steelEdge
                                                  : style === 4 || style === 1 || isGrand
                                                    ? P_GATE.crimsonBright
                                                    : P_GATE.goldBright
                                            : style === 2
                                              ? P_GATE.runeCyan
                                              : style === 3
                                                ? P_GATE.runeCyan
                                                : P_GATE.ringCrimson
                                    aMul = edgeDist > 0.72 ? 0.86 : 0.56
                                } else {
                                    const isOuterPerimeter = edgeDist < 0.62 || (u >= 0 && u < 1.0)
                                    const isCollar = u >= (isGrand ? 28.0 : style === 1 ? 19.6 : style === 3 ? 19.8 : style === 4 ? 18.4 : style === 2 ? 18.0 : 17.2)
                                    const inSheen = Math.abs(u - sheenU) < (isGrand ? 1.6 : 1.15)

                                    if (isCollar) {
                                        if (style === 3) {
                                            // Katana Brass Habaki Blade Collar
                                            col = isOuterPerimeter ? P_GATE.bronzeDark : v > 0 ? P_GATE.goldWhite : P_GATE.goldMid
                                        } else if (style === 4) {
                                            // Heavy Forge-Steel Collar with Crimson Rune Vein
                                            col = absV < 0.72 ? P_GATE.crimsonBright : v > 0 ? P_GATE.steelDark : P_GATE.bladeVoid
                                        } else if (isOuterPerimeter) {
                                            col = v > 0 ? P_GATE.goldMid : P_GATE.bronzeDark
                                        } else if (absV <= (isGrand ? 1.15 : 0.78) && Math.abs(u - (guardU - (isGrand ? 1.4 : 1.1))) < 0.9) {
                                            col = style === 2 && !isGrand ? P_GATE.runeCyanCore : P_GATE.crimsonBright
                                        } else {
                                            col = v > 0 ? P_GATE.goldWhite : P_GATE.goldBright
                                        }
                                    } else if (isGrand) {
                                        if (isOuterPerimeter) {
                                            col = u < 3.4 ? P_GATE.goldWhite : v > 0 ? P_GATE.steelEdge : P_GATE.bladeVoid
                                        } else if (u >= 25.0 && u < 28.0 && absV > 2.45) {
                                            col = absV > rightW - 1.1 ? P_GATE.goldBright : P_GATE.goldMid
                                        } else if (u > 6.6 && u < 25.0 && absV <= 1.6) {
                                            if (absV > 1.15) {
                                                col = P_GATE.goldMid
                                            } else {
                                                const runeCell = Math.floor((u - 6.6) / 2.6)
                                                const runeSub = ((u - 6.6) % 2.6) / 2.6
                                                const isGlyphStroke =
                                                    (runeSub > 0.25 && runeSub < 0.72 && absV < 0.75) ||
                                                    (Math.abs(runeSub - 0.5) < 0.18 && absV <= 1.05)
                                                if (isGlyphStroke) {
                                                    col = runeCell % 3 === 0 ? P_GATE.goldWhite : runeCell % 3 === 1 ? P_GATE.crimsonBright : P_GATE.runeCyanCore
                                                } else {
                                                    col = P_GATE.voidInner
                                                }
                                            }
                                        } else {
                                            const damascusCheck = ((Math.floor(u * 0.9) + Math.floor(absV * 1.4)) & 1) === 0
                                            if (inSheen && v > -0.6) {
                                                col = P_GATE.steelEdge
                                            } else if (v > 1.8) {
                                                col = P_GATE.steelEdge
                                            } else if (v > 0.35) {
                                                col = damascusCheck ? P_GATE.steelCore : P_GATE.steelEdge
                                            } else if (v < -1.8) {
                                                col = P_GATE.bladeOutline
                                            } else {
                                                col = damascusCheck ? P_GATE.steelDark : P_GATE.steelShadow
                                            }
                                        }
                                    } else if (style === 3) {
                                        // Crescent Moonlight Odachi: dark mune spine (-v), wavy hamon temper line, dazzling silver-white ha edge (+v)
                                        const hamonLine = 0.42 + Math.sin(u * 1.85) * 0.34
                                        if (v < -0.58) {
                                            col = P_GATE.bladeVoid
                                        } else if (v < 0.0) {
                                            col = P_GATE.steelShadow
                                        } else if (v > rightW - 0.65 || u < 1.6) {
                                            col = P_GATE.steelEdge
                                        } else if (v > hamonLine) {
                                            col = inSheen ? P_GATE.steelEdge : P_GATE.runeCyanCore
                                        } else {
                                            col = inSheen ? P_GATE.steelCore : P_GATE.steelDark
                                        }
                                    } else if (style === 4) {
                                        // Obsidian Void Executioner Cleaver: forged void-iron slab, glowing crimson-gold crack vein & honed edge
                                        if (isOuterPerimeter) {
                                            col = v > rightW - 0.85 || u < 2.2 ? P_GATE.crimsonBright : P_GATE.bladeVoid
                                        } else if (v > 1.55) {
                                            col = inSheen ? P_GATE.steelEdge : P_GATE.steelDark
                                        } else if (u > 5.0 && u < 17.5 && Math.abs(v + 0.15 - Math.sin(u * 1.3) * 0.45) < 0.55) {
                                            // Molten Crimson-Gold Lava Fracture Vein down the Obsidian fuller!
                                            col = ((Math.floor(u) & 1) === 0) ? P_GATE.goldBright : P_GATE.crimsonBright
                                        } else {
                                            col = ((Math.floor(u * 0.8) + Math.floor(v * 1.2)) & 1) === 0 ? P_GATE.bladeOutline : P_GATE.bladeVoid
                                        }
                                    } else if (style === 1) {
                                        if (isOuterPerimeter) {
                                            col = u < 2.6 ? P_GATE.goldWhite : v > 0 ? P_GATE.steelEdge : P_GATE.bladeVoid
                                        } else if (u >= 17.6 && u < 19.6 && absV > 1.85) {
                                            col = v > 0 ? P_GATE.goldBright : P_GATE.goldDark
                                        } else if (u > 4.6 && u < 17.6 && absV <= 0.92) {
                                            const spineWave = Math.sin(u * 1.45) * 0.42
                                            if (Math.abs(v - spineWave) < 0.42) col = P_GATE.crimsonBright
                                            else if (absV > 0.55) col = P_GATE.goldMid
                                            else col = P_GATE.bloodLacquer
                                        } else {
                                            col = inSheen && v > -0.4 ? P_GATE.steelEdge : v > 0.5 ? P_GATE.steelEdge : v < -0.5 ? P_GATE.steelDark : P_GATE.steelCore
                                        }
                                    } else if (style === 2) {
                                        if (isOuterPerimeter) {
                                            col = u < 2.8 ? P_GATE.runeCyanCore : v > 0 ? P_GATE.goldWhite : P_GATE.bladeOutline
                                        } else if (u >= 11.6 && u <= 16.4 && absV > 1.65) {
                                            col = absV > rightW - 0.95 ? P_GATE.goldWhite : v > 0 ? P_GATE.goldBright : P_GATE.runeCyan
                                        } else if (absV <= 0.66) {
                                            const astralNode = Math.abs(((u - 4.0) % 3.2) - 1.6) < 0.48
                                            col = astralNode ? P_GATE.goldWhite : P_GATE.runeCyanCore
                                        } else {
                                            col = inSheen ? P_GATE.steelEdge : v >= 0 ? P_GATE.goldBright : P_GATE.steelDark
                                        }
                                    } else {
                                        if (isOuterPerimeter) {
                                            col = u < 2.4 ? P_GATE.steelEdge : v > 0 ? P_GATE.steelEdge : P_GATE.bladeVoid
                                        } else if (u > 4.6 && u < 17.0 && absV <= 0.85) {
                                            const pip = Math.abs(((u - 5.0) % 2.7) - 1.35) < 0.44
                                            col = pip ? P_GATE.goldWhite : absV > 0.55 ? P_GATE.steelDark : P_GATE.bladeOutline
                                        } else {
                                            col = inSheen && v > -0.4 ? P_GATE.steelEdge : v > 0.45 ? P_GATE.steelEdge : v < -0.45 ? P_GATE.steelDark : P_GATE.steelCore
                                        }
                                    }
                                }
                            }
                        } else if (u <= guardU + guardThick) {
                            // 2. Style-Specific Handguards: Circular Pierced Tsuba (3), Heavy Notched Anvil Guard (4), Ornate Winged Guards (0,1,2,Grand)
                            if (style === 3 && !isGrand) {
                                // Compact Circular Slotted Bronze/Gold Tsuba Disc
                                const tsubaU = guardU + guardThick * 0.5
                                const tRadius = 3.85
                                const distT = Math.hypot((u - tsubaU) * 1.45, vBase)
                                if (distT <= tRadius) {
                                    if (isMotionGhost) {
                                        col = P_GATE.goldMid
                                        aMul = 0.55
                                    } else if (distT > tRadius - 0.65) {
                                        col = vBase > 0 ? P_GATE.goldWhite : P_GATE.bronzeDark
                                    } else if (Math.abs(vBase) > 1.7 && Math.abs(vBase) < 2.75 && Math.abs(u - tsubaU) < 0.55) {
                                        // Pierced sukashi cutouts showing crimson glow
                                        col = P_GATE.crimsonBright
                                    } else {
                                        col = P_GATE.goldMid
                                    }
                                }
                            } else if (style === 4 && !isGrand) {
                                // Heavy Brutal Spiked Iron Anvil Guard
                                const gHalfW = 5.4
                                const localDu = Math.abs(u - (guardU + guardThick * 0.5))
                                const maxT = absV < 2.2 ? guardThick * 0.68 : guardThick * 0.45
                                if (absV <= gHalfW && localDu <= maxT) {
                                    if (isMotionGhost) {
                                        col = P_GATE.crimsonBright
                                        aMul = 0.56
                                    } else if (absV < 1.15 && localDu < maxT * 0.68) {
                                        col = localDu < 0.45 ? P_GATE.goldWhite : P_GATE.crimsonBright
                                    } else if (localDu > maxT - 0.48 || absV > gHalfW - 0.65) {
                                        col = P_GATE.bladeVoid
                                    } else {
                                        col = v > 0 ? P_GATE.steelDark : P_GATE.bladeOutline
                                    }
                                }
                            } else {
                                const gHalfW = isGrand ? 10.2 : style === 1 ? 6.5 : style === 2 ? 5.3 : 5.9
                                const wingSweep =
                                    (isGrand ? 2.55 : style === 1 ? 2.25 : style === 0 ? 1.38 : -0.88) *
                                    Math.pow(Math.min(1, absV / gHalfW), 1.45)
                                const localDu = Math.abs(u - (guardU + guardThick * 0.52 - wingSweep))
                                const maxThick =
                                    absV < 1.9
                                        ? guardThick * 0.72
                                        : absV > gHalfW * 0.74
                                          ? guardThick * 0.58
                                          : guardThick * 0.44
                                if (absV <= gHalfW && localDu <= maxThick) {
                                    if (isMotionGhost) {
                                        col = style === 2 ? P_GATE.runeCyan : P_GATE.goldMid
                                        aMul = 0.58
                                    } else {
                                        const isGuardBorder = localDu > maxThick - 0.52 || absV > gHalfW - 0.62
                                        if (isGuardBorder && v < 0) {
                                            col = P_GATE.bronzeDark
                                        } else if (isGuardBorder && localDu > maxThick - 0.45) {
                                            col = P_GATE.bladeOutline
                                        } else if (absV <= (isGrand ? 1.65 : 1.15) && localDu < maxThick * 0.72) {
                                            col =
                                                localDu < 0.48 && absV < 0.58
                                                    ? P_GATE.goldWhite
                                                    : style === 2 && !isGrand
                                                      ? P_GATE.runeCyan
                                                      : localDu > maxThick * 0.45
                                                        ? P_GATE.bloodLacquer
                                                        : P_GATE.crimsonBright
                                        } else if (absV > gHalfW * 0.78) {
                                            col = v > 0 ? P_GATE.goldWhite : P_GATE.goldBright
                                        } else if (
                                            (isGrand && Math.abs(absV - gHalfW * 0.48) < 0.62) ||
                                            (style === 1 && Math.abs(absV - gHalfW * 0.55) < 0.52)
                                        ) {
                                            col = isGrand && v > 0 ? P_GATE.runeCyanCore : P_GATE.ringCrimson
                                        } else {
                                            col = localDu > maxThick * 0.48 && v < 0 ? P_GATE.goldDark : v > 0 ? P_GATE.goldWhite : P_GATE.goldBright
                                        }
                                    }
                                }
                            }
                        } else if (u <= gripEndU) {
                            // 3. Unique Grips: Tsuka-ito Diamond Braid (3), Riveted Dark Grip (4), Knuckle-Bow & Bolstered Hilts (0,1,2)
                            const gripHalfW = isGrand ? 1.65 : style === 3 ? 1.15 : style === 4 ? 1.35 : 1.22
                            const midGripU = (guardU + guardThick + gripEndU) * 0.5
                            const isBolsterRing = (isGrand || style === 1 || style === 0 || style === 4) && Math.abs(u - midGripU) < 0.62
                            const inKnuckleBow =
                                style === 2 &&
                                !isGrand &&
                                v >= 1.75 &&
                                v <= 4.05 &&
                                Math.abs(v - (3.38 - Math.pow((u - midGripU) / 3.5, 2) * 1.45)) < 0.64
                            if (inKnuckleBow) {
                                col = isMotionGhost ? P_GATE.runeCyan : v > 2.9 ? P_GATE.goldWhite : P_GATE.goldBright
                                aMul = isMotionGhost ? 0.52 : 0.96
                            } else if (absV <= (isBolsterRing ? gripHalfW + 0.68 : gripHalfW)) {
                                if (isMotionGhost) {
                                    col = P_GATE.goldDark
                                    aMul = 0.46
                                } else if (style === 3) {
                                    // Black-silk Tsuka-ito diamond braid revealing crimson rayskin + gold menuki charm
                                    const braidU = (u - guardU - guardThick) * 2.7
                                    const isRaySkin = Math.abs(Math.sin(braidU)) < 0.42 && absV < 0.62
                                    const isMenuki = Math.abs(u - midGripU) < 0.72 && absV < 0.65
                                    col = isMenuki ? P_GATE.goldBright : isRaySkin ? P_GATE.ringCrimson : P_GATE.bladeVoid
                                } else if (style === 4) {
                                    // Iron-riveted dark leather two-hand grip with brass bolster collar
                                    if (isBolsterRing) col = P_GATE.bronzeDark
                                    else col = Math.abs(u - midGripU) % 1.8 < 0.5 && absV < 0.5 ? P_GATE.steelDark : P_GATE.bladeVoid
                                } else if (absV > (isBolsterRing ? gripHalfW + 0.25 : gripHalfW - 0.36) && v < 0) {
                                    col = P_GATE.bladeVoid
                                } else if (isBolsterRing) {
                                    col = absV < 0.55 ? P_GATE.crimsonBright : P_GATE.goldWhite
                                } else {
                                    const wrapBand = Math.sin((u - guardU) * 3.1 + v * 1.25) > 0.24 || Math.sin((u - guardU) * 3.1 - v * 1.25) > 0.55
                                    col = wrapBand ? P_GATE.goldMid : style === 1 || isGrand ? P_GATE.bloodLacquer : P_GATE.gripDark
                                }
                            }
                        } else {
                            // 4. Unique Pommels: Kashira Metal Cap (3), Hollow Iron Ring-Pommel (4), Jeweled Sunburst/Horned Crown (0,1,2,Grand)
                            const pCenterU = (gripEndU + canonLen) * 0.5
                            const pRadU = Math.max(1.05, (canonLen - gripEndU) * 0.5)
                            if (style === 3 && !isGrand) {
                                if (absV <= 1.32 && u <= gripEndU + 1.8) {
                                    col = isMotionGhost ? P_GATE.goldMid : absV > 0.85 ? P_GATE.bronzeDark : P_GATE.goldBright
                                    aMul = isMotionGhost ? 0.48 : 1
                                }
                            } else if (style === 4 && !isGrand) {
                                const ringD = Math.hypot((u - pCenterU) / pRadU, absV / 2.35)
                                if (ringD <= 1.05 && ringD >= 0.42) {
                                    col = isMotionGhost ? P_GATE.steelDark : ringD > 0.8 ? P_GATE.bladeVoid : P_GATE.steelCore
                                    aMul = isMotionGhost ? 0.48 : 1
                                }
                            } else {
                                const pMaxV = isGrand ? 3.35 : style === 1 ? 2.45 : style === 2 ? 1.95 : 2.25
                                const uRelP = (u - pCenterU) / pRadU
                                const vRelP = absV / pMaxV
                                const hornFlare = (isGrand || style === 1) && vRelP > 0.65 && uRelP > 0.1 ? 0.22 : 0
                                const pNorm = Math.hypot(uRelP, vRelP) - hornFlare
                                if (pNorm <= 1.08) {
                                    if (isMotionGhost) {
                                        col = P_GATE.goldBright
                                        aMul = 0.5
                                    } else if (pNorm > 0.85) {
                                        col = v < 0 || uRelP > 0.4 ? P_GATE.bronzeDark : P_GATE.goldMid
                                    } else if (pNorm < 0.46) {
                                        col =
                                            style === 2 && !isGrand
                                                ? P_GATE.runeCyanCore
                                                : pNorm < 0.22
                                                  ? P_GATE.goldWhite
                                                  : P_GATE.crimsonBright
                                    } else {
                                        col = v > 0 ? P_GATE.goldWhite : P_GATE.goldBright
                                    }
                                }
                            }
                        }

                        if (col !== null) {
                            if (showPortalSeam && !isMotionGhost) {
                                const seamDist = (px - portalX) * dirX + (py - portalY) * dirY
                                if (seamDist < 0.85) {
                                    col = P_GATE.goldWhite
                                    aMul = 1
                                }
                            }
                            blendGlobalPx(px, py, col, alpha * aMul)
                        }
                    }
                }
            }

            // Helper: Crisp Directional Pixel Slash Wound / Impact Shock-Cone / Hit-Flash Star (archetype-tinted!)
            const drawSwordImpactVfx = (
                ix: number,
                iy: number,
                dirX: number,
                dirY: number,
                impElapsed: number,
                seed: number,
                isParried: boolean,
                isGrand: boolean,
                weaponStyle: 0 | 1 | 2 | 3 | 4 = 0
            ) => {
                const perpX = -dirY
                const perpY = dirX
                const styleAccent =
                    !isGrand && weaponStyle === 2
                        ? P_GATE.runeCyanCore
                        : !isGrand && weaponStyle === 3
                          ? P_GATE.steelEdge
                          : !isGrand && weaponStyle === 4
                            ? P_GATE.goldBright
                            : P_GATE.crimsonBright

                // 1. Razor-sharp 4-point + diagonal Hit-Flash Cross Star on immediate collision (0..0.15s)
                if (impElapsed < 0.15) {
                    const flashU = impElapsed / 0.15
                    const flashAlpha = (1 - flashU * flashU) * 0.98
                    const armMain = Math.round((isGrand ? 14 : isParried ? 8.5 : 7.5) * scale * (0.65 + 0.5 * flashU))
                    const armDiag = Math.round(armMain * 0.60)
                    for (let k = -armMain; k <= armMain; k++) {
                        const ka = flashAlpha * (1 - Math.abs(k) / (armMain + 1.2))
                        const c = Math.abs(k) <= 2 ? P_GATE.goldWhite : isParried ? P_GATE.steelEdge : styleAccent
                        blendGlobalPx(Math.round(ix + k), Math.round(iy), c, ka)
                        blendGlobalPx(Math.round(ix), Math.round(iy + k), c, ka)
                    }
                    for (let k = -armDiag; k <= armDiag; k++) {
                        const ka = flashAlpha * 0.85 * (1 - Math.abs(k) / (armDiag + 1.2))
                        blendGlobalPx(Math.round(ix + k), Math.round(iy + k), Math.abs(k) <= 1 ? P_GATE.goldWhite : P_GATE.goldBright, ka)
                        blendGlobalPx(Math.round(ix + k), Math.round(iy - k), Math.abs(k) <= 1 ? P_GATE.goldWhite : P_GATE.goldBright, ka)
                    }
                }

                // 2. Oriented Impact Shockwave Cone blasting perpendicular & rebounding off Kraken hide
                const coneDur = isGrand ? 0.54 : 0.30
                if (impElapsed < coneDur) {
                    const cU = impElapsed / coneDur
                    const cEase = easeOutCubic(cU)
                    const cAlpha = (1 - cU) * 0.96
                    const coneW = (isGrand ? 24 : isParried ? 11 : 12.5) * scale * (0.3 + cEase * 0.95)
                    const coneDepth = (isGrand ? 9.5 : 5.0) * scale * cEase
                    const steps = Math.max(18, Math.round(coneW * 2.4))
                    for (let s = -steps; s <= steps; s++) {
                        const f = s / steps
                        const lat = f * coneW
                        const pushBack = (1 - f * f) * coneDepth
                        const sx = Math.round(ix + perpX * lat - dirX * pushBack)
                        const sy = Math.round(iy + perpY * lat - dirY * pushBack)
                        const col =
                            Math.abs(f) < 0.35
                                ? P_GATE.goldWhite
                                : isParried
                                  ? P_GATE.steelEdge
                                  : Math.abs(f) < 0.72
                                    ? styleAccent
                                    : P_GATE.crimsonBright
                        blendGlobalPx(sx, sy, col, cAlpha * (1 - Math.abs(f) * 0.32))
                        if (Math.abs(f) < 0.68 && cU < 0.65) {
                            blendGlobalPx(
                                Math.round(sx + dirX),
                                Math.round(sy + dirY),
                                isParried ? P_GATE.goldBright : P_GATE.ringCrimson,
                                cAlpha * 0.68
                            )
                        }
                    }
                }

                // 3. Direct Strike Cleave Wound Scar + Elongated Sparks + Abyssal Ichor & Smoke Puffs on Kraken (0..0.40s)
                if (!isParried && impElapsed < 0.40) {
                    const wU = impElapsed / 0.40
                    const wFade = 1 - Math.pow(wU, 1.3)
                    const slashHalf = Math.round((isGrand ? 15 : 7.0) * scale * Math.min(1, impElapsed * 14))
                    const slashAng = Math.atan2(dirY, dirX) + ((Math.floor(seed * 3) & 1) === 0 ? 0.55 : -0.55)
                    const slX = Math.cos(slashAng)
                    const slY = Math.sin(slashAng)
                    for (let k = -slashHalf; k <= slashHalf; k++) {
                        const kf = Math.abs(k) / Math.max(1, slashHalf)
                        const wx = Math.round(ix + slX * k)
                        const wy = Math.round(iy + slY * k)
                        blendGlobalPx(wx, wy, kf < 0.42 ? P_GATE.goldWhite : styleAccent, wFade * (1 - kf * 0.32))
                        if (kf < 0.72) {
                            blendGlobalPx(wx, wy + 1, P_GATE.ringCrimson, wFade * 0.74)
                        }
                    }

                    const dropCount = isGrand ? 18 : 10
                    for (let dIdx = 0; dIdx < dropCount; dIdx++) {
                        const dAng =
                            -Math.PI * 0.92 +
                            (dIdx / Math.max(1, dropCount - 1)) * Math.PI * 0.84 +
                            Math.sin(seed * 2.3 + dIdx * 1.7) * 0.24
                        const dSpd = (isGrand ? 30 : 17) * (0.7 + (dIdx % 3) * 0.32) * scale
                        const gx = Math.round(ix + Math.cos(dAng) * dSpd * wU)
                        const gy = Math.round(iy + Math.sin(dAng) * dSpd * wU + (isGrand ? 36 : 24) * wU * wU)
                        const isEmber = dIdx % 3 === 0
                        const isSmoke = dIdx % 4 === 3
                        const col = isEmber ? P_GATE.goldWhite : isSmoke ? P.outline : dIdx % 2 === 0 ? styleAccent : P_GATE.crimsonBright
                        blendGlobalPx(gx, gy, col, wFade * (isSmoke ? 0.76 : 0.96))
                        if (!isSmoke && wU < 0.76) {
                            blendGlobalPx(Math.round(gx - Math.cos(dAng) * 1.3), Math.round(gy - Math.sin(dAng) * 1.3), P_GATE.bloodLacquer, wFade * 0.62)
                        }
                    }
                }
            }

            for (let i = 0; i < portals.length; i++) {
                const pt = portals[i]
                const dxT = pt.tx - pt.x
                const dyT = pt.ty - pt.y
                const lenT = Math.hypot(dxT, dyT) || 1
                const dirX = dxT / lenT
                const dirY = dyT / lenT
                const perpX = -dirY
                const perpY = dirX
                const swordLen = pt.swordLen
                const styleTrailCol =
                    !pt.isGrand && pt.weaponStyle === 2
                        ? P_GATE.runeCyanCore
                        : !pt.isGrand && pt.weaponStyle === 3
                          ? P_GATE.steelEdge
                          : !pt.isGrand && pt.weaponStyle === 4
                            ? P_GATE.goldMid
                            : P_GATE.goldBright

                // A. Concentric Portal Emergence Ripples & Orbiting Rune Sparks
                if (eu >= pt.emergeAt && eu < pt.launchAt + 0.04) {
                    const ripProg = ((eu - pt.emergeAt) * 14 + i * 0.25) % 1
                    const ripR = 1.8 + ripProg * (pt.r * 0.72)
                    const ripAlpha = (1 - ripProg) * 0.88
                    const rSteps = Math.max(12, Math.round(ripR * 3.6))
                    for (let r = 0; r < rSteps; r++) {
                        const ra = (r / rSteps) * Math.PI * 2
                        blendGlobalPx(
                            Math.round(pt.x + Math.cos(ra) * perpX * ripR + Math.sin(ra) * dirX * ripR * 0.52),
                            Math.round(pt.y + Math.cos(ra) * perpY * ripR + Math.sin(ra) * dirY * ripR * 0.52),
                            ripProg < 0.4 ? P_GATE.goldWhite : styleTrailCol,
                            ripAlpha
                        )
                    }
                }

                // B. Emerging & Poised Lock-On Phase + Orbiting Blade Glint Sparks
                if (eu >= pt.emergeAt && eu < pt.launchAt) {
                    const emergeU = Math.min(1, (eu - pt.emergeAt) / (pt.isGrand ? 0.095 : 0.085))
                    const emergeEase = easeOutCubic(emergeU)
                    const hoverVib = emergeU >= 1 ? Math.sin(t * 32 + pt.seed) * 0.45 : 0
                    const tipX = pt.x + dirX * (3.5 + emergeEase * (swordLen - 2.0) + hoverVib)
                    const tipY = pt.y + dirY * (3.5 + emergeEase * (swordLen - 2.0) + hoverVib)
                    drawMagicSword(
                        tipX,
                        tipY,
                        dirX,
                        dirY,
                        swordLen,
                        pt.weaponStyle,
                        pt.isGrand,
                        pt.x,
                        pt.y,
                        true,
                        Math.min(1, emergeU * 1.6),
                        false,
                        emergeU < 0.98,
                        pt.seed
                    )

                    // Orbiting pixel rune sparks swirling around the poised blade before launch
                    if (emergeU > 0.35) {
                        const spCount = pt.isGrand ? 8 : 3
                        for (let s = 0; s < spCount; s++) {
                            const sProg = (t * 2.8 + s * (1 / spCount) + pt.seed) % 1
                            const along = 0.20 + sProg * 0.64
                            const orbitAng = t * 8 * pt.spinDir + s * 2.1
                            const radLat = (pt.isGrand ? 5.2 : 3.0) * Math.sin(sProg * Math.PI)
                            const sx = Math.round(tipX - dirX * (swordLen * along) + perpX * Math.cos(orbitAng) * radLat)
                            const sy = Math.round(tipY - dirY * (swordLen * along) + perpY * Math.cos(orbitAng) * radLat)
                            blendGlobalPx(
                                sx,
                                sy,
                                pt.weaponStyle === 2 && !pt.isGrand
                                    ? P_GATE.runeCyanCore
                                    : pt.weaponStyle === 3 && !pt.isGrand
                                      ? P_GATE.steelEdge
                                      : s % 2 === 0
                                        ? P_GATE.goldWhite
                                        : P_GATE.crimsonBright,
                                Math.sin(sProg * Math.PI) * 0.88
                            )
                        }
                    }

                    // Sharp 4-Point Lock-On Glint Flash right on the Crossguard Jewel before launch!
                    if (eu >= pt.launchAt - 0.05) {
                        const glintU = 1 - Math.abs((eu - (pt.launchAt - 0.025)) / 0.025)
                        if (glintU > 0.05) {
                            const gx = Math.round(tipX - dirX * (swordLen * 0.72))
                            const gy = Math.round(tipY - dirY * (swordLen * 0.72))
                            const arm = pt.isGrand ? 6 : 4
                            for (let k = -arm; k <= arm; k++) {
                                const ga = glintU * (1 - Math.abs(k) / (arm + 1))
                                blendGlobalPx(gx + k, gy, P_GATE.goldWhite, ga)
                                blendGlobalPx(gx, gy + k, P_GATE.goldWhite, ga)
                            }
                        }
                    }

                    if (pt.isGrand && eu >= 0.61) {
                        const chargeU = (eu - 0.61) / (pt.launchAt - 0.61)
                        drawClashLightning(
                            pt.x - 10,
                            pt.y,
                            tipX,
                            tipY,
                            4.2 + Math.floor(t * 18),
                            P_GATE.goldWhite,
                            P_GATE.ringCrimson,
                            chargeU * 0.92,
                            2.5
                        )
                        drawClashLightning(
                            pt.x + 10,
                            pt.y,
                            tipX,
                            tipY,
                            8.6 + Math.floor(t * 18),
                            P_GATE.goldWhite,
                            P_GATE.ringCrimson,
                            chargeU * 0.92,
                            2.5
                        )
                    }
                } else if (eu >= pt.launchAt && eu < pt.launchAt + pt.flyDur) {
                    // C. Blazing Launch Sonic Cone, Spectral Motion Blur Echoes & High-Velocity Sword Streak!
                    const launchProg = (eu - pt.launchAt) / pt.flyDur
                    const flyU = Math.pow(launchProg, 1.32)
                    const startTipX = pt.x + dirX * (swordLen + 1.5)
                    const startTipY = pt.y + dirY * (swordLen + 1.5)
                    const curTipX = startTipX + (pt.tx - startTipX) * flyU
                    const curTipY = startTipY + (pt.ty - startTipY) * flyU

                    if (launchProg < 0.42) {
                        const coneU = launchProg / 0.42
                        const coneDist = 3 + coneU * (pt.isGrand ? 14 : 9)
                        const coneR = (pt.isGrand ? 7 : 4.5) * (0.4 + coneU * 0.85)
                        const cAlpha = (1 - coneU) * 0.92
                        const cx0 = pt.x + dirX * coneDist
                        const cy0 = pt.y + dirY * coneDist
                        for (let s = -10; s <= 10; s++) {
                            const sf = s / 10
                            const sx = Math.round(cx0 + perpX * sf * coneR - dirX * Math.abs(sf) * 2.2)
                            const sy = Math.round(cy0 + perpY * sf * coneR - dirY * Math.abs(sf) * 2.2)
                            blendGlobalPx(sx, sy, Math.abs(sf) < 0.4 ? P_GATE.goldWhite : styleTrailCol, cAlpha * (1 - Math.abs(sf) * 0.5))
                        }
                    }

                    const ghostCount = pt.isGrand ? 6 : 5
                    const lagStep = pt.isGrand ? 0.044 : 0.052
                    for (let g = ghostCount; g >= 1; g--) {
                        const gProg = Math.max(0, launchProg - g * lagStep)
                        if (gProg <= 0.005) continue
                        const gFlyU = Math.pow(gProg, 1.32)
                        const gTipX = startTipX + (pt.tx - startTipX) * gFlyU
                        const gTipY = startTipY + (pt.ty - startTipY) * gFlyU
                        const ghostAlpha = Math.pow(1 - g / (ghostCount + 1), 1.55) * (pt.isGrand ? 0.34 : 0.28)
                        drawMagicSword(
                            gTipX,
                            gTipY,
                            dirX,
                            dirY,
                            swordLen,
                            pt.weaponStyle,
                            pt.isGrand,
                            pt.x,
                            pt.y,
                            true,
                            ghostAlpha,
                            true,
                            false,
                            pt.seed
                        )
                    }

                    const streakLen = Math.min(
                        Math.hypot(curTipX - startTipX, curTipY - startTipY) + swordLen * 0.4,
                        pt.isGrand ? 40 : 28
                    )
                    const latSpan = pt.isGrand ? 2.3 : 1.35
                    for (let tr = 0; tr < streakLen; tr++) {
                        const trFrac = tr / Math.max(1, streakLen)
                        const txPt = curTipX - dirX * (swordLen * 0.32 + tr)
                        const tyPt = curTipY - dirY * (swordLen * 0.32 + tr)
                        const trFade = Math.pow(1 - trFrac, 1.35) * 0.72
                        blendGlobalPx(
                            Math.round(txPt),
                            Math.round(tyPt),
                            tr < 5 ? P_GATE.goldWhite : tr < 13 ? styleTrailCol : P_GATE.ringCrimson,
                            trFade
                        )
                        const slipFade = Math.pow(1 - trFrac, 1.6) * 0.34
                        const slipOff = latSpan * (1 - trFrac * 0.55)
                        blendGlobalPx(Math.round(txPt + perpX * slipOff), Math.round(tyPt + perpY * slipOff), styleTrailCol, slipFade)
                        blendGlobalPx(Math.round(txPt - perpX * slipOff), Math.round(tyPt - perpY * slipOff), C.auraCrimson, slipFade)
                    }

                    const chevronX = curTipX - dirX * (swordLen * 0.45)
                    const chevronY = curTipY - dirY * (swordLen * 0.45)
                    const chevSpan = pt.isGrand ? 7 : 4
                    for (let c = 1; c <= chevSpan; c++) {
                        const ca = (1 - c / (chevSpan + 1)) * 0.78
                        blendGlobalPx(
                            Math.round(chevronX - dirX * c * 1.1 + perpX * c),
                            Math.round(chevronY - dirY * c * 1.1 + perpY * c),
                            P_GATE.goldWhite,
                            ca
                        )
                        blendGlobalPx(
                            Math.round(chevronX - dirX * c * 1.1 - perpX * c),
                            Math.round(chevronY - dirY * c * 1.1 - perpY * c),
                            P_GATE.goldWhite,
                            ca
                        )
                    }

                    drawMagicSword(curTipX, curTipY, dirX, dirY, swordLen, pt.weaponStyle, pt.isGrand, pt.x, pt.y, false, 1, false, false, pt.seed)
                } else if (eu >= pt.launchAt + pt.flyDur) {
                    // D. Visceral Kraken Impact VFX: Directional Shock-Cones, Gouge Scars, Ichor & Sparks, Sea Geysers & Grand Cataclysm!
                    const impElapsed = (eu - (pt.launchAt + pt.flyDur)) * life.encounterDur

                    if (impElapsed < 0.14) {
                        const tailU = impElapsed / 0.14
                        const remLen = Math.round((pt.isGrand ? 28 : 18) * (1 - tailU))
                        const startBack = Math.round(tailU * 14)
                        for (let tr = 0; tr < remLen; tr++) {
                            const bx = pt.tx - dirX * (startBack + tr)
                            const byPt = pt.ty - dirY * (startBack + tr)
                            const fAlpha = (1 - tailU) * (1 - tr / Math.max(1, remLen)) * 0.50
                            blendGlobalPx(Math.round(bx), Math.round(byPt), tr < 4 ? P_GATE.goldWhite : styleTrailCol, fAlpha)
                        }
                    }

                    if (!pt.isGrand && impElapsed < 0.50) {
                        const impU = impElapsed / 0.50
                        drawSwordImpactVfx(pt.tx, pt.ty, dirX, dirY, impElapsed, pt.seed, pt.parriedByTentacle, false, pt.weaponStyle)
                        drawClashBurst(pt.tx, pt.ty, impU, (pt.parriedByTentacle ? 17 : 15) * scale, pt.seed, 0.98)

                        if (!pt.parriedByTentacle && impElapsed < 0.09) {
                            const hAlpha = (1 - impElapsed / 0.09) * 0.72
                            for (let r = -2; r <= 2; r++) {
                                for (let c = -2; c <= 2; c++) {
                                    if (r * r + c * c <= 5) {
                                        blendGlobalPx(pt.tx + c, pt.ty + r, P_GATE.goldWhite, hAlpha)
                                    }
                                }
                            }
                        }

                        if (pt.parriedByTentacle && impElapsed < 0.36) {
                            const parryU = impElapsed / 0.36
                            const parryAng = Math.atan2(dirY, dirX)
                            drawSlashArc(pt.tx, pt.ty, 12 * scale, parryAng - 1.45, parryAng + 1.45, parryU, 0.98)
                            drawClashBurst(pt.tx, pt.ty, parryU, 10 * scale, pt.seed + 5.2, 0.84)

                            for (let ps = 0; ps < 10; ps++) {
                                const sAng = parryAng + Math.PI + (ps - 4.5) * 0.24 + Math.sin(pt.seed + ps) * 0.15
                                const sSpd = (18 + (ps % 4) * 7) * scale
                                const sx0 = pt.tx + Math.cos(sAng) * sSpd * parryU
                                const sy0 = pt.ty + Math.sin(sAng) * sSpd * parryU + 14 * parryU * parryU
                                const sx1 = sx0 - Math.cos(sAng) * 1.5
                                const sy1 = sy0 - Math.sin(sAng) * 1.5
                                const sa = (1 - parryU) * 0.95
                                blendGlobalPx(Math.round(sx0), Math.round(sy0), ps % 2 === 0 ? P_GATE.steelEdge : P_GATE.goldWhite, sa)
                                blendGlobalPx(Math.round(sx1), Math.round(sy1), styleTrailCol, sa * 0.75)
                            }

                            const sideSgn = pt.seed % 2 > 1 ? 1 : -1
                            const rx = pt.tx + perpX * sideSgn * parryU * 15 * scale - dirX * parryU * 8
                            const ry = pt.ty - parryU * 12 + 24 * parryU * parryU
                            const rdxRaw = sideSgn * perpX - dirX * 0.45
                            const rdyRaw = sideSgn * perpY - 0.65 + parryU * 1.15
                            const rLen = Math.hypot(rdxRaw, rdyRaw) || 1
                            drawMagicSword(
                                rx,
                                ry,
                                rdxRaw / rLen,
                                rdyRaw / rLen,
                                11,
                                pt.weaponStyle,
                                false,
                                rx,
                                ry,
                                false,
                                (1 - parryU) * 0.88,
                                false,
                                false,
                                pt.seed
                            )
                        } else if (!pt.parriedByTentacle && impElapsed < 0.38) {
                            const vibX = Math.sin(t * 68 + pt.seed) * 0.65
                            drawMagicSword(
                                pt.tx + dirX * 5.0 + vibX,
                                pt.ty + dirY * 5.0,
                                dirX,
                                dirY,
                                swordLen,
                                pt.weaponStyle,
                                false,
                                pt.tx - dirX * (swordLen - 5.0),
                                pt.ty - dirY * (swordLen - 5.0),
                                true,
                                1 - impElapsed / 0.38,
                                false,
                                false,
                                pt.seed
                            )
                            const geyserU = impElapsed / 0.38
                            const geyserH = Math.round(Math.sin(geyserU * Math.PI) * 5.5 * scale)
                            for (let gy = 0; gy <= geyserH; gy++) {
                                blendGlobalPx(
                                    pt.tx + ((gy & 1) === 0 ? 0 : Math.sign(pt.tx - headX)),
                                    waterY - gy,
                                    gy >= geyserH - 1 ? P.bubbleShine : P.foamLight,
                                    (1 - geyserU) * 0.85
                                )
                            }
                        }

                        if (impU < 0.55) {
                            drawClashLightning(
                                pt.tx,
                                pt.ty,
                                headX,
                                waterY - 8 * scale,
                                pt.seed + 3.1,
                                styleTrailCol,
                                P_GATE.ringCrimson,
                                (1 - impU / 0.55) * 0.88,
                                2.2
                            )
                        }

                        if (impElapsed > 0.07 && impElapsed < 0.46) {
                            const shU = (impElapsed - 0.07) / 0.39
                            const shFade = (1 - shU) * 0.94
                            for (let sh = 0; sh < 8; sh++) {
                                const ang = -Math.PI * 0.94 + (sh / 7) * Math.PI * 0.88 + Math.sin(pt.seed + sh) * 0.25
                                const spd = (15 + (sh % 3) * 9) * scale
                                const sx = Math.round(pt.tx + Math.cos(ang) * spd * shU)
                                const sy = Math.round(pt.ty + Math.sin(ang) * spd * shU + 20 * shU * shU)
                                blendGlobalPx(sx, sy, sh % 2 === 0 ? P_GATE.goldWhite : P_GATE.crimsonBright, shFade)
                                blendGlobalPx(sx - 1, sy, sh % 3 === 0 ? P_GATE.steelEdge : styleTrailCol, shFade * 0.72)
                            }
                        }
                    } else if (pt.isGrand && impElapsed < 1.60) {
                        const expU = Math.min(1, impElapsed / 1.50)

                        // 1. Blinding Judgement X-Cleave Cross-Slash cutting across the Kraken's silhouette (0..0.28s)
                        if (impElapsed < 0.30) {
                            const xU = impElapsed / 0.30
                            const xAlpha = (1 - xU * xU) * 0.98
                            const diagSpan = Math.round(24 * scale * easeOutCubic(Math.min(1, xU * 2.1)))
                            for (let k = -diagSpan; k <= diagSpan; k++) {
                                const kf = Math.abs(k) / Math.max(1, diagSpan)
                                const thick = kf < 0.45 ? 1 : 0
                                const c = kf < 0.35 ? P_GATE.goldWhite : kf < 0.72 ? P_GATE.goldBright : P_GATE.crimsonBright
                                blendGlobalPx(headX + k, waterY - Math.round(10 * scale) + Math.round(k * 0.65), c, xAlpha * (1 - kf * 0.3))
                                blendGlobalPx(headX + k, waterY - Math.round(10 * scale) - Math.round(k * 0.65), c, xAlpha * (1 - kf * 0.3))
                                if (thick) {
                                    blendGlobalPx(headX + k, waterY - Math.round(10 * scale) + Math.round(k * 0.65) + 1, P_GATE.ringCrimson, xAlpha * 0.75)
                                    blendGlobalPx(headX + k, waterY - Math.round(10 * scale) - Math.round(k * 0.65) + 1, P_GATE.ringCrimson, xAlpha * 0.75)
                                }
                            }
                        }

                        // 2. Massive Imperial Greatsword Cataclysm Impact Shock-Cone & Towering Pixel Judgement Pillar!
                        drawSwordImpactVfx(pt.tx, pt.ty, dirX, dirY, impElapsed, 9.7, false, true)
                        if (expU < 0.60) {
                            const beamEnv = expU < 0.14 ? expU / 0.14 : 1 - (expU - 0.14) / 0.46
                            const beamHalfW = Math.max(2, Math.round((6.2 - expU * 3.8) * scale))
                            const colTop = 2
                            const colBot = waterY + 2
                            for (let py = colTop; py <= colBot; py++) {
                                for (let ox = -beamHalfW; ox <= beamHalfW; ox++) {
                                    const absOx = Math.abs(ox)
                                    if (absOx === beamHalfW && ((py + Math.floor(t * 24)) & 1) === 0) continue
                                    const bCol =
                                        absOx <= Math.max(1, Math.floor(beamHalfW * 0.36))
                                            ? P_GATE.goldWhite
                                            : absOx <= Math.floor(beamHalfW * 0.72)
                                              ? P_GATE.goldBright
                                              : P_GATE.ringCrimson
                                    blendGlobalPx(headX + ox, py, bCol, beamEnv * (absOx === beamHalfW ? 0.68 : 0.95))
                                }
                                // Spiraling golden-cyan rune helix motes climbing inside the Judgement Pillar
                                const helixX = Math.round(Math.sin(py * 0.32 - t * 22) * (beamHalfW * 0.85))
                                if (((py + Math.floor(t * 18)) % 3) === 0) {
                                    blendGlobalPx(headX + helixX, py, P_GATE.runeCyanCore, beamEnv * 0.88)
                                }
                            }
                        }

                        // 3. Multi-Dome Expanding Cataclysm Shockwaves across Kraken & Sea
                        drawClashBurst(pt.tx, pt.ty, expU, 44 * scale, 9.7, 1.0)
                        if (impElapsed > 0.10 && impElapsed < 1.15) {
                            drawClashBurst(headX, waterY - 4 * scale, (impElapsed - 0.10) / 1.05, 34 * scale, 4.3, 0.96)
                        }
                        if (impElapsed > 0.22 && impElapsed < 1.25) {
                            drawClashBurst(headX, waterY - 12 * scale, (impElapsed - 0.22) / 1.03, 28 * scale, 13.1, 0.88)
                        }

                        // 4. Burning Abyssal Judgement Fissure Scar across the Kraken's Mantle/Face while recoiling
                        if (expU < 0.74) {
                            const scarFade = (1 - expU / 0.74) * 0.95
                            for (let f = -5; f <= 5; f++) {
                                const fxPos = headX + Math.round(f * 1.1 * scale)
                                const fyPos = waterY - Math.round(11 * scale) + Math.round(Math.sin(f * 1.4) * 2.2)
                                blendGlobalPx(fxPos, fyPos, Math.abs(f) <= 2 ? P_GATE.goldWhite : P_GATE.crimsonBright, scarFade)
                                blendGlobalPx(fxPos, fyPos + 1, P_GATE.ringCrimson, scarFade * 0.78)
                            }
                        }

                        // 5. Scattering Imperial Relic Rune Shards, Ichor & Steel Blade Splinters
                        if (expU < 0.75) {
                            const rU = expU / 0.75
                            const rFade = (1 - rU) * 0.96
                            for (let rs = 0; rs < 18; rs++) {
                                const rAng = -Math.PI * 0.95 + (rs / 17) * Math.PI * 0.90
                                const rDist = (10 + rU * (36 + (rs % 4) * 9)) * scale
                                const rx = Math.round(headX + Math.cos(rAng) * rDist)
                                const ry = Math.round(waterY - 4 * scale + Math.sin(rAng) * rDist * 0.76 + rU * rU * 14)
                                blendGlobalPx(
                                    rx,
                                    ry,
                                    rs % 4 === 0 ? P_GATE.goldWhite : rs % 3 === 0 ? P_GATE.runeCyanCore : rs % 2 === 0 ? P_GATE.crimsonBright : P_GATE.steelEdge,
                                    rFade
                                )
                                blendGlobalPx(rx, ry - 1, P_GATE.goldMid, rFade * 0.72)
                            }
                        }

                        if (impElapsed < 0.64) {
                            const bladeFade = 1 - impElapsed / 0.64
                            drawMagicSword(pt.tx, waterY + 2, dirX, dirY, swordLen, 0, true, pt.x, pt.y, false, bladeFade, false, false, pt.seed)
                        }

                        // 6. Towering Twin Tsunami Wall Plumes & Horizontal Ground-Split Shockwave at Waterline
                        const waveSpan = Math.round(easeOutCubic(expU) * 54 * scale)
                        const waveAlpha = (1 - expU) * 0.98
                        const crestH = Math.max(2, Math.round(Math.sin(Math.min(1, expU * 1.35) * Math.PI) * 6.5 * scale))
                        for (const sgn of [-1, 1] as const) {
                            for (let k = 0; k < 8; k++) {
                                const wx = headX + sgn * Math.max(2, waveSpan - k * 2)
                                blendGlobalPx(wx, waterY, k === 0 ? P_GATE.goldWhite : P.foamLight, waveAlpha)
                                blendGlobalPx(wx, waterY - 1, k <= 2 ? P_GATE.ringCrimson : P.foamMid, waveAlpha * 0.88)
                                if (k < 4) {
                                    const colH = Math.max(1, crestH - k)
                                    for (let cy = 2; cy <= colH; cy++) {
                                        blendGlobalPx(
                                            wx,
                                            waterY - cy,
                                            cy === colH ? P.bubbleShine : k === 0 ? P_GATE.goldBright : P.foamMid,
                                            waveAlpha * (1 - cy / (colH + 2))
                                        )
                                    }
                                }
                            }
                        }

                        if (expU < 0.62) {
                            const lAlpha = (1 - expU / 0.62) * 0.95
                            drawClashLightning(headX - 24 * scale, 8, headX, waterY, 12.1, P_GATE.goldWhite, P_GATE.ringCrimson, lAlpha, 3.8)
                            drawClashLightning(headX + 24 * scale, 10, headX, waterY, 17.5, P_GATE.goldWhite, P_GATE.ringCrimson, lAlpha, 3.8)
                        }
                    }
                }
            }
        } else if (ek === "abyssal_scythe") {
            // ABYSSAL REAPER SCYTHE: Summon Rift -> Remote Telekinetic Plunge -> Cataclysmic Kraken & Ocean Split -> Return-to-Rift Exit!
            const P_GATE = PORTAL_PALETTE
            const R = RIFT_PALETTE
            const kine = computeAbyssalScytheKinematics(life, artW, artH, waterTop, t, adv.periodMs)
            const attackDir = kine.attackDir
            const impactX = kine.impactX

            const drawAbyssalDimensionRift = (sigilX: number, sigilY: number, sumOpen: number, isReturn: boolean) => {
                if (sumOpen <= 0.02) return
                const sumAlpha = Math.min(1, sumOpen * 1.15)
                const halfH = Math.round(10 * Math.min(1.1, 0.45 + sumOpen * 0.65))
                for (let dy = -halfH; dy <= halfH; dy++) {
                    const yn = dy / Math.max(1, halfH)
                    const cav = Math.max(0, 1 - yn * yn) * 2.5 * sumOpen
                    const spn = Math.sin(yn * 6.5 + t * (isReturn ? -22 : 18)) * 1.1
                    for (let dx = Math.floor(spn - cav - 1); dx <= Math.ceil(spn + cav + 1); dx++) {
                        const col =
                            dx < spn - cav || dx > spn + cav
                                ? R.rimMain
                                : Math.abs(dx - spn) > cav * 0.65
                                  ? isReturn
                                      ? P_GATE.goldWhite
                                      : R.whiteHot
                                  : R.voidDeep
                        blendGlobalPx(Math.round(sigilX + dx), Math.round(sigilY + dy), col, sumAlpha * 0.94)
                    }
                }
                const rRing = 8.4 * sumOpen
                for (let k = 0; k < 20; k++) {
                    const a = (k / 20) * Math.PI * 2 + t * (isReturn ? -4.8 : 3.4)
                    const rx = Math.round(sigilX + Math.cos(a) * rRing * 0.62)
                    const ry = Math.round(sigilY + Math.sin(a) * rRing)
                    blendGlobalPx(rx, ry, k % 3 === 0 ? P_GATE.goldWhite : P_GATE.crimsonBright, sumAlpha * 0.88)
                }
                for (let m = 0; m < 10; m++) {
                    const mp = (t * (isReturn ? 3.1 : 2.4) + m * 0.21) % 1
                    const ma = m * 0.628 + (isReturn ? -mp * 4.8 : mp * 4.2)
                    const mr = (1 - mp) * 14 * sumOpen
                    blendGlobalPx(
                        Math.round(sigilX + Math.cos(ma) * mr),
                        Math.round(sigilY + Math.sin(ma) * mr),
                        m % 2 === 0 ? P_GATE.goldBright : C.auraBright,
                        (1 - Math.abs(mp - 0.5) * 1.4) * sumAlpha
                    )
                }
            }

            // Phase 1 (0.08..0.38): Detached Abyssal Summoning Rift Floating Ahead of Sovereign
            if (eu >= 0.08 && eu < 0.38) {
                const sumOpen =
                    eu < 0.16 ? easeOutCubic((eu - 0.08) / 0.08) : eu > 0.30 ? Math.max(0, 1 - (eu - 0.30) / 0.08) : 1
                drawAbyssalDimensionRift(kine.summonX, kine.summonY, sumOpen, false)
            }

            // Phase 4 (0.62..0.91): Return-to-Rift Dimensional Portal Opens at Origin -> Pulls Scythe Inside -> Snaps Shut!
            if (eu >= 0.62 && eu < 0.91) {
                const retOpen =
                    eu < 0.69
                        ? easeOutCubic((eu - 0.62) / 0.07)
                        : eu > 0.83
                          ? Math.max(0, 1 - easeOutCubic((eu - 0.83) / 0.08))
                          : 1
                drawAbyssalDimensionRift(kine.summonX, kine.summonY, retOpen, true)
                if (eu >= 0.84 && eu < 0.91) {
                    const snapU = (eu - 0.84) / 0.07
                    drawClashBurst(kine.summonX, kine.summonY, snapU, 10 * scale, 9.1, 0.88)
                    if (snapU < 0.45) {
                        drawHitStar(kine.summonX, kine.summonY, 6 * scale, P_GATE.goldWhite, P_GATE.crimsonBright, 1 - snapU / 0.45)
                    }
                }
            }

            // Phase 2A (0.34..0.46): Overhead Execution Lock-On Ring & Converging Abyssal Streaks
            if (eu >= 0.34 && eu < 0.46) {
                const chU = (eu - 0.34) / 0.12
                const lockY = Math.max(16, waterY - Math.round(13 * scale))
                const lockR = Math.max(4, Math.round((16 - easeOutCubic(chU) * 10) * scale))
                const lockAlpha = Math.sin(chU * Math.PI) * 0.92
                for (let k = 0; k < 18; k++) {
                    const a = (k / 18) * Math.PI * 2 + t * 5.2
                    const rx = Math.round(headX + Math.cos(a) * lockR)
                    const ry = Math.round(lockY + Math.sin(a) * lockR * 0.66)
                    blendGlobalPx(rx, ry, k % 3 === 0 ? C.auraBlaze : C.auraBright, lockAlpha)
                }
                for (let b = 0; b < 4; b++) {
                    const a = b * (Math.PI * 0.5) + Math.PI * 0.25 + chU * 1.2
                    const d0 = (18 * (1 - chU) + 3) * scale
                    const d1 = Math.max(1, d0 - 6 * scale)
                    for (let s = 0; s <= 4; s++) {
                        const f = s / 4
                        const rr = d0 + (d1 - d0) * f
                        blendGlobalPx(
                            Math.round(kine.highX + Math.cos(a) * rr),
                            Math.round(kine.highY + Math.sin(a) * rr),
                            f > 0.6 ? C.auraBlaze : C.auraBright,
                            lockAlpha * 0.85
                        )
                    }
                }
            }

            // Phase 2B (0.45..0.68): Multi-Layered Sky-to-Sea Crescent Cleave Arc, Tangential Blade Sparks & Cleavage Scar
            if (eu >= 0.45 && eu < 0.68) {
                const arcU = (eu - 0.45) / 0.23
                const arcCx = Math.round((kine.highX + impactX) * 0.5 - attackDir * 3 * scale)
                const arcCy = Math.round(Math.min(waterY - 11 * scale, (kine.highY + waterY) * 0.52))
                const arcRad = Math.max(18 * scale, Math.round(Math.hypot(impactX - kine.highX, waterY - kine.highY) * 0.58))
                const startA = attackDir >= 0 ? -Math.PI * 0.88 : -Math.PI * 0.12
                const endA = attackDir >= 0 ? Math.PI * 0.30 : -Math.PI * 1.30
                drawSlashArc(arcCx, arcCy, Math.round(arcRad * 1.12), startA, endA, Math.min(0.99, arcU * 1.22), 0.85)
                drawSlashArc(arcCx, arcCy, arcRad, startA, endA, Math.min(0.99, arcU * 1.15), 1.0)
                drawSlashArc(arcCx - attackDir * 2, arcCy + 1, Math.round(arcRad * 0.84), startA, endA, Math.min(0.99, arcU * 1.05), 0.92)

                // Tangential blazing scythe sparks hurled off the sweeping slash crescent
                if (arcU < 0.72) {
                    const sFade = (1 - arcU / 0.72) * 0.94
                    for (let spk = 0; spk < 14; spk++) {
                        const aFrac = spk / 13
                        const ang = startA + (endA - startA) * Math.min(1, aFrac * (arcU * 1.7 + 0.15))
                        const burstOut = arcRad * (0.94 + ((spk % 3) - 1) * 0.12) + arcU * 11 * scale
                        const sx = Math.round(arcCx + Math.cos(ang) * burstOut)
                        const sy = Math.round(arcCy + Math.sin(ang) * burstOut * 0.78)
                        if (sy <= waterY) {
                            blendGlobalPx(sx, sy, spk % 3 === 0 ? C.auraBlaze : C.auraCore, sFade)
                        }
                    }
                }

                // Downward wind-pressure compression mist sweeping water surface right before impact
                if (eu >= 0.48 && eu < 0.55) {
                    const wPre = (eu - 0.48) / 0.07
                    const preSpan = Math.round((6 + wPre * 18) * scale)
                    for (const sgn of [-1, 1] as const) {
                        blendGlobalPx(impactX + sgn * preSpan, waterY - 1, P.foamLight, (1 - wPre * 0.3) * 0.85)
                        blendGlobalPx(impactX + sgn * (preSpan - 2), waterY - 2, P.bubbleShine, 0.72)
                    }
                }

                // Blazing diagonal cleavage tear cutting straight through Kraken into the ocean
                if (eu >= 0.52) {
                    const tearFade = Math.max(0, 1 - (eu - 0.52) / 0.16)
                    const topSlashX = headX - attackDir * Math.round(16 * scale)
                    const topSlashY = Math.max(8, waterY - Math.round(31 * scale))
                    const steps = 30
                    for (let k = 0; k <= steps; k++) {
                        const f = k / steps
                        const sx = Math.round(topSlashX + (impactX - topSlashX) * f)
                        const sy = Math.round(topSlashY + (waterY + 3 - topSlashY) * f)
                        blendGlobalPx(sx, sy, P_GATE.goldWhite, tearFade)
                        blendGlobalPx(sx + attackDir, sy, C.auraCore, tearFade * 0.90)
                        blendGlobalPx(sx - attackDir, sy, C.auraVoid, tearFade * 0.78)
                        if ((k & 3) === 0 && f > 0.25) {
                            blendGlobalPx(sx + attackDir * 2, sy - 1, P_GATE.crimsonBright, tearFade * 0.65)
                        }
                    }
                }
            }

            // Phase 3 (0.54..0.92): Cataclysmic Kraken Cleave, Sky-Splitting Pillar, Shockwaves & Ocean-Splitting Splash!
            if (eu >= 0.54 && eu < 0.92) {
                const spU = (eu - 0.54) / 0.38
                const cleaveY = Math.max(16, waterY - Math.round(13 * scale))

                // 0. Instant Sky-Splitting Vertical Void-Crimson Impact Pillar at Impact Zone (0.54..0.64)
                if (eu < 0.64) {
                    const pU = (eu - 0.54) / 0.10
                    const pFade = (1 - Math.pow(pU, 1.4)) * 0.96
                    const pH = Math.round((34 - pU * 8) * scale)
                    const halfW = pU < 0.35 ? 2 : 1
                    for (let py = 0; py <= pH; py++) {
                        const yf = py / Math.max(1, pH)
                        for (let px = -halfW; px <= halfW; px++) {
                            const col =
                                px === 0
                                    ? pU < 0.45
                                        ? C.auraBlaze
                                        : C.auraCore
                                    : Math.abs(px) === 1
                                      ? C.auraBright
                                      : C.auraVoid
                            blendGlobalPx(impactX + px, waterY - py, col, pFade * (1 - yf * 0.55))
                        }
                    }
                }

                // A. Kraken Mantle Primary Impact Flash + Burning Wound + Delayed Abyssal Detonation & Crimson Ink Spurts
                if (spU < 0.64) {
                    const kBurstU = spU / 0.64
                    drawClashBurst(headX, cleaveY, Math.min(0.99, kBurstU * 1.15), 29 * scale, 4.4, 0.98)
                    if (kBurstU < 0.40) {
                        drawHitStar(headX, cleaveY, 17 * scale, C.auraBlaze, C.auraCore, 1 - kBurstU / 0.40)
                    }
                    // Secondary delayed mantle rupture along Kraken wound (eu=0.58..0.72)
                    if (eu >= 0.58 && eu < 0.74) {
                        const rupU = (eu - 0.58) / 0.16
                        drawClashBurst(headX + attackDir * 3 * scale, cleaveY + 2, rupU, 22 * scale, 6.7, 0.96)
                        if (rupU < 0.45) {
                            drawHitStar(headX + attackDir * 3 * scale, cleaveY + 2, 12 * scale, P_GATE.crimsonBright, C.auraBlaze, 1 - rupU / 0.45)
                        }
                    }
                    // Wide jagged crimson-gold scythe cleave gash across Kraken's mantle
                    const scarFade = (1 - kBurstU) * 0.98
                    for (let f = -9; f <= 9; f++) {
                        const sx = headX + Math.round(f * 1.15 * scale)
                        const sy = cleaveY + Math.round(f * 0.68 * attackDir * scale)
                        blendGlobalPx(sx, sy, Math.abs(f) <= 3 ? P_GATE.goldWhite : C.auraCore, scarFade)
                        blendGlobalPx(sx, sy + 1, P_GATE.crimsonBright, scarFade * 0.88)
                        blendGlobalPx(sx, sy - 1, P.outline, scarFade * 0.65)
                    }
                    // 18 Abyssal crimson ink & molten ember spurts erupting off Kraken's mantle & severed limbs
                    const inkT = kBurstU * 1.15
                    for (let d = 0; d < 18; d++) {
                        const a = -Math.PI * 0.95 + (d / 17) * Math.PI * 0.90
                        const spd = (12 + (d % 4) * 5) * scale
                        const ix = Math.round(headX + Math.cos(a) * spd * inkT)
                        const iy = Math.round(cleaveY - Math.abs(Math.sin(a)) * spd * inkT + 22 * scale * inkT * inkT)
                        if (iy <= waterY + 2) {
                            const inkCol = d % 3 === 0 ? P_GATE.goldWhite : d % 2 === 0 ? P.eyeGlow : P.chitinDark
                            blendGlobalPx(ix, iy, inkCol, scarFade * 0.95)
                        }
                    }
                }

                // B. Impact Shockwave, Hit-Star, Sky-to-Sea Lightning & Expanding Horizon Sea-Rings
                if (spU < 0.74) {
                    const wBurstU = spU / 0.74
                    drawClashBurst(impactX, waterY, wBurstU, 34 * scale, 8.2, 0.98)
                    if (wBurstU < 0.36) {
                        drawHitStar(impactX, waterY - 1, 19 * scale, C.auraBlaze, P.bubbleShine, 1 - wBurstU / 0.36)
                    }
                    if (wBurstU < 0.68) {
                        const lAlpha = (1 - wBurstU / 0.68) * 0.94
                        drawClashLightning(fx, fy - 4, impactX, waterY, 7.3, P_GATE.goldWhite, C.auraCore, lAlpha, 3.4)
                        drawClashLightning(impactX - 20 * scale, 10, impactX, waterY, 13.7, P.bubbleShine, C.auraBright, lAlpha * 0.90, 3.8)
                        drawClashLightning(impactX + 18 * scale, 12, impactX, waterY, 19.1, P_GATE.goldWhite, P_GATE.crimsonBright, lAlpha * 0.80, 3.4)
                    }
                    // Expanding horizontal shockwave wavefronts racing across the ocean surface
                    const waveR1 = (6 + easeOutCubic(wBurstU) * 38) * scale
                    const waveR2 = (3 + easeOutCubic(Math.max(0, wBurstU - 0.12) / 0.88) * 28) * scale
                    const waveAlpha = (1 - Math.pow(wBurstU, 1.35)) * 0.95
                    for (const sgn of [-1, 1] as const) {
                        const wx1 = Math.round(impactX + sgn * waveR1)
                        blendGlobalPx(wx1, waterY - 1, P.bubbleShine, waveAlpha)
                        blendGlobalPx(wx1 - sgn, waterY - 2, C.auraCore, waveAlpha * 0.82)
                        blendGlobalPx(wx1, waterY, P.foamLight, waveAlpha * 0.90)
                        if (wBurstU > 0.12) {
                            const wx2 = Math.round(impactX + sgn * waveR2)
                            blendGlobalPx(wx2, waterY - 1, C.auraBlaze, waveAlpha * 0.86)
                            blendGlobalPx(wx2 - sgn, waterY, C.auraBright, waveAlpha * 0.72)
                        }
                    }
                    // Crimson boiling sea-steam & fiery scythe sparks hissing out of the sea crater
                    for (let h = 0; h < 16; h++) {
                        const hp = (wBurstU * 1.4 + h * 0.09) % 1
                        const hx = Math.round(impactX + Math.sin(h * 2.1 + hp * 5.0) * (9 + hp * 7) * scale)
                        const hy = Math.round(waterY - hp * (16 + (h % 4) * 4) * scale)
                        blendGlobalPx(hx, hy, h % 3 === 0 ? C.auraBlaze : h % 2 === 0 ? C.auraBright : P.foamLight, (1 - hp) * (1 - wBurstU * 0.5) * 0.88)
                    }
                }

                // C. Deep Parted V-Shaped Sea Trench Cavity at Waterline (the ocean splits wide!)
                if (spU < 0.80) {
                    const cPhase = spU / 0.80
                    const cHalf = Math.max(4, Math.round((5 + Math.sin(Math.min(1, cPhase * 1.32) * Math.PI) * 18) * scale))
                    const cDepth = Math.max(1, Math.round((1 - cPhase) * 5.2 * scale))
                    const cAlpha = (1 - Math.pow(cPhase, 1.35)) * 0.98
                    for (let dx = -cHalf; dx <= cHalf; dx++) {
                        const wallF = 1 - Math.abs(dx) / Math.max(1, cHalf)
                        const dip = Math.round(wallF * cDepth)
                        const px = impactX + dx
                        for (let dy = 0; dy <= dip; dy++) {
                            const py = waterY + dy
                            if (dy === dip) {
                                blendGlobalPx(px, py, wallF < 0.40 ? P.bubbleShine : P.foamLight, cAlpha)
                            } else {
                                blendGlobalPx(px, py, P.outline, cAlpha * 0.90)
                            }
                        }
                    }
                }

                // D. Towering Twin Winged Tidal Sea-Wall Plumes + Central Impact Geyser + Outer Shock Splash Ring
                if (spU < 0.92) {
                    const wPhase = spU / 0.92
                    const plumeArc = Math.sin(Math.pow(wPhase, 0.50) * Math.PI)
                    const plumeAlpha = (wPhase < 0.12 ? wPhase / 0.12 : 1 - Math.pow((wPhase - 0.12) / 0.88, 1.25)) * 0.98
                    const peakH = Math.max(3, Math.round(plumeArc * 28 * scale))

                    // Central pressurized geyser spire bursting high into sky
                    if (wPhase < 0.58) {
                        const cArc = Math.sin((wPhase / 0.58) * Math.PI)
                        const cH = Math.max(2, Math.round(cArc * 24 * scale))
                        for (let cy = 1; cy <= cH; cy++) {
                            const yf = cy / Math.max(1, cH)
                            const spread = Math.max(1, Math.round((1 - yf * 0.65) * 3.8 * scale))
                            for (let sx = -spread; sx <= spread; sx++) {
                                const col =
                                    yf > 0.78
                                        ? wPhase < 0.24
                                            ? P_GATE.goldWhite
                                            : P.bubbleShine
                                        : Math.abs(sx) === spread
                                          ? P.foamLight
                                          : P.foamMid
                                blendGlobalPx(impactX + sx, waterY - cy, col, plumeAlpha * (1 - yf * 0.18))
                            }
                        }
                    }

                    // Left & Right Curling Winged Sea-Wall Plumes flaring outward from the parted crater
                    const baseSplit = (4.0 + easeOutCubic(wPhase) * 17.5) * scale
                    for (const sgn of [-1, 1] as const) {
                        for (let k = 0; k < 12; k++) {
                            const kf = k / 11
                            const colH = Math.max(2, Math.round(peakH * (1 - kf * 0.54) * (0.86 + 0.14 * Math.sin(k * 2.1 + t * 18))))
                            const baseColX = impactX + sgn * (baseSplit + k * 1.45 * scale)
                            for (let cy = 0; cy <= colH; cy++) {
                                const yf = cy / Math.max(1, colH)
                                const curlOut = sgn * Math.pow(yf, 1.50) * 7.5 * scale
                                const px = Math.round(baseColX + curlOut)
                                const py = waterY - cy
                                const isCrest = cy >= colH - 1 || (yf > 0.74 && k <= 3)
                                const isInnerFoam = k <= 3 || (cy & 1) === 0
                                const col = isCrest
                                    ? wPhase < 0.20 && k <= 1
                                        ? P_GATE.goldWhite
                                        : P.bubbleShine
                                    : isInnerFoam
                                      ? yf > 0.45
                                          ? P.foamLight
                                          : P.foamMid
                                      : cy <= 2
                                        ? P.reflDark
                                        : P.foamDark
                                blendGlobalPx(px, py, col, plumeAlpha * (1 - kf * 0.20) * (1 - yf * 0.12))
                            }
                        }
                    }

                    // Secondary outer splash ring rising cleanly outside the main sea-walls
                    if (wPhase >= 0.14 && wPhase < 0.85) {
                        const secU = (wPhase - 0.14) / 0.71
                        const secH = Math.max(1, Math.round(Math.sin(secU * Math.PI) * 11 * scale))
                        const secOff = (22 + secU * 14) * scale
                        for (const sgn of [-1, 1] as const) {
                            for (let cy = 0; cy <= secH; cy++) {
                                const yf = cy / Math.max(1, secH)
                                const col = yf > 0.72 ? P.bubbleShine : yf > 0.35 ? P.foamLight : P.foamMid
                                blendGlobalPx(Math.round(impactX + sgn * (secOff + yf * 3 * scale)), waterY - cy, col, (1 - secU) * 0.86)
                            }
                        }
                    }
                }

                // Recall pull-out suction spray geyser when scythe rips free of the sea at eu=0.64..0.73
                if (eu >= 0.64 && eu < 0.73) {
                    const pullU = (eu - 0.64) / 0.09
                    const pullH = Math.max(2, Math.round(Math.sin(pullU * Math.PI) * 15 * scale))
                    const pullFade = (1 - pullU) * 0.92
                    for (let cy = 1; cy <= pullH; cy++) {
                        const yf = cy / Math.max(1, pullH)
                        blendGlobalPx(impactX + Math.round(Math.sin(cy * 0.9 + t * 24) * 1.2), waterY - cy, yf > 0.65 ? P.bubbleShine : P.foamLight, pullFade)
                        blendGlobalPx(impactX - 1, waterY - cy, P.foamMid, pullFade * 0.7)
                    }
                }

                // E. 42 Ballistic Water Droplets & Heavy Foam Chunks Arcing Through Sky + Splash-Back Re-Entry Rings
                const dropT = spU * 1.32
                const grav = 58 * scale
                for (let d = 0; d < 42; d++) {
                    const speedMul = 0.58 + ((d * 5) % 9) * 0.11
                    const ang = -Math.PI * 0.92 + (d / 41) * Math.PI * 0.84
                    const vx = Math.cos(ang) * (17 + (d % 5) * 5.2) * scale * speedMul
                    const vy0 = Math.abs(Math.sin(ang)) * (26 + ((d * 3) % 6) * 5.2) * scale * speedMul
                    const dxPos = vx * dropT
                    const dyPos = vy0 * dropT - 0.5 * grav * dropT * dropT
                    const px = Math.round(impactX + dxPos)
                    const dFade = Math.max(0, 1 - spU * 0.90) * 0.96
                    if (dyPos < -0.5) {
                        // Mini splash-back crown where heavy droplets hit the water surface
                        if (dyPos > -4.5 && (d & 1) === 0) {
                            blendGlobalPx(px - 1, waterY - 1, P.foamLight, dFade * 0.75)
                            blendGlobalPx(px + 1, waterY - 1, P.bubbleShine, dFade * 0.75)
                        }
                        continue
                    }
                    const py = Math.round(waterY - dyPos)
                    const col = d % 4 === 0 ? P.bubbleShine : d % 3 === 0 ? P.wetHighlight : d % 2 === 0 ? P.foamLight : P.foamMid
                    blendGlobalPx(px, py, col, dFade)
                    const curVy = vy0 - grav * dropT
                    const tailX = Math.round(px - Math.sign(vx) * (Math.abs(vx) > 7 ? 1 : 0))
                    const tailY = Math.round(py + Math.sign(curVy))
                    if (tailY <= waterY + 1) {
                        blendGlobalPx(tailX, tailY, P.foamDark, dFade * 0.65)
                    }
                }

                // F. Double Fast Racing Horizontal Tidal Shockwave Crests Left & Right Across Water Surface
                const waveSpan = Math.round(easeOutCubic(spU) * 76 * scale)
                const waveAlpha = (1 - spU) * 0.96
                const crestH = Math.max(2, Math.round(Math.sin(Math.min(1, spU * 1.3) * Math.PI) * 6.5 * scale))
                for (const sgn of [-1, 1] as const) {
                    for (let k = 0; k < 10; k++) {
                        const wx = impactX + sgn * Math.max(2, waveSpan - k * 2)
                        blendGlobalPx(wx, waterY, k <= 1 ? P.bubbleShine : P.foamLight, waveAlpha)
                        blendGlobalPx(wx, waterY + 1, P.reflDark, waveAlpha * 0.78)
                        if (k < 5) {
                            const ch = Math.max(1, crestH - k)
                            for (let cy = 1; cy <= ch; cy++) {
                                blendGlobalPx(
                                    wx,
                                    waterY - cy,
                                    cy === ch ? P.bubbleShine : P.foamMid,
                                    waveAlpha * (1 - cy / (ch + 2))
                                )
                            }
                        }
                    }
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
    const isExitingBlood =
        !scene.isDay &&
        !scene.isBlood &&
        life.bloodExitActive &&
        life.bloodExitScene !== null &&
        life.bloodExitScene.rows === rows &&
        life.bloodExitScene.artW === artW
    const exitU = isExitingBlood ? Math.max(0, Math.min(1, life.bloodExitAge / Math.max(0.5, life.bloodExitDur))) : 1
    const waveFront = isTransitioning ? ((transU - 0.14) / 0.72) * 1.24 : 2.0
    const waveFront2 = isTransitioning ? ((transU - 0.28) / 0.64) * 1.18 : 2.0
    const globalFade = isTransitioning ? transU * transU * (3 - 2 * transU) * 0.72 : 1.0
    const coolWave = isExitingBlood ? ((exitU - 0.14) / 0.72) * 1.24 : 2.0
    const coolWave2 = isExitingBlood ? ((exitU - 0.28) / 0.64) * 1.18 : 2.0
    const coolGlobalFade = isExitingBlood ? exitU * exitU * (3 - 2 * exitU) * 0.78 : 1.0
    const cTidePeak = pack("#FFE4E6")
    const cCoolPeak = pack("#E0F2FE")
    const cCoolFoam = pack("#7DD3FC")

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
            const nd = isTransitioning || isExitingBlood ? Math.hypot(x - mx, (y - my) * 1.12) / maxTransDist : 0
            const diff = isTransitioning ? waveFront - nd : isExitingBlood ? coolWave - nd : 1
            if ((isTransitioning || isExitingBlood) && Math.abs(diff) < 0.095) {
                s += Math.sin((diff / 0.095) * Math.PI) * 2.1 * (0.45 + 0.55 * depth)
            }
            let sx = x - Math.round(s)
            if (sx < 0) sx = 0
            else if (sx >= artW) sx = artW - 1
            if (isTransitioning && nightSrc) {
                const diff2 = waveFront2 - nd
                const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
                const smoothBand = band * band * (3 - 2 * band)
                const bv = BAYER[(x & 1) + ((y & 1) << 1)]
                const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - bv) * 0.20))
                const alpha = Math.max(globalFade * 0.44, dithered)
                const nPx = nightSrc[ro + sx]
                const bPx = src[ro + sx]
                let col = alpha >= 0.99 ? bPx : alpha <= 0.01 ? nPx : mixPacked(nPx, bPx, alpha)
                if (Math.abs(diff) < 0.018 && hash(x, y, Math.floor(t * 20) + 7) < 0.55) {
                    const edgeCol = Math.abs(diff) < 0.007 ? cTidePeak : ((x ^ r) & 1) === 0 ? cRing : cRingIn
                    col = mixPacked(col, edgeCol, 0.84)
                } else if (Math.abs(diff2) < 0.014 && hash(x, y, Math.floor(t * 16) + 29) < 0.40) {
                    col = mixPacked(col, cRingIn, 0.62)
                }
                out[ro + x] = col
            } else if (isExitingBlood && life.bloodExitScene) {
                const diff2 = coolWave2 - nd
                const band = Math.max(0, Math.min(1, (diff + 0.14) / 0.28))
                const smoothBand = band * band * (3 - 2 * band)
                const bv = BAYER[(x & 1) + ((y & 1) << 1)]
                const dithered = band <= 0 ? 0 : band >= 1 ? 1 : Math.max(0, Math.min(1, smoothBand * 0.85 + (0.5 - bv) * 0.20))
                const nightAlpha = Math.max(coolGlobalFade * 0.44, dithered)
                const bPx = life.bloodExitScene.src[ro + sx]
                const nPx = src[ro + sx]
                let col = nightAlpha >= 0.99 ? nPx : nightAlpha <= 0.01 ? bPx : mixPacked(bPx, nPx, nightAlpha)
                if (Math.abs(diff) < 0.018 && hash(x, y, Math.floor(t * 20) + 11) < 0.58) {
                    const edgeCol = Math.abs(diff) < 0.007 ? cCoolPeak : ((x ^ r) & 1) === 0 ? cCoolFoam : cRingIn
                    col = mixPacked(col, edgeCol, 0.85)
                } else if (Math.abs(diff2) < 0.014 && hash(x, y, Math.floor(t * 16) + 37) < 0.42) {
                    col = mixPacked(col, cRingIn, 0.62)
                }
                out[ro + x] = col
            } else {
                out[ro + x] = src[ro + sx]
            }
        }
    }
    if (scene.isDay) {
        drawDayFisherman(scene, t, adv, life)
    } else if (scene.isBlood || (isExitingBlood && exitU < 0.58)) {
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

        const abRedCanvas = document.createElement("canvas")
        const abRedCtx = abRedCanvas.getContext("2d")
        const abCyanCanvas = document.createElement("canvas")
        const abCyanCtx = abCyanCanvas.getContext("2d")
        const hdScytheCanvas = document.createElement("canvas")
        const hdScytheCtx = hdScytheCanvas.getContext("2d")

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
            krakenMode: initIsBlood && !initSkipBlood ? "lurk" : "peek",
            krakenAge: initIsBlood && !initSkipBlood ? 2.0 : 0,
            krakenDur: KRAKEN_SEQUENCE[0].dur,
            krakenCycleIdx: initIsBlood && !initSkipBlood ? KRAKEN_SEQUENCE.length - 1 : 0,
            krakenNormX: 0.72,
            krakenTargetX: 0.36,
            krakenNormY: 0.55,
            krakenTargetY: 0.45,
            krakenDir: -1,
            krakenClickBoost: 0,
            krakenPose: createInitialKrakenPose(),
            krakenBubbles: [],
            krakenBubblePulseIn: 0.35,
            krakenSmoke: [],
            flyerPhase: initIsBlood && !initSkipBlood ? "absent" : "enter",
            flyerAge: 0,
            flyerDur: 3.4,
            flyerX: -1,
            flyerY: 42,
            flyerPrevX: -1,
            flyerPrevY: 42,
            flyerVx: 0,
            flyerYaw: 0,
            flyerYawVel: 0,
            flyerStartX: -1,
            flyerStartY: 42,
            flyerTargetX: -1,
            flyerTargetY: 42,
            flyerDir: 1,
            flyerMoveDir: 1,
            flyerStep: 0,
            cloakTrail: -2.8,
            cloakTrailVel: 0,
            cloakLift: 0,
            cloakLiftVel: 0,
            flyerTrail: [],
            flyerTrailAcc: 0,
            encounterActive: false,
            encounterKind: "tentacle_snare",
            lastEncounterKind: null,
            encounterAge: 0,
            encounterDur: 8.4,
            encounterCooldown: 7.5,
            encounterOriginX: 0,
            encounterOriginY: 0,
            encounterDashDir: 1,
            encounterRetreatBubbleDone: false,
            encounterImpactDone: false,
            encounterDodgeStage: 0,
            encounterSmokeAcc: 0,
            warpBlinks: [],
            screenShakeAmp: 0,
            moonPhase: 0,
            moonPhaseTarget: 0,
            bloodTransAge: 0,
            bloodTransDur: 4.2,
            bloodTransDone: !initIsBlood || initSkipBlood,
            bloodTransBubbleAt55: false,
            bloodTransAwakened: initIsBlood && initSkipBlood,
            bloodExitActive: false,
            bloodExitAge: 0,
            bloodExitDur: 3.8,
            bloodExitScene: null,
            ptrY: 0.5,
            constellationGlow: [0, 0, 0],
            bioRipples: [],
            boatNormX: 0.24,
            boatDir: 1,
            shipBobOffset: 0,
            shipBobVel: 0,
            shipRoll: 0,
            shipRollVel: 0,
            shipAnimMode: "cruise",
            shipAnimAge: 0,
            shipAnimDur: 7.5,
            shipSpeedMul: 1,
            shipRecoilFlash: 0,
            shipShots: [],
            shipWisps: [],
            nightEncounterActive: false,
            nightEncounterKind: "broadside_clash",
            lastNightEncounterKind: null,
            nightEncounterAge: 0,
            nightEncounterDur: 8.4,
            nightEncounterCooldown: 14.0,
            nightEncounterImpactDone: false,
            nightEncounterShotMask: 0,
            shipPresence: "entering",
            shipPresenceAge: 0,
            shipPresenceDur: 3.8,
            shipAbsentIn: 10.0,
            whaleMove: "abyssal_prowl",
            lastWhaleMove: null,
            whalePhase: "submerged",
            whaleAge: 0,
            whaleDur: 2.5,
            whaleNextIn: 8.5,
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
                        skyLife.encounterDodgeStage = 0
                        skyLife.warpBlinks = []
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
                    skyLife.krakenClickBoost = 1.15
                    const nextAttack: KrakenMode =
                        skyLife.krakenMode === "slam"
                            ? "roar"
                            : skyLife.krakenMode === "roar"
                              ? "rise"
                              : "slam"
                    skyLife.krakenMode = nextAttack
                    skyLife.krakenCycleIdx = nextAttack === "slam" ? 6 : nextAttack === "roar" ? 4 : 7
                    skyLife.krakenAge = 0
                    skyLife.krakenDur = nextAttack === "slam" ? 4.0 : nextAttack === "roar" ? 4.8 : 6.0
                    spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, true)
                } else if (!scene.isBlood) {
                    const { shipScale, shipX: sxHit, shipY: syHit } = getShipMetrics(
                        scene.artW,
                        scene.artH,
                        scene.waterTop,
                        skyLife.boatNormX
                    )
                    const hitShip =
                        skyLife.shipPresence === "present" &&
                        Math.abs(cx - sxHit) <= Math.max(16, 23 * shipScale) &&
                        cy >= syHit - 37 * shipScale &&
                        cy <= syHit + 6 * shipScale
                    if (hitShip) {
                        startNightShipEncounter(skyLife, scene)
                        return
                    }
                    if (cy >= scene.waterTop) {
                        const clickNormY = (cy - scene.waterTop) / Math.max(1, scene.rows)
                        if (skyLife.shipPresence === "absent" && clickNormY < 0.44) {
                            // Clicking upper moonlit water while the ghost ship is vanished summons it back out of eerie mist!
                            skyLife.boatNormX = Math.max(0.20, Math.min(0.80, rx))
                            skyLife.boatDir = rx < 0.5 ? 1 : -1
                            skyLife.shipPresence = "entering"
                            skyLife.shipPresenceAge = 0
                            skyLife.shipPresenceDur = 3.8
                            skyLife.shipAnimMode = "cruise"
                            skyLife.shipAnimAge = 0
                            skyLife.shipAnimDur = 7.5
                            skyLife.shipBobOffset = 0
                            skyLife.shipRoll = 0
                            const { shipX: mShipX, shipY: mShipY } = getShipMetrics(
                                scene.artW,
                                scene.artH,
                                scene.waterTop,
                                skyLife.boatNormX
                            )
                            if (skyLife.bioRipples.length < 8) {
                                skyLife.bioRipples.push({
                                    x: mShipX,
                                    y: mShipY,
                                    age: 0,
                                    life: 1.7,
                                    maxR: Math.max(18, Math.round(scene.artW * 0.20)),
                                })
                            }
                            return
                        }
                        // Clicking the Night Pixel sea triggers expanding bioluminescent ripples & summons a varied Leviathan move!
                        if (skyLife.nightEncounterActive) {
                            skyLife.nightEncounterActive = false
                            skyLife.nightEncounterCooldown = 22.0
                            skyLife.screenShakeAmp = 0
                        }
                        if (skyLife.bioRipples.length < 8) {
                            skyLife.bioRipples.push({
                                x: cx,
                                y: cy,
                                age: 0,
                                life: 1.6,
                                maxR: Math.max(14, Math.round(scene.artW * 0.16)),
                            })
                        }
                        const clickCycle: ReadonlyArray<WhaleMove> = ["abyssal_prowl", "lance_rise", "tail_slap", "breach_leap"]
                        const nextMoveIdx = (clickCycle.indexOf(skyLife.whaleMove) + 1) % clickCycle.length
                        const chosenMove = clickCycle[nextMoveIdx]
                        skyLife.whaleMove = chosenMove
                        skyLife.lastWhaleMove = chosenMove
                        skyLife.whaleNormX = Math.max(0.12, Math.min(0.88, rx))
                        skyLife.whaleNormY = Math.max(0.14, Math.min(0.82, clickNormY))
                        skyLife.whaleDir = rx < 0.5 ? 1 : -1
                        skyLife.whalePhase = chosenMove === "breach_leap" ? "breach" : "spout"
                        skyLife.whaleAge = 0
                        skyLife.whaleDur =
                            chosenMove === "breach_leap"
                                ? 2.5
                                : chosenMove === "abyssal_prowl"
                                  ? 4.6
                                  : chosenMove === "lance_rise"
                                    ? 4.8
                                    : 3.8
                        return
                    }
                    spawnMeteor(cx, Math.min(scene.hzTop * 0.45, cy), true)
                    if (scene.constellationAnchors.length > 0) {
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
                        const hitFigure =
                            !skyLife.encounterActive &&
                            skyLife.flyerPhase !== "absent" &&
                            skyLife.flyerPhase !== "enter" &&
                            skyLife.flyerPhase !== "exit" &&
                            Math.hypot(cx - skyLife.flyerX, cy - skyLife.flyerY) <= 18
                        if (hitFigure) {
                            startKrakenFigureEncounter(skyLife, scene)
                            return
                        }
                        if (skyLife.encounterActive) {
                            skyLife.encounterActive = false
                            skyLife.encounterCooldown = 14.0
                            skyLife.encounterDodgeStage = 0
                            skyLife.warpBlinks = []
                            skyLife.screenShakeAmp = 0
                        }
                        if (skyLife.flyerPhase === "absent") {
                            // Tear open a dimensional rift right in the clicked sky and step out of it
                            const rxPos = Math.max(26, Math.min(scene.artW - 26, cx))
                            const ryPos = Math.max(24, Math.min(scene.hzTop - 22, cy))
                            const enterDir: 1 | -1 = rx < 0.5 ? 1 : -1
                            skyLife.flyerPhase = "enter"
                            skyLife.flyerAge = 0
                            skyLife.flyerDur = 3.2
                            skyLife.flyerStartX = rxPos
                            skyLife.flyerStartY = ryPos
                            skyLife.flyerX = rxPos
                            skyLife.flyerY = ryPos
                            skyLife.flyerTargetX = Math.max(26, Math.min(scene.artW - 26, rxPos + enterDir * 6))
                            skyLife.flyerTargetY = ryPos
                            skyLife.flyerDir = enterDir
                            skyLife.flyerStep = 0
                            resetFlyerCloak(skyLife)
                        } else if (skyLife.flyerPhase !== "exit" && skyLife.flyerPhase !== "enter") {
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
        let isInViewport = false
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
            const prevScene = scene
            if (!scene || scene.sig !== sig) {
                scene = bakeScene(art, actx, artW, artH, cell, live, adv, sig)
            }

            // Cancel Blood Moon exit transition smoothly if dimensions changed mid-transition
            if (
                skyLife.bloodExitActive &&
                (!skyLife.bloodExitScene ||
                    skyLife.bloodExitScene.artW !== scene.artW ||
                    skyLife.bloodExitScene.artH !== scene.artH)
            ) {
                skyLife.bloodExitActive = false
                skyLife.bloodExitScene = null
                skyLife.flyerPhase = "absent"
            }

            // Update sky life state (shooting stars + aurora/whales/lantern boat in night mode, Kraken in blood moon, birds + fisherman in day)
            if (skyLife.isDay !== scene.isDay || skyLife.isBlood !== scene.isBlood) {
                const isExitingBloodToNight =
                    !scene.isDay &&
                    skyLife.isBlood &&
                    !scene.isBlood &&
                    prevScene !== null &&
                    !prevScene.isDay &&
                    prevScene.isBlood &&
                    prevScene.artW === scene.artW &&
                    prevScene.artH === scene.artH

                skyLife.isDay = scene.isDay
                skyLife.isBlood = scene.isBlood
                skyLife.meteors = []
                skyLife.birds = scene.isDay ? seedDayBirds(scene.artW, scene.hzTop) : []
                skyLife.bioRipples = []
                skyLife.whaleMove = "abyssal_prowl"
                skyLife.lastWhaleMove = null
                skyLife.whalePhase = "submerged"
                skyLife.whaleAge = 0
                skyLife.whaleNextIn = isExitingBloodToNight ? 11.0 : 8.5
                skyLife.constellationGlow = [0, 0, 0]
                skyLife.nextMeteorIn = 1.2
                skyLife.nextCatchIn = 5.0
                skyLife.catchAge = -1
                skyLife.encounterActive = false
                skyLife.encounterKind = "tentacle_snare"
                skyLife.lastEncounterKind = null
                skyLife.encounterAge = 0
                skyLife.encounterDur = 8.4
                skyLife.encounterCooldown = 7.5
                skyLife.encounterOriginX = 0
                skyLife.encounterOriginY = 0
                skyLife.encounterDashDir = 1
                skyLife.encounterRetreatBubbleDone = false
                skyLife.encounterImpactDone = false
                skyLife.encounterDodgeStage = 0
                skyLife.encounterSmokeAcc = 0
                skyLife.warpBlinks = []
                skyLife.screenShakeAmp = 0
                skyLife.shipBobOffset = 0
                skyLife.shipBobVel = 0
                skyLife.shipRoll = 0
                skyLife.shipRollVel = 0
                skyLife.shipAnimMode = "cruise"
                skyLife.shipAnimAge = 0
                skyLife.shipAnimDur = 7.5
                skyLife.shipSpeedMul = 1
                skyLife.shipRecoilFlash = 0
                skyLife.shipShots = []
                skyLife.shipWisps = []
                skyLife.shipPresence = "entering"
                skyLife.shipPresenceAge = 0
                skyLife.shipPresenceDur = 3.8
                skyLife.shipAbsentIn = 10.0
                skyLife.nightEncounterActive = false
                skyLife.nightEncounterKind = "broadside_clash"
                skyLife.lastNightEncounterKind = null
                skyLife.nightEncounterAge = 0
                skyLife.nightEncounterDur = 8.4
                skyLife.nightEncounterCooldown = isExitingBloodToNight ? 18.0 : 14.0
                skyLife.nightEncounterImpactDone = false
                skyLife.nightEncounterShotMask = 0

                const shouldSkipBlood = Boolean(live.skipBloodTransition)
                skyLife.bloodTransAge = 0
                skyLife.bloodTransDur = 4.2
                skyLife.bloodTransDone = !scene.isBlood || shouldSkipBlood
                skyLife.bloodTransBubbleAt55 = false
                skyLife.bloodTransAwakened = scene.isBlood && shouldSkipBlood

                if (isExitingBloodToNight) {
                    skyLife.bloodExitActive = true
                    skyLife.bloodExitAge = 0
                    skyLife.bloodExitDur = 3.8
                    skyLife.bloodExitScene = prevScene
                    skyLife.boatNormX = 0.24
                    skyLife.boatDir = 1
                    spawnMeteor(scene.mx + scene.moonR * 0.9, Math.max(4, scene.my - scene.moonR * 0.5), true)
                } else {
                    skyLife.bloodExitActive = false
                    skyLife.bloodExitAge = 0
                    skyLife.bloodExitDur = 3.8
                    skyLife.bloodExitScene = null
                    skyLife.krakenMode = "peek"
                    skyLife.krakenAge = 0
                    skyLife.krakenDur = KRAKEN_SEQUENCE[0].dur
                    skyLife.krakenCycleIdx = 0
                    skyLife.krakenNormX = 0.72
                    skyLife.krakenTargetX = 0.34
                    skyLife.krakenNormY = 0.55
                    skyLife.krakenTargetY = 0.44
                    skyLife.krakenDir = -1
                    skyLife.krakenClickBoost = 0
                    skyLife.krakenPose = createInitialKrakenPose()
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
                    skyLife.flyerMoveDir = fDir
                    skyLife.flyerStep = 0
                    skyLife.moonPhase = 0
                    skyLife.moonPhaseTarget = 0
                    if (scene.isBlood && !shouldSkipBlood) {
                        // Hold Kraken & sky figure submerged until the Crimson Tide washes over sea & sky
                        skyLife.flyerPhase = "absent"
                        skyLife.flyerDur = 999
                        skyLife.krakenMode = "lurk"
                        skyLife.krakenAge = 2.0
                        skyLife.krakenDur = 5.2
                        skyLife.krakenCycleIdx = KRAKEN_SEQUENCE.length - 1
                    }
                    resetFlyerCloak(skyLife)
                }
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
                        const prevTu = Math.max(0, Math.min(1, skyLife.bloodTransAge / Math.max(0.5, skyLife.bloodTransDur)))
                        skyLife.bloodTransAge += realDt
                        const tu = Math.max(0, Math.min(1, skyLife.bloodTransAge / Math.max(0.5, skyLife.bloodTransDur)))

                        // Dual-pulse tremor on eclipse totality & crimson shockwave horizon impact
                        const totalityShake = tu >= 0.22 && tu < 0.42 ? 0.95 * Math.sin(((tu - 0.22) / 0.20) * Math.PI) : 0
                        const waveShake = tu >= 0.44 && tu < 0.64 ? 0.65 * Math.sin(((tu - 0.44) / 0.20) * Math.PI) : 0
                        skyLife.screenShakeAmp = Math.max(
                            Math.max(totalityShake, waveShake),
                            Math.max(0, skyLife.screenShakeAmp - realDt * 4)
                        )

                        // Crimson meteor streaks burst out across the sky on eclipse ignition & shockwave crest
                        if (prevTu < 0.24 && tu >= 0.24) {
                            spawnMeteor(scene.mx - scene.moonR * 1.1, Math.max(4, scene.my - scene.moonR * 0.4), true)
                            spawnMeteor(scene.mx + scene.moonR * 1.1, Math.max(4, scene.my + scene.moonR * 0.2), true)
                        }
                        if (prevTu < 0.48 && tu >= 0.48) {
                            spawnMeteor(scene.artW * 0.28, scene.hzTop * 0.16, true)
                        }

                        // Boiling abyssal Kraken warning bubbles surge before emergence completes
                        if (!skyLife.bloodTransBubbleAt55 && tu >= 0.54) {
                            skyLife.bloodTransBubbleAt55 = true
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 14, true)
                        }
                        for (let i = skyLife.krakenBubbles.length - 1; i >= 0; i--) {
                            const b = skyLife.krakenBubbles[i]
                            b.age += realDt
                            b.y -= b.vy * realDt
                            if (b.age >= b.life || b.y < scene.waterTop) {
                                skyLife.krakenBubbles.splice(i, 1)
                            }
                        }

                        if (skyLife.bloodTransAge >= skyLife.bloodTransDur) {
                            skyLife.bloodTransDone = true
                            skyLife.bloodTransAwakened = true
                            skyLife.screenShakeAmp = 0

                            // Only now that the Blood Moon is fully active, awaken both Kraken and Cloaked Figure!
                            skyLife.krakenMode = "peek"
                            skyLife.krakenAge = 0
                            skyLife.krakenDur = KRAKEN_SEQUENCE[0].dur
                            skyLife.krakenCycleIdx = 0
                            skyLife.krakenPose = createInitialKrakenPose()
                            skyLife.krakenSmoke = []
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 8, true)

                            const fDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1
                            const fStartX = scene.artW * (fDir === 1 ? 0.36 : 0.64)
                            const fStartY = Math.max(24, scene.hzTop * 0.42)
                            skyLife.flyerPhase = "enter"
                            skyLife.flyerAge = 0
                            skyLife.flyerDur = 3.5
                            skyLife.flyerX = fStartX
                            skyLife.flyerY = fStartY
                            skyLife.flyerStartX = fStartX
                            skyLife.flyerStartY = fStartY
                            skyLife.flyerTargetX = fStartX + fDir * 6
                            skyLife.flyerTargetY = fStartY
                            skyLife.flyerDir = fDir
                            skyLife.flyerMoveDir = fDir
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
                            skyLife.flyerX >= scene.artW * 0.16 &&
                            skyLife.flyerX <= scene.artW * 0.84
                        if (skyLife.encounterCooldown <= 0) {
                            if (flyerReady && Math.random() < 0.85) {
                                startKrakenFigureEncounter(skyLife, scene)
                            } else {
                                skyLife.encounterCooldown = 1.6
                            }
                        }
                    }

                    if (skyLife.encounterActive) {
                        const prevEu = Math.max(0, Math.min(1, skyLife.encounterAge / Math.max(0.5, skyLife.encounterDur)))
                        skyLife.encounterAge += realDt
                        const eu = Math.max(0, Math.min(1, skyLife.encounterAge / Math.max(0.5, skyLife.encounterDur)))
                        const ek = skyLife.encounterKind

                        if (ek === "abyssal_duel") {
                            // Kraken roar tremor + Whip 1 parry + Blink-Dodge shatter + 5-lance barrage impacts
                            const roarShake = eu >= 0.12 && eu < 0.30 ? 1.15 * Math.sin(((eu - 0.12) / 0.18) * Math.PI) : 0
                            const clashShake =
                                (eu >= 0.29 && eu < 0.35) || (eu >= 0.40 && eu < 0.46)
                                    ? 2.35
                                    : (eu >= 0.53 && eu < 0.57) ||
                                        (eu >= 0.59 && eu < 0.63) ||
                                        (eu >= 0.65 && eu < 0.69) ||
                                        (eu >= 0.71 && eu < 0.75) ||
                                        (eu >= 0.77 && eu < 0.82)
                                      ? 2.0
                                      : 0
                            skyLife.screenShakeAmp = Math.max(roarShake, clashShake, Math.max(0, skyLife.screenShakeAmp - realDt * 5.0))

                            if (prevEu < 0.18 && eu >= 0.18) {
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 12, true)
                            }
                            if ((prevEu < 0.30 && eu >= 0.30) || (prevEu < 0.42 && eu >= 0.42) || (prevEu < 0.55 && eu >= 0.55) || (prevEu < 0.73 && eu >= 0.73)) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 9, 18, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 8, true)
                            }

                            const originNorm = Math.max(0.14, Math.min(0.86, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            if (eu < 0.74) {
                                skyLife.krakenTargetX = originNorm
                                skyLife.krakenTargetY = 0.08
                            } else {
                                skyLife.krakenTargetX = originNorm >= 0.5 ? 0.22 : 0.78
                                skyLife.krakenTargetY = 0.58
                            }

                            const dashFarX = Math.max(
                                24,
                                Math.min(scene.artW - 24, skyLife.encounterOriginX + skyLife.encounterDashDir * Math.min(50, scene.artW * 0.29))
                            )
                            const dashMidX = Math.max(
                                24,
                                Math.min(scene.artW - 24, skyLife.encounterOriginX + skyLife.encounterDashDir * Math.min(26, scene.artW * 0.15))
                            )
                            const dashY = Math.max(15, skyLife.encounterOriginY - 4)
                            const bobEnv = Math.min(1, eu / 0.10) * Math.min(1, (1 - eu) / 0.12)
                            const tenseBob = Math.sin(t * 3.1) * 0.85 * bobEnv
                            if (eu < 0.21) {
                                skyLife.flyerX = skyLife.encounterOriginX
                                skyLife.flyerY = Math.max(14, skyLife.encounterOriginY + tenseBob)
                            } else if (eu < 0.34) {
                                // Dash 1: streak outward parrying Whip 1
                                const du = smoothstep01((eu - 0.21) / 0.13)
                                skyLife.flyerX = skyLife.encounterOriginX + (dashFarX - skyLife.encounterOriginX) * du
                                skyLife.flyerY = Math.max(
                                    14,
                                    skyLife.encounterOriginY + (dashY - skyLife.encounterOriginY) * du - Math.sin(du * Math.PI) * 5.5
                                )
                            } else if (eu < 0.375) {
                                skyLife.flyerX = dashFarX
                                skyLife.flyerY = Math.max(14, dashY + Math.sin(t * 3.4) * 0.55)
                            } else {
                                // Trigger Space-Time Blink-Dodge away from Volley 2 whips at eu >= 0.375!
                                if (skyLife.encounterDodgeStage === 0) {
                                    skyLife.encounterDodgeStage = 1
                                    skyLife.warpBlinks.push({
                                        fromX: skyLife.flyerX,
                                        fromY: skyLife.flyerY,
                                        toX: dashMidX,
                                        toY: dashY,
                                        yaw: skyLife.flyerYaw,
                                        cloakTrail: skyLife.cloakTrail,
                                        cloakLift: skyLife.cloakLift,
                                        dir: skyLife.flyerDir,
                                        age: 0,
                                        life: 0.90,
                                        shatterAt: Math.max(0.14, (0.42 - eu) * skyLife.encounterDur),
                                    })
                                    skyLife.flyerX = dashMidX
                                    skyLife.flyerY = dashY
                                    skyLife.flyerPrevX = dashMidX
                                    skyLife.flyerPrevY = dashY
                                    skyLife.flyerTrail = []
                                    skyLife.cloakLift = -3.4
                                    skyLife.cloakTrail = skyLife.encounterDashDir * 3.8
                                    skyLife.cloakLiftVel = -5.5
                                }
                                const castRise = eu >= 0.48 && eu < 0.82 ? Math.sin(((eu - 0.48) / 0.34) * Math.PI) * -3.0 : 0
                                skyLife.flyerX = dashMidX
                                skyLife.flyerY = Math.max(14, dashY + tenseBob + castRise)
                            }
                        } else if (ek === "kraken_ambush") {
                            // Twin Teleportation Dodge + Counter-Dive Crescent Sever!
                            const decoy1Crush = eu >= 0.27 && eu < 0.38 ? 2.4 * (1 - (eu - 0.27) / 0.11) : 0
                            const decoy2Crush = eu >= 0.46 && eu < 0.54 ? 2.2 * (1 - (eu - 0.46) / 0.08) : 0
                            const triumphRoar = eu >= 0.34 && eu < 0.48 ? 1.45 * Math.sin(((eu - 0.34) / 0.14) * Math.PI) : 0
                            const counterImpact = eu >= 0.59 && eu < 0.78 ? 3.2 * (1 - (eu - 0.59) / 0.19) : 0
                            skyLife.screenShakeAmp = Math.max(
                                decoy1Crush,
                                decoy2Crush,
                                triumphRoar,
                                counterImpact,
                                Math.max(0, skyLife.screenShakeAmp - realDt * 4.8)
                            )

                            if (!skyLife.encounterImpactDone && eu >= 0.28) {
                                skyLife.encounterImpactDone = true
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 14, true)
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, 16, true)
                            }
                            if (prevEu < 0.48 && eu >= 0.48) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 9, 15, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, true)
                            }
                            if (prevEu < 0.60 && eu >= 0.60) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 18, 22, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 16, true)
                            }

                            const originNorm = Math.max(0.14, Math.min(0.86, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            if (eu < 0.74) {
                                skyLife.krakenTargetX = originNorm
                                skyLife.krakenTargetY = 0.08
                            } else {
                                skyLife.krakenTargetX = originNorm >= 0.5 ? 0.22 : 0.78
                                skyLife.krakenTargetY = 0.62
                            }

                            const lowY = Math.min(scene.hzTop - 12, skyLife.encounterOriginY + 12)
                            const blinkFlankX = Math.max(
                                24,
                                Math.min(scene.artW - 24, skyLife.encounterOriginX + skyLife.encounterDashDir * Math.min(44, scene.artW * 0.25))
                            )
                            const blinkFlankY = Math.max(16, skyLife.encounterOriginY - 5)
                            const apexX = Math.max(
                                26,
                                Math.min(scene.artW - 26, skyLife.encounterOriginX + skyLife.encounterDashDir * Math.min(18, scene.artW * 0.10))
                            )
                            const apexY = Math.max(14, Math.min(scene.hzTop - 24, skyLife.encounterOriginY - 9))
                            const counterEndX = Math.max(
                                24,
                                Math.min(scene.artW - 24, skyLife.encounterOriginX - skyLife.encounterDashDir * Math.min(28, scene.artW * 0.16))
                            )
                            const { baseWaterY: kWaterY, scale: kScale } = getKrakenMetrics(
                                scene.artW,
                                scene.artH,
                                scene.waterTop,
                                skyLife.krakenNormX,
                                skyLife.krakenNormY
                            )
                            const slashPeakY = Math.max(18, Math.min(scene.hzTop - 12, kWaterY - Math.round(22 * kScale)))
                            const bobEnv = Math.min(1, (1 - eu) / 0.14)
                            if (eu < 0.235) {
                                const swoopU = smoothstep01(eu / 0.235)
                                skyLife.flyerX = skyLife.encounterOriginX
                                skyLife.flyerY = skyLife.encounterOriginY + (lowY - skyLife.encounterOriginY) * swoopU
                            } else if (eu < 0.445) {
                                // Blink-Dodge 1: vanish from Strike 1 ambush point to flank vantage, leaving glitching Decoy 1 to get crushed at eu=0.28!
                                if (skyLife.encounterDodgeStage === 0) {
                                    skyLife.encounterDodgeStage = 1
                                    skyLife.warpBlinks.push({
                                        fromX: skyLife.flyerX,
                                        fromY: skyLife.flyerY,
                                        toX: blinkFlankX,
                                        toY: blinkFlankY,
                                        yaw: skyLife.flyerYaw,
                                        cloakTrail: skyLife.cloakTrail,
                                        cloakLift: skyLife.cloakLift,
                                        dir: skyLife.flyerDir,
                                        age: 0,
                                        life: 0.95,
                                        shatterAt: Math.max(0.16, (0.28 - eu) * skyLife.encounterDur),
                                    })
                                    skyLife.flyerX = blinkFlankX
                                    skyLife.flyerY = blinkFlankY
                                    skyLife.flyerPrevX = blinkFlankX
                                    skyLife.flyerPrevY = blinkFlankY
                                    skyLife.flyerTrail = []
                                    skyLife.cloakLift = -3.4
                                    skyLife.cloakTrail = -skyLife.encounterDashDir * 3.8
                                    skyLife.cloakLiftVel = -5.5
                                }
                                skyLife.flyerX = blinkFlankX
                                skyLife.flyerY = Math.max(14, blinkFlankY + Math.sin(t * 4.2) * 0.7)
                            } else if (eu < 0.50) {
                                // Blink-Dodge 2: warp overhead right as Kraken sweeps Strike 2 through Decoy 2 (shattering at eu=0.48)!
                                if (skyLife.encounterDodgeStage === 1) {
                                    skyLife.encounterDodgeStage = 2
                                    skyLife.warpBlinks.push({
                                        fromX: skyLife.flyerX,
                                        fromY: skyLife.flyerY,
                                        toX: apexX,
                                        toY: apexY,
                                        yaw: skyLife.flyerYaw,
                                        cloakTrail: skyLife.cloakTrail,
                                        cloakLift: skyLife.cloakLift,
                                        dir: skyLife.flyerDir,
                                        age: 0,
                                        life: 0.95,
                                        shatterAt: Math.max(0.14, (0.48 - eu) * skyLife.encounterDur),
                                    })
                                    skyLife.flyerX = apexX
                                    skyLife.flyerY = apexY
                                    skyLife.flyerPrevX = apexX
                                    skyLife.flyerPrevY = apexY
                                    skyLife.flyerTrail = []
                                    skyLife.cloakLift = -3.6
                                    skyLife.cloakTrail = skyLife.encounterDashDir * 3.6
                                    skyLife.cloakLiftVel = -6.0
                                }
                                skyLife.flyerX = apexX
                                skyLife.flyerY = apexY
                            } else if (eu < 0.72) {
                                // Aerial Counter-Dive Crescent Slash plunging through Kraken's crown!
                                const diveU = smoothstep01((eu - 0.50) / 0.22)
                                skyLife.flyerX = apexX + (counterEndX - apexX) * diveU
                                skyLife.flyerY = Math.max(
                                    14,
                                    apexY + (skyLife.encounterOriginY - 2 - apexY) * diveU + Math.sin(diveU * Math.PI) * (slashPeakY - apexY) * 0.65
                                )
                            } else {
                                skyLife.flyerX = counterEndX
                                skyLife.flyerY = Math.max(14, skyLife.encounterOriginY - 2 + Math.sin(t * 2.5) * 0.75 * bobEnv)
                            }
                        } else if (ek === "tense_standoff") {
                            // High-tension telekinetic clash rumble + climax explosion shake
                            const clashRumble = eu >= 0.28 && eu < 0.62 ? 0.95 * Math.sin(((eu - 0.28) / 0.34) * Math.PI) : 0
                            const climaxBurst = eu >= 0.62 && eu < 0.78 ? 2.4 * (1 - (eu - 0.62) / 0.16) : 0
                            skyLife.screenShakeAmp = Math.max(clashRumble, climaxBurst, Math.max(0, skyLife.screenShakeAmp - realDt * 4.5))

                            if (prevEu < 0.63 && eu >= 0.63) {
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 13, true)
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, 18, true)
                            }

                            const originNorm = Math.max(0.14, Math.min(0.86, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            const sideOffset = originNorm >= 0.5 ? -0.05 : 0.05
                            if (eu < 0.78) {
                                skyLife.krakenTargetX = Math.max(0.12, Math.min(0.88, originNorm + sideOffset))
                                skyLife.krakenTargetY = 0.10
                            } else {
                                skyLife.krakenTargetX = originNorm >= 0.5 ? 0.20 : 0.80
                                skyLife.krakenTargetY = 0.60
                            }

                            const dipU = eu >= 0.12 && eu < 0.82 ? Math.sin(((eu - 0.12) / 0.70) * Math.PI) * 4.2 : 0
                            const recoilPush = eu >= 0.62 && eu < 0.78 ? Math.sin(((eu - 0.62) / 0.16) * Math.PI) * -4.0 : 0
                            const pressJitter = eu >= 0.30 && eu < 0.64 ? Math.sin(t * 42) * 0.48 : 0
                            skyLife.flyerX = skyLife.encounterOriginX + pressJitter
                            skyLife.flyerY = Math.max(
                                14,
                                Math.min(scene.hzTop - 16, skyLife.encounterOriginY + dipU + recoilPush + Math.sin(t * 2.1) * 0.7)
                            )
                        } else if (ek === "abyssal_cataclysm") {
                            // Beam-vs-Roar struggle rumble escalating to massive cataclysm blast!
                            const beamShake = eu >= 0.24 && eu < 0.64 ? 1.55 + Math.sin(t * 18) * 0.35 : 0
                            const blastShake = eu >= 0.64 && eu < 0.86 ? 3.2 * (1 - (eu - 0.64) / 0.22) : 0
                            skyLife.screenShakeAmp = Math.max(beamShake, blastShake, Math.max(0, skyLife.screenShakeAmp - realDt * 4.5))

                            if (prevEu < 0.24 && eu >= 0.24) {
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 14, true)
                            }
                            if (prevEu < 0.64 && eu >= 0.64) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 20, 26, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 18, true)
                            }
                            if (eu >= 0.66 && eu < 0.90) {
                                skyLife.encounterSmokeAcc += realDt
                                while (skyLife.encounterSmokeAcc >= 0.06) {
                                    skyLife.encounterSmokeAcc -= 0.06
                                    spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 4, 20, eu < 0.80)
                                }
                            }

                            const originNorm = Math.max(0.16, Math.min(0.84, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            if (eu < 0.78) {
                                skyLife.krakenTargetX = originNorm
                                skyLife.krakenTargetY = 0.06
                            } else {
                                skyLife.krakenTargetX = originNorm >= 0.5 ? 0.18 : 0.82
                                skyLife.krakenTargetY = 0.64
                            }

                            const ascend = eu >= 0.12 && eu < 0.84 ? Math.sin(((eu - 0.12) / 0.72) * Math.PI) * -5.2 : 0
                            const recoilJolt = eu >= 0.24 && eu < 0.72 ? Math.sin(t * 48) * 0.55 : 0
                            skyLife.flyerX = skyLife.encounterOriginX + recoilJolt
                            skyLife.flyerY = Math.max(13, skyLife.encounterOriginY + ascend)
                        } else if (ek === "gate_barrage") {
                            // Portal opening roar -> rapid sword volley micro-jolts -> Grand Greatsword cataclysm quake!
                            const roarShake = eu >= 0.08 && eu < 0.24 ? 1.15 * Math.sin(((eu - 0.08) / 0.16) * Math.PI) : 0
                            const salvoShake = eu >= 0.44 && eu < 0.77 ? 1.75 + Math.sin(eu * 90) * 0.45 : 0
                            const grandShake = eu >= 0.77 && eu < 0.93 ? 3.3 * (1 - (eu - 0.77) / 0.16) : 0
                            skyLife.screenShakeAmp = Math.max(
                                roarShake,
                                salvoShake,
                                grandShake,
                                Math.max(0, skyLife.screenShakeAmp - realDt * 4.6)
                            )

                            if (prevEu < 0.10 && eu >= 0.10) {
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 13, true)
                            }
                            if ((prevEu < 0.46 && eu >= 0.46) || (prevEu < 0.62 && eu >= 0.62)) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 10, 18, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 9, true)
                            }
                            if (prevEu < 0.78 && eu >= 0.78) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 22, 26, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 18, true)
                            }
                            if (eu >= 0.79 && eu < 0.93) {
                                skyLife.encounterSmokeAcc += realDt
                                while (skyLife.encounterSmokeAcc >= 0.06) {
                                    skyLife.encounterSmokeAcc -= 0.06
                                    spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 4, 20, eu < 0.86)
                                }
                            }

                            const originNorm = Math.max(0.16, Math.min(0.84, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            if (eu < 0.80) {
                                skyLife.krakenTargetX = originNorm
                                skyLife.krakenTargetY = 0.08
                            } else {
                                skyLife.krakenTargetX = originNorm >= 0.5 ? 0.18 : 0.82
                                skyLife.krakenTargetY = 0.64
                            }

                            const ascend = eu >= 0.08 && eu < 0.88 ? Math.sin(((eu - 0.08) / 0.80) * Math.PI) * -4.2 : 0
                            const grandLaunchDip = eu >= 0.72 && eu < 0.78 ? Math.sin(((eu - 0.72) / 0.06) * Math.PI) * 1.4 : 0
                            skyLife.flyerX = skyLife.encounterOriginX
                            skyLife.flyerY = Math.max(24, Math.min(scene.hzTop - 22, skyLife.encounterOriginY + ascend + grandLaunchDip))
                        } else if (ek === "abyssal_scythe") {
                            // Scythe summoning -> overhead windup -> supersonic cleave plunge & water-splitting cataclysm quake!
                            const roarShake = eu >= 0.08 && eu < 0.24 ? 1.15 * Math.sin(((eu - 0.08) / 0.16) * Math.PI) : 0
                            const windupHum = eu >= 0.34 && eu < 0.54 ? 0.9 + ((eu - 0.34) / 0.20) * 1.25 : 0
                            const impactQuake = eu >= 0.54 && eu < 0.88 ? 4.25 * (1 - (eu - 0.54) / 0.34) : 0
                            skyLife.screenShakeAmp = Math.max(
                                roarShake,
                                windupHum,
                                impactQuake,
                                Math.max(0, skyLife.screenShakeAmp - realDt * 4.8)
                            )

                            if (prevEu < 0.10 && eu >= 0.10) {
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 12, true)
                            }
                            if (prevEu < 0.54 && eu >= 0.54) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 32, 32, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 32, true)
                            }
                            if (prevEu < 0.58 && eu >= 0.58) {
                                skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 3.0)
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 14, 24, true)
                            }
                            if (prevEu < 0.64 && eu >= 0.64) {
                                skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 2.4)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 16, true)
                            }
                            if (eu >= 0.56 && eu < 0.90) {
                                skyLife.encounterSmokeAcc += realDt
                                while (skyLife.encounterSmokeAcc >= 0.055) {
                                    skyLife.encounterSmokeAcc -= 0.055
                                    spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 6, 24, eu < 0.78)
                                }
                            }

                            const originNorm = Math.max(0.20, Math.min(0.80, skyLife.encounterOriginX / Math.max(1, scene.artW)))
                            const attackDir = skyLife.encounterDashDir
                            const krakenFocusNorm = Math.max(0.20, Math.min(0.80, originNorm + attackDir * 0.16))
                            if (eu < 0.74) {
                                skyLife.krakenTargetX = krakenFocusNorm
                                skyLife.krakenTargetY = 0.06
                            } else {
                                skyLife.krakenTargetX = krakenFocusNorm >= 0.5 ? 0.18 : 0.82
                                skyLife.krakenTargetY = 0.65
                            }

                            // Sovereign hovers in commanding remote telekinetic poise (never touching or holding the scythe!)
                            let targetFx = skyLife.encounterOriginX
                            let targetFy = skyLife.encounterOriginY - 2
                            if (eu < 0.34) {
                                const riseU = Math.min(1, eu / 0.16)
                                targetFy = skyLife.encounterOriginY - easeOutCubic(riseU) * 4.2 + Math.sin(t * 2.8) * 0.6
                            } else if (eu < 0.44) {
                                // Subtle telekinetic gathering lean back as scythe rises above Kraken
                                const wu = easeOutCubic((eu - 0.34) / 0.10)
                                targetFx = skyLife.encounterOriginX - attackDir * wu * 4.5
                                targetFy = skyLife.encounterOriginY - 4.2 - wu * 2.2
                            } else if (eu < 0.58) {
                                // Focused forward caster command gesture driving the autonomous cleave!
                                const pu = easeOutCubic(Math.min(1, (eu - 0.44) / 0.08))
                                targetFx = skyLife.encounterOriginX - attackDir * 4.5 + attackDir * pu * 9.5
                                targetFy = skyLife.encounterOriginY - 6.4 + pu * 3.8
                            } else {
                                // Graceful return to calm aerial poise
                                const ru = smoothstep01(Math.min(1, (eu - 0.58) / 0.30))
                                targetFx = skyLife.encounterOriginX + attackDir * 5.0 * (1 - ru)
                                targetFy = skyLife.encounterOriginY - 2.6 + ru * 2.6
                            }
                            skyLife.flyerX = Math.max(22, Math.min(scene.artW - 22, targetFx))
                            skyLife.flyerY = Math.max(14, Math.min(scene.hzTop - 16, targetFy))
                        } else {
                            // Twin pincer tentacle snare: Kraken grabs -> Sovereign struggles -> X-Cross severs both!
                            if (eu >= 0.42 && eu < 0.88) {
                                const recoilPhase = eu < 0.60 ? (eu - 0.42) / 0.18 : 1 - (eu - 0.60) / 0.28
                                const hitPeak = eu < 0.56 ? 2.85 : 2.1 * Math.max(0, recoilPhase)
                                skyLife.screenShakeAmp = Math.max(0, eu < 0.45 ? ((eu - 0.42) / 0.03) * 2.85 : hitPeak)
                            } else if (eu >= 0.24 && eu < 0.42) {
                                skyLife.screenShakeAmp = 0.95 * ((eu - 0.24) / 0.18)
                            } else {
                                skyLife.screenShakeAmp = Math.max(0, skyLife.screenShakeAmp - realDt * 4.5)
                            }

                            if (prevEu < 0.44 && eu >= 0.44) {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 16, 24, true)
                                spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 12, true)
                            }
                            if (eu >= 0.50 && eu < 0.90) {
                                skyLife.encounterSmokeAcc += realDt
                                while (skyLife.encounterSmokeAcc >= 0.06) {
                                    skyLife.encounterSmokeAcc -= 0.06
                                    spawnKrakenSmokeBurst(
                                        skyLife,
                                        scene.artW,
                                        scene.artH,
                                        scene.waterTop,
                                        eu < 0.74 ? 4 : 2,
                                        eu < 0.70 ? 20 : 12,
                                        eu < 0.68
                                    )
                                }
                            }

                            const flyerNorm = Math.max(0.14, Math.min(0.86, skyLife.flyerX / Math.max(1, scene.artW)))
                            if (eu < 0.52) {
                                skyLife.krakenTargetX = flyerNorm
                                skyLife.krakenTargetY = 0.06
                            } else {
                                skyLife.krakenTargetX = flyerNorm >= 0.5 ? 0.16 : 0.84
                                skyLife.krakenTargetY = 0.65
                            }

                            const snarePull = eu >= 0.22 && eu < 0.43 ? Math.sin(((eu - 0.22) / 0.21) * Math.PI) * 2.5 : 0
                            const auraRise = eu >= 0.43 && eu < 0.76 ? Math.sin(((eu - 0.43) / 0.33) * Math.PI) * -5.0 : 0
                            const struggleJitter = eu >= 0.24 && eu < 0.44 ? Math.sin(t * 46) * 0.55 : 0
                            const bobEnv = Math.min(1, eu / 0.14) * Math.min(1, (1 - eu) / 0.14)
                            const tenseBob = Math.sin(t * 2.6) * 0.8 * bobEnv
                            skyLife.flyerX = skyLife.encounterOriginX + struggleJitter
                            skyLife.flyerY = Math.max(14, skyLife.encounterOriginY + snarePull + auraRise + tenseBob)
                        }

                        const dx = skyLife.krakenTargetX - skyLife.krakenNormX
                        const dy = skyLife.krakenTargetY - skyLife.krakenNormY
                        const dist = Math.hypot(dx, dy)
                        const roamSpeed = eu < 0.45 ? 0.34 : 0.18
                        if (dist > 0.005) {
                            const step = Math.min(dist, roamSpeed * realDt)
                            skyLife.krakenNormX += (dx / dist) * step
                            skyLife.krakenNormY += (dy / dist) * step
                        }
                        if (Math.abs(dx) > 0.015) skyLife.krakenDir = dx >= 0 ? 1 : -1

                        if (!skyLife.encounterRetreatBubbleDone && eu >= 0.68) {
                            skyLife.encounterRetreatBubbleDone = true
                            spawnKrakenBubbleBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 13, true)
                            if (ek === "tentacle_snare" || ek === "abyssal_cataclysm" || ek === "abyssal_scythe") {
                                spawnKrakenSmokeBurst(skyLife, scene.artW, scene.artH, scene.waterTop, 16, 16, false)
                            }
                        }

                        stepCloakPhysics(skyLife, realDt, t)
                        skyLife.flyerPrevX = skyLife.flyerX
                        skyLife.flyerPrevY = skyLife.flyerY

                        if (skyLife.encounterAge >= skyLife.encounterDur) {
                            skyLife.encounterActive = false
                            skyLife.encounterCooldown = 10 + Math.random() * 8
                            skyLife.screenShakeAmp = 0
                            // Stay smoothly submerged after encounter ends, gliding away in lurk before peeking back up
                            skyLife.krakenMode = "lurk"
                            skyLife.krakenAge = 1.6
                            skyLife.krakenDur = 4.6
                            skyLife.krakenCycleIdx = KRAKEN_SEQUENCE.length - 1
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
                        // Roam smoothly across the entire sea (faster glide while submerged in lurk or click-lunging)
                        if (skyLife.krakenClickBoost > 0) {
                            skyLife.krakenClickBoost = Math.max(0, skyLife.krakenClickBoost - realDt)
                        }
                        const dx = skyLife.krakenTargetX - skyLife.krakenNormX
                        const dy = skyLife.krakenTargetY - skyLife.krakenNormY
                        const dist = Math.hypot(dx, dy)
                        const baseRoam =
                            skyLife.krakenMode === "lurk"
                                ? 0.11
                                : skyLife.krakenMode === "idle"
                                  ? 0.08
                                  : 0.016
                        const roamSpeed = skyLife.krakenClickBoost > 0 ? Math.max(baseRoam, 0.48) : baseRoam
                        if (dist < 0.03) {
                            if (skyLife.krakenMode === "idle" || skyLife.krakenMode === "lurk") {
                                // Pick a fresh roaming destination across the other side of the sea
                                const biasSide = skyLife.krakenNormX > 0.5 ? 0.14 + Math.random() * 0.34 : 0.54 + Math.random() * 0.34
                                skyLife.krakenTargetX = biasSide
                                skyLife.krakenTargetY = 0.22 + Math.random() * 0.62
                            }
                        } else {
                            const step = Math.min(dist, roamSpeed * realDt)
                            skyLife.krakenNormX += (dx / dist) * step
                            skyLife.krakenNormY += (dy / dist) * step
                            if (Math.abs(dx) > 0.015) skyLife.krakenDir = dx >= 0 ? 1 : -1
                        }

                        const prevKu = skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur)
                        const prevSlamPhase = skyLife.krakenMode === "slam" && prevKu < 0.55
                        const prevPreRoar = skyLife.krakenMode === "roar" && prevKu < 0.22
                        skyLife.krakenAge += realDt
                        const nextKu = skyLife.krakenAge / Math.max(0.5, skyLife.krakenDur)
                        if (skyLife.krakenAge >= skyLife.krakenDur) {
                            skyLife.krakenCycleIdx = (skyLife.krakenCycleIdx + 1) % KRAKEN_SEQUENCE.length
                            const next = KRAKEN_SEQUENCE[skyLife.krakenCycleIdx]
                            skyLife.krakenMode = next.mode
                            const durJitter = next.mode === "idle" ? (Math.random() - 0.5) * 1.4 : (Math.random() - 0.5) * 0.4
                            skyLife.krakenDur = Math.max(2.4, next.dur + durJitter)
                            skyLife.krakenAge = 0
                            if (next.mode === "lurk" && Math.abs(skyLife.krakenTargetX - skyLife.krakenNormX) < 0.15) {
                                const biasSide = skyLife.krakenNormX > 0.5 ? 0.14 + Math.random() * 0.32 : 0.54 + Math.random() * 0.32
                                skyLife.krakenTargetX = biasSide
                                skyLife.krakenTargetY = 0.22 + Math.random() * 0.62
                            }
                            // Subtle bubble burst when shifting into a new behavior
                            spawnKrakenBubbleBurst(
                                skyLife,
                                scene.artW,
                                scene.artH,
                                scene.waterTop,
                                next.mode === "idle" || next.mode === "lurk" ? 3 : 5,
                                false
                            )
                        } else if (
                            prevSlamPhase &&
                            skyLife.krakenMode === "slam" &&
                            nextKu >= 0.55
                        ) {
                            // Extra splash, tremor & bubble eruption right on tentacle impact!
                            skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 1.35)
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

                    stepKrakenPose(skyLife, realDt, t)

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

                    for (let i = skyLife.warpBlinks.length - 1; i >= 0; i--) {
                        const wb = skyLife.warpBlinks[i]
                        wb.age += realDt
                        if (wb.age >= wb.life) {
                            skyLife.warpBlinks.splice(i, 1)
                        }
                    }

                    if (!skyLife.encounterActive) {
                        // Mysterious Wingless Cloaked Levitating Figure Choreography + Calm Pacing (no teleport glitches)
                        skyLife.flyerAge += realDt
                        const fu = Math.max(0, Math.min(1, skyLife.flyerAge / Math.max(0.2, skyLife.flyerDur)))
                        const prevX = skyLife.flyerX
                        if (skyLife.flyerPhase === "enter") {
                            if (skyLife.flyerStartX < 0) {
                                const initX = scene.artW * 0.36
                                const initY = Math.max(24, scene.hzTop * 0.40)
                                skyLife.flyerStartX = initX
                                skyLife.flyerStartY = initY
                                skyLife.flyerTargetX = initX + 11
                                skyLife.flyerTargetY = initY
                                skyLife.flyerX = initX
                                skyLife.flyerY = initY
                                skyLife.flyerPrevX = initX
                                skyLife.flyerPrevY = initY
                            }
                            if (fu < 0.24) {
                                skyLife.flyerX = skyLife.flyerStartX
                                skyLife.flyerY = skyLife.flyerStartY
                            } else {
                                const stepU = Math.min(1, (fu - 0.24) / 0.36)
                                const easeS = stepU * stepU * (3 - 2 * stepU)
                                skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * easeS
                                skyLife.flyerY =
                                    skyLife.flyerStartY +
                                    (skyLife.flyerTargetY - skyLife.flyerStartY) * easeS +
                                    Math.sin(stepU * Math.PI) * -1.4
                            }
                        } else if (skyLife.flyerPhase === "idle") {
                            // C1-continuous eerie levitating arc (zero velocity jump entering/exiting hover)
                            const idleEnv = Math.sin(fu * Math.PI)
                            const spanX = Math.max(12, scene.artW * 0.105)
                            const spanY = Math.max(3.5, scene.hzTop * 0.052)
                            skyLife.flyerX = skyLife.flyerTargetX + Math.sin(fu * Math.PI * 2) * spanX * skyLife.flyerMoveDir * idleEnv
                            skyLife.flyerY =
                                skyLife.flyerTargetY +
                                (Math.sin(fu * Math.PI * 2) * spanY + Math.sin(fu * Math.PI * 6) * 1.15) * idleEnv
                            const vx = (skyLife.flyerX - prevX) / Math.max(0.001, realDt)
                            if (Math.abs(vx) > 2.2) skyLife.flyerDir = vx >= 0 ? 1 : -1
                        } else if (skyLife.flyerPhase === "hover") {
                            // Haunting stationary mid-air levitation with subtle figure-eight bob & lateral sway
                            const swayX = Math.sin(fu * Math.PI * 2) * 2.2
                            const bobY = Math.sin(fu * Math.PI * 4) * 2.1 + Math.sin(fu * Math.PI * 6) * 0.45
                            skyLife.flyerX = skyLife.flyerTargetX + swayX
                            skyLife.flyerY = skyLife.flyerTargetY + bobY
                        } else if (skyLife.flyerPhase === "circle") {
                            // C1-continuous loop using fixed flyerMoveDir so facing updates never teleport the orbit center
                            const rx = Math.max(16, scene.artW * 0.13)
                            const ry = Math.max(7, scene.hzTop * 0.11)
                            const cx = skyLife.flyerStartX - rx * skyLife.flyerMoveDir
                            const cy = skyLife.flyerStartY
                            const ang = fu * Math.PI * 2
                            skyLife.flyerX = Math.max(16, Math.min(scene.artW - 16, cx + Math.cos(ang) * rx * skyLife.flyerMoveDir))
                            skyLife.flyerY = Math.max(16, Math.min(scene.hzTop - 18, cy + Math.sin(ang) * ry))
                            const vx = (skyLife.flyerX - prevX) / Math.max(0.001, realDt)
                            if (Math.abs(vx) > 2.2) skyLife.flyerDir = vx >= 0 ? 1 : -1
                        } else if (skyLife.flyerPhase === "dive") {
                            // C1-continuous swoop arc dipping smoothly over the sea and pulling gracefully upright
                            const p1 = fu * fu * (3 - 2 * fu)
                            skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * p1
                            const arcSin = Math.sin(fu * Math.PI)
                            const swoopArc = arcSin * arcSin
                            skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * swoopArc
                        } else if (skyLife.flyerPhase === "exit") {
                            // Tear open a dimensional rift ahead of the figure, then glide smoothly inside & vanish
                            if (fu < 0.26) {
                                skyLife.flyerX = skyLife.flyerStartX
                                skyLife.flyerY = skyLife.flyerStartY + Math.sin((fu / 0.26) * Math.PI * 2) * 0.65
                            } else {
                                const stepU = Math.min(1, (fu - 0.26) / 0.38)
                                const accel = stepU * stepU * (3 - 2 * stepU)
                                skyLife.flyerX = skyLife.flyerStartX + (skyLife.flyerTargetX - skyLife.flyerStartX) * accel
                                skyLife.flyerY = skyLife.flyerStartY + (skyLife.flyerTargetY - skyLife.flyerStartY) * stepU
                            }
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
                                // Tear open a dimensional crack in the open sky and step forward into the night
                                const enterLeft = Math.random() < 0.5
                                const sx = scene.artW * (0.28 + Math.random() * 0.44)
                                const sy = Math.max(24, scene.hzTop * (0.28 + Math.random() * 0.24))
                                const enterDir: 1 | -1 = enterLeft ? 1 : -1
                                skyLife.flyerPhase = "enter"
                                skyLife.flyerDur = 3.8 + Math.random() * 0.4
                                skyLife.flyerStartX = sx
                                skyLife.flyerStartY = sy
                                skyLife.flyerX = sx
                                skyLife.flyerY = sy
                                skyLife.flyerTargetX = Math.max(26, Math.min(scene.artW - 26, sx + enterDir * 11))
                                skyLife.flyerTargetY = sy
                                skyLife.flyerDir = enterDir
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
                                    // Summon a dimensional crack just ahead of the figure and walk/glide into it
                                    const exitDir: 1 | -1 = skyLife.flyerX < scene.artW * 0.5 ? 1 : -1
                                    const riftTargetX = Math.max(26, Math.min(scene.artW - 26, skyLife.flyerX + exitDir * 11))
                                    const riftTargetY = Math.max(24, Math.min(scene.hzTop - 22, skyLife.flyerY))
                                    skyLife.flyerPhase = "exit"
                                    skyLife.flyerDur = 3.9 + Math.random() * 0.4
                                    skyLife.flyerDir = exitDir
                                    skyLife.flyerStartX = skyLife.flyerX
                                    skyLife.flyerStartY = skyLife.flyerY
                                    skyLife.flyerTargetX = riftTargetX
                                    skyLife.flyerTargetY = riftTargetY
                                } else {
                                    // Alternates mostly with calm slow drift, or occasional swoop/circle
                                    const roll = Math.random()
                                    skyLife.flyerStartX = skyLife.flyerX
                                    skyLife.flyerStartY = skyLife.flyerY
                                    if (roll < 0.55) {
                                        skyLife.flyerPhase = "idle"
                                        skyLife.flyerDur = 9.5 + Math.random() * 2.5
                                        skyLife.flyerMoveDir = skyLife.flyerX < scene.artW * 0.5 ? 1 : -1
                                        skyLife.flyerDir = skyLife.flyerMoveDir
                                        skyLife.flyerTargetX = Math.max(28, Math.min(scene.artW - 28, skyLife.flyerX))
                                        skyLife.flyerTargetY = Math.max(20, Math.min(scene.hzTop * 0.54, skyLife.flyerY))
                                    } else if (roll < 0.80) {
                                        skyLife.flyerPhase = "circle"
                                        skyLife.flyerDur = 7.2 + Math.random() * 1.2
                                        skyLife.flyerMoveDir = skyLife.flyerX > scene.artW * 0.5 ? 1 : -1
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
                    // Blood Moon -> Night Pixel reverse transition updates
                    if (skyLife.bloodExitActive) {
                        const prevEu = Math.max(0, Math.min(1, skyLife.bloodExitAge / Math.max(0.5, skyLife.bloodExitDur)))
                        skyLife.bloodExitAge += realDt
                        const eu = Math.max(0, Math.min(1, skyLife.bloodExitAge / Math.max(0.5, skyLife.bloodExitDur)))

                        if (skyLife.flyerPhase !== "absent" && eu < 0.56) {
                            skyLife.flyerX += skyLife.flyerDir * 10 * realDt
                            skyLife.flyerY = Math.max(8, skyLife.flyerY - 12 * realDt)
                            stepCloakPhysics(skyLife, realDt, t)
                            skyLife.flyerPrevX = skyLife.flyerX
                            skyLife.flyerPrevY = skyLife.flyerY
                        }
                        for (let i = skyLife.krakenBubbles.length - 1; i >= 0; i--) {
                            const b = skyLife.krakenBubbles[i]
                            b.age += realDt
                            b.y -= b.vy * realDt
                            if (b.age >= b.life || b.y < scene.waterTop) {
                                skyLife.krakenBubbles.splice(i, 1)
                            }
                        }
                        if (prevEu < 0.72 && eu >= 0.72 && skyLife.bioRipples.length < 8) {
                            skyLife.bioRipples.push({
                                x: scene.mx,
                                y: Math.min(scene.artH - 4, scene.waterTop + Math.round(scene.rows * 0.42)),
                                age: 0,
                                life: 1.6,
                                maxR: Math.max(16, Math.round(scene.artW * 0.18)),
                            })
                        }
                        if (skyLife.bloodExitAge >= skyLife.bloodExitDur) {
                            skyLife.bloodExitActive = false
                            skyLife.bloodExitScene = null
                            skyLife.flyerPhase = "absent"
                            skyLife.krakenBubbles = []
                            skyLife.krakenSmoke = []
                            skyLife.warpBlinks = []
                            skyLife.flyerTrail = []
                        }
                    }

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

                    // Drift Phantom Pirate Ship peacefully or dynamically across midnight waters
                    const { shipScale, shipX: shipPxX, shipY: shipPxY } = getShipMetrics(
                        scene.artW,
                        scene.artH,
                        scene.waterTop,
                        skyLife.boatNormX
                    )
                    skyLife.screenShakeAmp = Math.max(0, skyLife.screenShakeAmp - realDt * 2.2)
                    skyLife.shipRecoilFlash = Math.max(0, skyLife.shipRecoilFlash - realDt * 3.8)

                    const spawnPhantomSalvo = (targetX?: number, targetY?: number, isSpectral = true) => {
                        const muzzleX = shipPxX + skyLife.boatDir * Math.round(4 * shipScale)
                        const muzzleY = shipPxY - Math.round(3.5 * shipScale)
                        let vx = skyLife.boatDir * (38 * shipScale)
                        let vy = -22 * shipScale
                        if (targetX !== undefined && targetY !== undefined) {
                            const flightT = 0.72
                            vx = (targetX - muzzleX) / flightT
                            vy = (targetY - muzzleY - 0.5 * 28 * flightT * flightT) / flightT
                        }
                        if (skyLife.shipShots.length < 10) {
                            skyLife.shipShots.push({
                                x: muzzleX,
                                y: muzzleY,
                                vx,
                                vy,
                                age: 0,
                                life: 1.6,
                                isSpectral,
                                shattered: false,
                                explodeAge: 0,
                            })
                        }
                        skyLife.shipRecoilFlash = 1.0
                        skyLife.shipRollVel += skyLife.boatDir * -0.58
                    }

                    // Phantom Ship Ghost Apparition Lifecycle (entering -> present -> exiting -> absent -> returning)
                    const shipPause = skyLife.bloodExitActive && skyLife.bloodExitAge < skyLife.bloodExitDur * 0.58
                    if (!shipPause) {
                        if (skyLife.shipPresence === "entering") {
                            skyLife.shipPresenceAge += realDt
                            skyLife.shipSpeedMul = 0.52
                            if (skyLife.shipPresenceAge >= skyLife.shipPresenceDur) {
                                skyLife.shipPresence = "present"
                                skyLife.shipPresenceAge = 0
                                skyLife.shipPresenceDur = 22.0 + Math.random() * 12.0
                            }
                        } else if (skyLife.shipPresence === "present") {
                            if (!skyLife.nightEncounterActive) {
                                skyLife.shipPresenceAge += realDt
                                if (skyLife.shipPresenceAge >= skyLife.shipPresenceDur) {
                                    skyLife.shipPresence = "exiting"
                                    skyLife.shipPresenceAge = 0
                                    skyLife.shipPresenceDur = 3.8
                                    if (skyLife.bioRipples.length < 8) {
                                        skyLife.bioRipples.push({
                                            x: shipPxX,
                                            y: shipPxY,
                                            age: 0,
                                            life: 1.7,
                                            maxR: Math.max(18, Math.round(scene.artW * 0.19)),
                                        })
                                    }
                                }
                            }
                        } else if (skyLife.shipPresence === "exiting") {
                            skyLife.shipPresenceAge += realDt
                            const exU = Math.min(1, skyLife.shipPresenceAge / Math.max(0.2, skyLife.shipPresenceDur))
                            skyLife.shipSpeedMul = Math.max(0.22, 0.82 * (1 - exU))
                            if (skyLife.shipPresenceAge >= skyLife.shipPresenceDur) {
                                skyLife.shipPresence = "absent"
                                skyLife.shipPresenceAge = 0
                                skyLife.shipAbsentIn = 11.0 + Math.random() * 8.0
                                skyLife.shipRecoilFlash = 0
                            }
                        } else {
                            // absent: ship dissolved into midnight sea mist; count down until its next ghostly manifestation
                            skyLife.shipAbsentIn -= realDt
                            if (skyLife.shipAbsentIn <= 0) {
                                skyLife.boatNormX = 0.20 + Math.random() * 0.60
                                skyLife.boatDir = skyLife.boatNormX < 0.5 ? 1 : -1
                                skyLife.shipPresence = "entering"
                                skyLife.shipPresenceAge = 0
                                skyLife.shipPresenceDur = 3.8
                                skyLife.shipAnimMode = "cruise"
                                skyLife.shipAnimAge = 0
                                skyLife.shipAnimDur = 7.5
                                skyLife.shipBobOffset = 0
                                skyLife.shipBobVel = 0
                                skyLife.shipRoll = 0
                                skyLife.shipRollVel = 0
                                const { shipX: spawnShipX, shipY: spawnShipY } = getShipMetrics(
                                    scene.artW,
                                    scene.artH,
                                    scene.waterTop,
                                    skyLife.boatNormX
                                )
                                if (skyLife.bioRipples.length < 8) {
                                    skyLife.bioRipples.push({
                                        x: spawnShipX,
                                        y: spawnShipY,
                                        age: 0,
                                        life: 1.8,
                                        maxR: Math.max(18, Math.round(scene.artW * 0.21)),
                                    })
                                }
                            }
                        }
                    }

                    // Advance Phantom Ship speed, edge bounce & roll/bob spring physics when manifested
                    if (skyLife.shipPresence !== "absent") {
                        if (!shipPause) {
                            skyLife.boatNormX += skyLife.boatDir * 0.016 * skyLife.shipSpeedMul * realDt
                        }
                        if (skyLife.boatNormX >= 0.84) {
                            skyLife.boatNormX = 0.84
                            skyLife.boatDir = -1
                        } else if (skyLife.boatNormX <= 0.16) {
                            skyLife.boatNormX = 0.16
                            skyLife.boatDir = 1
                        }

                        const isPhasing = skyLife.shipAnimMode === "spectral_phase"
                        const pProg = isPhasing ? Math.max(0, Math.min(1, skyLife.shipAnimAge / Math.max(0.2, skyLife.shipAnimDur))) : 0
                        const targetRoll = Math.sin(t * 1.42) * 0.042 + skyLife.boatDir * 0.016 * skyLife.shipSpeedMul
                        const targetBob = isPhasing ? -Math.sin(pProg * Math.PI) * 1.8 * shipScale : 0
                        skyLife.shipRollVel += ((targetRoll - skyLife.shipRoll) * 14 - skyLife.shipRollVel * 3.6) * realDt
                        skyLife.shipRoll = Math.max(-0.34, Math.min(0.34, skyLife.shipRoll + skyLife.shipRollVel * realDt))
                        skyLife.shipBobVel += ((targetBob - skyLife.shipBobOffset) * 18 - skyLife.shipBobVel * 4.2) * realDt
                        skyLife.shipBobOffset = Math.max(-4.5 * shipScale, Math.min(4.5 * shipScale, skyLife.shipBobOffset + skyLife.shipBobVel * realDt))

                        // Spectral soul-wisps drifting off sails & surging densely during ghostly entrance/exit
                        const isApparitionTransition =
                            skyLife.shipPresence === "entering" || skyLife.shipPresence === "exiting"
                        const wispChance = isApparitionTransition
                            ? 0.78
                            : skyLife.shipAnimMode === "spectral_phase"
                              ? 0.62
                              : skyLife.shipAnimMode === "lantern_surge"
                                ? 0.44
                                : 0.24
                        if (!shipPause && skyLife.shipWisps.length < 32 && Math.random() < wispChance) {
                            const fromWaterAura = isApparitionTransition ? Math.random() < 0.52 : Math.random() < 0.42
                            skyLife.shipWisps.push({
                                x: shipPxX + (Math.random() - 0.5) * (fromWaterAura ? 40 : 26) * shipScale,
                                y: fromWaterAura
                                    ? shipPxY - (Math.random() * 5.0) * shipScale
                                    : shipPxY - (4 + Math.random() * 29) * shipScale,
                                vx: (isApparitionTransition ? (Math.random() - 0.5) * 11 : -skyLife.boatDir * (5.5 + Math.random() * 7.5)),
                                vy: -(isApparitionTransition ? 6.5 + Math.random() * 8.5 : 4.0 + Math.random() * 6.5),
                                age: 0,
                                life: 0.95 + Math.random() * 0.75,
                                tint: Math.floor(Math.random() * 3),
                            })
                        }
                    }
                    for (let i = skyLife.shipWisps.length - 1; i >= 0; i--) {
                        const w = skyLife.shipWisps[i]
                        w.age += realDt
                        w.x += w.vx * realDt
                        w.y += w.vy * realDt
                        if (w.age >= w.life) skyLife.shipWisps.splice(i, 1)
                    }

                    // Advance Phantom Cannonballs & Splash/Shatter impacts
                    for (let i = skyLife.shipShots.length - 1; i >= 0; i--) {
                        const sh = skyLife.shipShots[i]
                        sh.age += realDt
                        if (sh.shattered) {
                            sh.explodeAge += realDt
                            if (sh.explodeAge >= 0.48) skyLife.shipShots.splice(i, 1)
                        } else {
                            sh.vy += 28 * realDt
                            sh.x += sh.vx * realDt
                            sh.y += sh.vy * realDt
                            if (sh.y >= shipPxY + 2 || sh.age >= sh.life) {
                                sh.shattered = true
                                sh.explodeAge = 0
                                if (skyLife.bioRipples.length < 8) {
                                    skyLife.bioRipples.push({
                                        x: Math.max(4, Math.min(scene.artW - 4, sh.x)),
                                        y: Math.min(scene.artH - 3, Math.max(scene.waterTop + 2, sh.y)),
                                        age: 0,
                                        life: 1.25,
                                        maxR: Math.max(10, Math.round(scene.artW * 0.11)),
                                    })
                                }
                            }
                        }
                    }

                    for (let i = skyLife.bioRipples.length - 1; i >= 0; i--) {
                        const rp = skyLife.bioRipples[i]
                        rp.age += realDt
                        if (rp.age >= rp.life) skyLife.bioRipples.splice(i, 1)
                    }

                    // Autonomous Night Encounter Scheduler (only while ship is steadily present and sea giants are calm)
                    if (
                        !skyLife.nightEncounterActive &&
                        skyLife.shipPresence === "present" &&
                        skyLife.shipPresenceDur - skyLife.shipPresenceAge >= 7.5 &&
                        skyLife.whalePhase === "submerged" &&
                        (!skyLife.bloodExitActive || skyLife.bloodExitAge >= skyLife.bloodExitDur * 0.65)
                    ) {
                        skyLife.nightEncounterCooldown -= realDt
                        if (skyLife.nightEncounterCooldown <= 0) {
                            startNightShipEncounter(skyLife, scene)
                        }
                    }

                    // Choreographed Ship <-> Leviathan Interaction Controller OR Autonomous Cycles
                    if (skyLife.nightEncounterActive) {
                        skyLife.nightEncounterAge += realDt
                        skyLife.shipAnimAge += realDt
                        const eu = Math.max(0, Math.min(1, skyLife.nightEncounterAge / Math.max(0.5, skyLife.nightEncounterDur)))
                        const kind = skyLife.nightEncounterKind
                        const lm = getLeviathanMetrics(
                            scene.artW,
                            scene.artH,
                            scene.waterTop,
                            skyLife.whaleNormX,
                            skyLife.whaleNormY,
                            skyLife.whaleDir
                        )

                        if (kind === "broadside_clash") {
                            skyLife.shipSpeedMul = 0.18
                            if (eu < 0.28) {
                                skyLife.whalePhase = "spout"
                                skyLife.whaleDur = 2.6
                                skyLife.whaleAge = (eu / 0.28) * 2.6
                            } else if (eu < 0.72) {
                                skyLife.whalePhase = "breach"
                                skyLife.whaleDur = 3.2
                                skyLife.whaleAge = ((eu - 0.28) / 0.44) * 3.2
                            } else {
                                skyLife.whalePhase = "splash"
                                skyLife.whaleDur = 1.6
                                skyLife.whaleAge = ((eu - 0.72) / 0.28) * 1.6
                            }

                            // 3 staggered phantom cannonballs aimed across at the surfacing/breaching Leviathan
                            const targetX = lm.wxBase
                            const targetY = lm.wyBase - Math.round(14 * lm.whaleScale)
                            if ((skyLife.nightEncounterShotMask & 1) === 0 && eu >= 0.22) {
                                skyLife.nightEncounterShotMask |= 1
                                spawnPhantomSalvo(targetX - skyLife.whaleDir * 6, targetY + 4, false)
                            }
                            if ((skyLife.nightEncounterShotMask & 2) === 0 && eu >= 0.36) {
                                skyLife.nightEncounterShotMask |= 2
                                spawnPhantomSalvo(targetX, targetY - 4, true)
                            }
                            if ((skyLife.nightEncounterShotMask & 4) === 0 && eu >= 0.49) {
                                skyLife.nightEncounterShotMask |= 4
                                spawnPhantomSalvo(targetX + skyLife.whaleDir * 6, targetY, true)
                            }

                            // Leviathan crystal lance shatters airborne cannonballs near crest
                            if (eu >= 0.45 && eu <= 0.64) {
                                for (let s = 0; s < skyLife.shipShots.length; s++) {
                                    const sh = skyLife.shipShots[s]
                                    if (!sh.shattered && Math.abs(sh.x - lm.wxBase) < 16 * lm.whaleScale) {
                                        sh.shattered = true
                                        sh.explodeAge = 0
                                        skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 0.52)
                                    }
                                }
                            }
                            if (!skyLife.nightEncounterImpactDone && eu >= 0.72) {
                                skyLife.nightEncounterImpactDone = true
                                const pushDir = lm.plungeX >= shipPxX ? -1 : 1
                                skyLife.shipRollVel += pushDir * 1.35
                                skyLife.shipBobVel -= 5.2 * shipScale
                                skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 0.72)
                                if (skyLife.bioRipples.length < 8) {
                                    skyLife.bioRipples.push({
                                        x: Math.max(4, Math.min(scene.artW - 4, lm.plungeX)),
                                        y: lm.wyBase,
                                        age: 0,
                                        life: 1.7,
                                        maxR: Math.max(20, Math.round(scene.artW * 0.21)),
                                    })
                                }
                            }
                        } else if (kind === "surge_ambush") {
                            skyLife.shipSpeedMul = eu < 0.32 ? 0.35 : 0.85
                            if (eu < 0.32) {
                                skyLife.whalePhase = "spout"
                                skyLife.whaleDur = 2.5
                                skyLife.whaleAge = (eu / 0.32) * 2.5
                                if ((Math.floor(eu * 20) > Math.floor((eu - 0.02) * 20)) && skyLife.bioRipples.length < 7) {
                                    skyLife.bioRipples.push({
                                        x: shipPxX + skyLife.boatDir * Math.round(8 * shipScale),
                                        y: shipPxY,
                                        age: 0,
                                        life: 1.0,
                                        maxR: Math.max(12, Math.round(14 * shipScale)),
                                    })
                                }
                            } else if (eu < 0.74) {
                                skyLife.whalePhase = "breach"
                                skyLife.whaleDur = 3.2
                                skyLife.whaleAge = ((eu - 0.32) / 0.42) * 3.2
                                if (!skyLife.nightEncounterImpactDone && eu >= 0.34) {
                                    skyLife.nightEncounterImpactDone = true
                                    skyLife.shipBobVel -= 10.5 * shipScale
                                    skyLife.shipRollVel -= skyLife.boatDir * 1.55
                                    skyLife.screenShakeAmp = Math.max(skyLife.screenShakeAmp, 0.82)
                                }
                            } else {
                                skyLife.whalePhase = "splash"
                                skyLife.whaleDur = 1.6
                                skyLife.whaleAge = ((eu - 0.74) / 0.26) * 1.6
                                if ((skyLife.nightEncounterShotMask & 1) === 0) {
                                    skyLife.nightEncounterShotMask |= 1
                                    skyLife.shipRollVel += skyLife.boatDir * 0.95
                                    if (skyLife.bioRipples.length < 8) {
                                        skyLife.bioRipples.push({
                                            x: Math.max(4, Math.min(scene.artW - 4, lm.plungeX)),
                                            y: lm.wyBase,
                                            age: 0,
                                            life: 1.7,
                                            maxR: Math.max(20, Math.round(scene.artW * 0.22)),
                                        })
                                    }
                                }
                            }
                        } else if (kind === "leviathan_escort") {
                            skyLife.shipSpeedMul = 2.05
                            skyLife.whaleDir = skyLife.boatDir
                            skyLife.whaleNormX = Math.max(0.16, Math.min(0.84, skyLife.boatNormX + skyLife.boatDir * 0.14))
                            // Two tandem escort bounds alongside the speeding Phantom Pirate Ship
                            const cycleU = (eu * 2) % 1
                            if (cycleU < 0.26) {
                                skyLife.whalePhase = "spout"
                                skyLife.whaleDur = 1.1
                                skyLife.whaleAge = (cycleU / 0.26) * 1.1
                            } else if (cycleU < 0.78) {
                                skyLife.whalePhase = "breach"
                                skyLife.whaleDur = 2.2
                                skyLife.whaleAge = ((cycleU - 0.26) / 0.52) * 2.2
                            } else {
                                skyLife.whalePhase = "splash"
                                skyLife.whaleDur = 0.95
                                skyLife.whaleAge = ((cycleU - 0.78) / 0.22) * 0.95
                                const passBit = eu < 0.5 ? 1 : 2
                                if ((skyLife.nightEncounterShotMask & passBit) === 0) {
                                    skyLife.nightEncounterShotMask |= passBit
                                    skyLife.shipRollVel += skyLife.boatDir * 0.65
                                    if (skyLife.bioRipples.length < 8) {
                                        skyLife.bioRipples.push({
                                            x: Math.max(4, Math.min(scene.artW - 4, lm.plungeX)),
                                            y: lm.wyBase,
                                            age: 0,
                                            life: 1.35,
                                            maxR: Math.max(14, Math.round(scene.artW * 0.14)),
                                        })
                                    }
                                }
                            }
                        } else {
                            // spectral_salute: misty ghostly hover facing a slow resonant crest
                            skyLife.shipSpeedMul = 0.12
                            if (eu < 0.28) {
                                skyLife.whalePhase = "spout"
                                skyLife.whaleDur = 2.2
                                skyLife.whaleAge = (eu / 0.28) * 2.2
                            } else if (eu < 0.78) {
                                skyLife.whalePhase = "breach"
                                // Hold calmly near peak arch (0.34 -> 0.58 -> 0.72) while communion strands glow
                                const holdU = (eu - 0.28) / 0.50
                                const poseU = 0.24 + Math.sin(holdU * Math.PI * 0.5) * 0.34 + holdU * 0.22
                                skyLife.whaleDur = 1.0
                                skyLife.whaleAge = Math.min(0.84, poseU)
                            } else {
                                skyLife.whalePhase = "splash"
                                skyLife.whaleDur = 1.5
                                skyLife.whaleAge = ((eu - 0.78) / 0.22) * 1.5
                            }
                            if ((skyLife.nightEncounterShotMask & 1) === 0 && eu >= 0.45) {
                                skyLife.nightEncounterShotMask |= 1
                                if (skyLife.bioRipples.length < 8) {
                                    skyLife.bioRipples.push({
                                        x: Math.round((shipPxX + lm.wxBase) * 0.5),
                                        y: lm.wyBase,
                                        age: 0,
                                        life: 1.8,
                                        maxR: Math.max(22, Math.round(scene.artW * 0.24)),
                                    })
                                }
                            }
                        }

                        if (skyLife.nightEncounterAge >= skyLife.nightEncounterDur) {
                            skyLife.nightEncounterActive = false
                            skyLife.nightEncounterCooldown = 24.0 + Math.random() * 12.0
                            skyLife.whalePhase = "submerged"
                            skyLife.whaleAge = 0
                            skyLife.whaleNextIn = 14.0 + Math.random() * 8.0
                            skyLife.shipAnimMode = "cruise"
                            skyLife.shipAnimAge = 0
                            skyLife.shipAnimDur = 7.5
                            skyLife.shipSpeedMul = 1.0
                        }
                    } else {
                        // Independent Phantom Ship Animation Cycle (only while manifested as "present")
                        if (skyLife.shipPresence === "present") {
                            skyLife.shipAnimAge += realDt
                            if (skyLife.shipAnimAge >= skyLife.shipAnimDur) {
                                const modes: ReadonlyArray<ShipAnimMode> = [
                                    "cruise",
                                    "lantern_surge",
                                    "spectral_phase",
                                    "cruise",
                                    "broadside",
                                    "anchor_drift",
                                ]
                                const idx = modes.indexOf(skyLife.shipAnimMode)
                                const nextMode = modes[(idx + 1 + Math.floor(Math.random() * 2)) % modes.length]
                                skyLife.shipAnimMode = nextMode
                                skyLife.shipAnimAge = 0
                                skyLife.shipAnimDur =
                                    nextMode === "cruise"
                                        ? 7.5
                                        : nextMode === "broadside"
                                          ? 3.2
                                          : nextMode === "spectral_phase"
                                            ? 4.2
                                            : 4.6
                                skyLife.nightEncounterShotMask = 0
                            }

                            if (skyLife.shipAnimMode === "anchor_drift") skyLife.shipSpeedMul = 0.08
                            else if (skyLife.shipAnimMode === "spectral_phase") skyLife.shipSpeedMul = 0.55
                            else if (skyLife.shipAnimMode === "lantern_surge") skyLife.shipSpeedMul = 1.25
                            else if (skyLife.shipAnimMode === "broadside") {
                                skyLife.shipSpeedMul = 0.45
                                const bu = skyLife.shipAnimAge / Math.max(0.5, skyLife.shipAnimDur)
                                if ((skyLife.nightEncounterShotMask & 1) === 0 && bu >= 0.22) {
                                    skyLife.nightEncounterShotMask |= 1
                                    spawnPhantomSalvo(shipPxX + skyLife.boatDir * Math.round(36 * shipScale), shipPxY, false)
                                }
                                if ((skyLife.nightEncounterShotMask & 2) === 0 && bu >= 0.52) {
                                    skyLife.nightEncounterShotMask |= 2
                                    spawnPhantomSalvo(shipPxX + skyLife.boatDir * Math.round(44 * shipScale), shipPxY + 2, true)
                                }
                            } else {
                                skyLife.shipSpeedMul = 1.0
                            }
                        }

                        // Autonomous Leviathan Multi-Move Lifecycle (calmer intervals + 4 distinct surface/deep behaviors)
                        if (skyLife.whalePhase === "submerged") {
                            skyLife.whaleNextIn -= realDt
                            if (skyLife.whaleNextIn <= 0) {
                                const movePool: ReadonlyArray<WhaleMove> = [
                                    "abyssal_prowl",
                                    "lance_rise",
                                    "tail_slap",
                                    "abyssal_prowl",
                                    "tail_slap",
                                    "lance_rise",
                                    "breach_leap",
                                ]
                                const filteredPool = movePool.filter((m) => m !== skyLife.lastWhaleMove)
                                const chosenMove = filteredPool[Math.floor(Math.random() * filteredPool.length)]
                                skyLife.whaleMove = chosenMove
                                skyLife.lastWhaleMove = chosenMove
                                skyLife.whalePhase = "spout"
                                skyLife.whaleAge = 0
                                skyLife.whaleDur =
                                    chosenMove === "breach_leap"
                                        ? 2.15
                                        : chosenMove === "abyssal_prowl"
                                          ? 4.6
                                          : chosenMove === "lance_rise"
                                            ? 4.8
                                            : 3.8
                                skyLife.whaleNormX = 0.18 + Math.random() * 0.64
                                skyLife.whaleNormY = 0.24 + Math.random() * 0.42
                                skyLife.whaleDir = skyLife.whaleNormX > 0.5 ? -1 : 1
                            }
                        } else {
                            const prevAge = skyLife.whaleAge
                            skyLife.whaleAge += realDt

                            if (skyLife.whaleMove === "tail_slap") {
                                const prevU = prevAge / Math.max(0.2, skyLife.whaleDur)
                                const curU = skyLife.whaleAge / Math.max(0.2, skyLife.whaleDur)
                                if (prevU < 0.76 && curU >= 0.76) {
                                    const { wxBase, wyBase, whaleScale } = getLeviathanMetrics(
                                        scene.artW,
                                        scene.artH,
                                        scene.waterTop,
                                        skyLife.whaleNormX,
                                        skyLife.whaleNormY,
                                        skyLife.whaleDir
                                    )
                                    const slapX = Math.round(wxBase - skyLife.whaleDir * 10 * whaleScale)
                                    if (skyLife.shipPresence !== "absent") {
                                        const slapDist = Math.abs(slapX - shipPxX)
                                        if (slapDist < scene.artW * 0.48) {
                                            const prox = 1 - slapDist / (scene.artW * 0.48)
                                            const pushDir = slapX >= shipPxX ? -1 : 1
                                            skyLife.shipRollVel += pushDir * prox * 1.1
                                            skyLife.shipBobVel -= prox * 4.8 * shipScale
                                        }
                                    }
                                    if (skyLife.bioRipples.length < 8) {
                                        skyLife.bioRipples.push({
                                            x: Math.max(4, Math.min(scene.artW - 4, slapX)),
                                            y: wyBase,
                                            age: 0,
                                            life: 1.65,
                                            maxR: Math.max(18, Math.round(scene.artW * 0.20)),
                                        })
                                    }
                                }
                            } else if (skyLife.whaleMove === "lance_rise") {
                                const prevU = prevAge / Math.max(0.2, skyLife.whaleDur)
                                const curU = skyLife.whaleAge / Math.max(0.2, skyLife.whaleDur)
                                if (prevU < 0.25 && curU >= 0.25) {
                                    const { wxBase, wyBase } = getLeviathanMetrics(
                                        scene.artW,
                                        scene.artH,
                                        scene.waterTop,
                                        skyLife.whaleNormX,
                                        skyLife.whaleNormY,
                                        skyLife.whaleDir
                                    )
                                    if (skyLife.bioRipples.length < 8) {
                                        skyLife.bioRipples.push({
                                            x: wxBase,
                                            y: wyBase,
                                            age: 0,
                                            life: 1.6,
                                            maxR: Math.max(16, Math.round(scene.artW * 0.16)),
                                        })
                                    }
                                }
                            }

                            if (skyLife.whaleAge >= skyLife.whaleDur) {
                                if (skyLife.whaleMove !== "breach_leap") {
                                    skyLife.whalePhase = "submerged"
                                    skyLife.whaleAge = 0
                                    skyLife.whaleNextIn = 15.0 + Math.random() * 11.0
                                } else {
                                    const carryAge = Math.min(0.12, skyLife.whaleAge - skyLife.whaleDur)
                                    if (skyLife.whalePhase === "spout") {
                                        skyLife.whalePhase = "breach"
                                        skyLife.whaleAge = carryAge
                                        skyLife.whaleDur = 2.5
                                        if (skyLife.shipPresence !== "absent") {
                                            const { launchX } = getLeviathanMetrics(
                                                scene.artW,
                                                scene.artH,
                                                scene.waterTop,
                                                skyLife.whaleNormX,
                                                skyLife.whaleNormY,
                                                skyLife.whaleDir
                                            )
                                            const launchDist = Math.abs(launchX - shipPxX)
                                            if (launchDist < scene.artW * 0.42) {
                                                const prox = 1 - launchDist / (scene.artW * 0.42)
                                                const pushDir = launchX >= shipPxX ? -1 : 1
                                                skyLife.shipRollVel += pushDir * prox * 0.72
                                                skyLife.shipBobVel -= prox * 3.5 * shipScale
                                            }
                                        }
                                    } else if (skyLife.whalePhase === "breach") {
                                        skyLife.whalePhase = "splash"
                                        skyLife.whaleAge = carryAge
                                        skyLife.whaleDur = 1.35
                                        const { plungeX, wyBase } = getLeviathanMetrics(
                                            scene.artW,
                                            scene.artH,
                                            scene.waterTop,
                                            skyLife.whaleNormX,
                                            skyLife.whaleNormY,
                                            skyLife.whaleDir
                                        )
                                        if (skyLife.shipPresence !== "absent") {
                                            const splashDist = Math.abs(plungeX - shipPxX)
                                            if (splashDist < scene.artW * 0.48) {
                                                const prox = 1 - splashDist / (scene.artW * 0.48)
                                                const pushDir = plungeX >= shipPxX ? -1 : 1
                                                skyLife.shipRollVel += pushDir * prox * 1.15
                                                skyLife.shipBobVel -= prox * 5.2 * shipScale
                                            }
                                        }
                                        if (skyLife.bioRipples.length < 8) {
                                            skyLife.bioRipples.push({
                                                x: Math.max(4, Math.min(scene.artW - 4, plungeX)),
                                                y: wyBase,
                                                age: 0,
                                                life: 1.6,
                                                maxR: Math.max(18, Math.round(scene.artW * 0.19)),
                                            })
                                        }
                                    } else {
                                        skyLife.whalePhase = "submerged"
                                        skyLife.whaleAge = 0
                                        skyLife.whaleNextIn = 15.0 + Math.random() * 11.0
                                    }
                                }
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
            const shakeAmp = !scene.isDay ? skyLife.screenShakeAmp : 0
            const hasShake = shakeAmp > 0.03
            const padPx = hasShake ? Math.ceil(shakeAmp) * texPx : 0
            const jitterX = hasShake ? Math.round((Math.sin(t * 68) * 0.65 + Math.cos(t * 107) * 0.35) * shakeAmp) * texPx : 0
            const jitterY = hasShake ? Math.round((Math.cos(t * 79) * 0.65 + Math.sin(t * 123) * 0.35) * shakeAmp) * texPx : 0
            const drawX = jitterX - padPx
            const drawY = jitterY - padPx
            const drawW = artW * texPx + padPx * 2
            const drawH = artH * texPx + padPx * 2

            ctx.drawImage(art, 0, 0, artW, artH, drawX, drawY, drawW, drawH)

            // Clean pixel-crisp RGB eclipse pulse & radial corona bloom (for both Night -> Blood and Blood -> Night)
            const isTransFx = !scene.isDay && scene.isBlood && !skyLife.bloodTransDone
            const isExitFx = !scene.isDay && !scene.isBlood && skyLife.bloodExitActive
            const transU = isTransFx
                ? Math.max(0, Math.min(1, skyLife.bloodTransAge / Math.max(0.5, skyLife.bloodTransDur)))
                : 0
            const exitU = isExitFx
                ? Math.max(0, Math.min(1, skyLife.bloodExitAge / Math.max(0.5, skyLife.bloodExitDur)))
                : 0
            const splitPulse =
                isTransFx && transU >= 0.18 && transU < 0.58
                    ? Math.sin(((transU - 0.18) / 0.40) * Math.PI) * (0.85 + 0.15 * Math.sin(t * 26))
                    : isExitFx && exitU >= 0.14 && exitU < 0.54
                      ? Math.sin(((exitU - 0.14) / 0.40) * Math.PI) * (0.68 + 0.12 * Math.sin(t * 22))
                      : 0
            const bloomEnv =
                isTransFx && transU >= 0.14 && transU < 0.78
                    ? Math.sin(((transU - 0.14) / 0.64) * Math.PI)
                    : 0
            const coolBloomEnv =
                isExitFx && exitU >= 0.12 && exitU < 0.80
                    ? Math.sin(((exitU - 0.12) / 0.68) * Math.PI)
                    : 0

            if (splitPulse > 0.04 && abRedCtx && abCyanCtx) {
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

                const splitTex = splitPulse > 0.62 ? 2 : 1
                const shiftPx = splitTex * texPx
                const vertShiftPx = Math.round(Math.sin(t * 36) * splitPulse * 0.55) * texPx

                ctx.save()
                ctx.imageSmoothingEnabled = false
                ctx.globalCompositeOperation = "screen"
                ctx.globalAlpha = Math.min(0.28, (isExitFx ? 0.18 : 0.25) * splitPulse)
                ctx.drawImage(abRedCanvas, 0, 0, artW, artH, drawX - shiftPx, drawY + vertShiftPx, drawW, drawH)
                ctx.globalAlpha = Math.min(0.26, (isExitFx ? 0.24 : 0.20) * splitPulse)
                ctx.drawImage(abCyanCanvas, 0, 0, artW, artH, drawX + shiftPx, drawY - vertShiftPx, drawW, drawH)
                ctx.restore()
            }

            drawHdAbyssalScytheOverlay(
                ctx,
                hdScytheCanvas,
                hdScytheCtx,
                skyLife,
                scene,
                adv,
                t,
                drawX,
                drawY,
                drawW,
                drawH,
                cw,
                texPx
            )

            if (bloomEnv > 0.02 || coolBloomEnv > 0.02) {
                const moonCx = drawX + (scene.mx / Math.max(1, artW)) * drawW
                const moonCy = drawY + (scene.my / Math.max(1, artH)) * drawH
                const env = Math.max(bloomEnv, coolBloomEnv)
                const bloomR = Math.max(drawW, drawH) * (0.28 + 0.34 * env)
                ctx.save()
                ctx.globalCompositeOperation = "screen"
                const bg = ctx.createRadialGradient(moonCx, moonCy, 0, moonCx, moonCy, bloomR)
                if (coolBloomEnv > bloomEnv) {
                    bg.addColorStop(0, `rgba(186, 230, 253, ${(0.30 * coolBloomEnv).toFixed(3)})`)
                    bg.addColorStop(0.45, `rgba(56, 189, 248, ${(0.16 * coolBloomEnv).toFixed(3)})`)
                    bg.addColorStop(1, "rgba(0, 0, 0, 0)")
                } else {
                    bg.addColorStop(0, `rgba(255, 62, 86, ${(0.34 * bloomEnv).toFixed(3)})`)
                    bg.addColorStop(0.45, `rgba(185, 28, 52, ${(0.18 * bloomEnv).toFixed(3)})`)
                    bg.addColorStop(1, "rgba(0, 0, 0, 0)")
                }
                ctx.fillStyle = bg
                ctx.fillRect(0, 0, cw, ch)
                ctx.restore()
            }

            const vigAlpha = Math.min(0.85, (adv.vignette > 0 ? (adv.vignette / 100) * 0.85 : 0) + bloomEnv * 0.24 + coolBloomEnv * 0.14)
            if (vigAlpha > 0.01) {
                const r = Math.sqrt(cw * cw + ch * ch) / 2
                const g = ctx.createRadialGradient(cw / 2, ch / 2, r * 0.35, cw / 2, ch / 2, r)
                g.addColorStop(0, "rgba(0,0,0,0)")
                g.addColorStop(1, bloomEnv > 0.05 && adv.vignette <= 0 ? `rgba(72,4,14,${vigAlpha})` : `rgba(0,0,0,${vigAlpha})`)
                ctx.fillStyle = g
                ctx.fillRect(0, 0, cw, ch)
            }
        }

        const io = new IntersectionObserver(
            (entries) => {
                isInViewport = entries[0]?.isIntersecting ?? false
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

        const initialRect = root.getBoundingClientRect()
        if (initialRect.width > 0 && initialRect.height > 0 && initialRect.bottom > 0 && initialRect.top < (window.innerHeight || 900)) {
            isInViewport = true
            startLoop()
        }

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

