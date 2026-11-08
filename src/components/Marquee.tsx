import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'motion/react';
import {
    Scene,
    PerspectiveCamera,
    WebGLRenderer,
    BoxGeometry,
    SkinnedMesh,
    MeshStandardMaterial,
    Texture,
    Vector3,
    Quaternion,
    Bone,
    Skeleton,
    Float32BufferAttribute,
    Uint16BufferAttribute,
    FrontSide,
    RepeatWrapping,
    LinearFilter,
    SRGBColorSpace,
    RGBAFormat,
    Color,
    DirectionalLight,
    AmbientLight,
    PlaneGeometry,
    Mesh,
    Group,
    ShadowMaterial,
    PCFShadowMap,
} from "three";

// Asset imports
import figmaLogo from '../assets/figma.png';
import reactLogo from '../assets/react.png';
import tsLogo from '../assets/typescript.png';
import framerLogo from '../assets/framer.png';
import jsLogo from '../assets/javascript.png';
import phpLogo from '../assets/php.png';
import gitLogo from '../assets/git.png';
import githubLogo from '../assets/github.png';
import geminiLogo from '../assets/gemini.png';
import gsapLogo from '../assets/gsap.png';
import vercelLogo from '../assets/vercel.png';
import laravelLogo from '../assets/laravel.png';

const TOOLS = [
  { name: 'Figma', logo: figmaLogo, desc: 'Collaborative interface design & high-fidelity prototyping.' },
  { name: 'React', logo: reactLogo, desc: 'Component-based framework for high-performance user interfaces.' },
  { name: 'TypeScript', logo: tsLogo, desc: 'Strongly typed superset of JavaScript for robust engineering.' },
  { name: 'Framer', logo: framerLogo, desc: 'Production-grade animation and interactive layout engine.' },
  { name: 'JavaScript', logo: jsLogo, desc: 'The core language of modern, interactive web applications.' },
  { name: 'PHP', logo: phpLogo, desc: 'Robust server-side backend logic and application workflows.' },
  { name: 'Laravel', logo: laravelLogo, desc: 'Elegant PHP web application framework with expressive, beautiful syntax.' },
  { name: 'GitHub', logo: githubLogo, desc: 'Cloud software collaboration and complete history tracking.' },
  { name: 'Git', logo: gitLogo, desc: 'Distributed source control system to coordinate development.' },
  { name: 'Gemini', logo: geminiLogo, desc: 'Google\'s next-generation multimodal artificial intelligence suite.' },
  { name: 'GSAP', logo: gsapLogo, desc: 'Supercharged timeline-based JavaScript animation controller.' },
  { name: 'Vercel', logo: vercelLogo, desc: 'Cloud platform for frontend developers, optimizing speed and scale.' },
];

const TOOL_COLORS: Record<string, { bg: string, back: string }> = {
  'Figma': { bg: '#18181B', back: '#F24E1E' },
  'React': { bg: '#0F1115', back: '#00D8FF' },
  'TypeScript': { bg: '#1E293B', back: '#3178C6' },
  'Framer': { bg: '#111111', back: '#0055FF' },
  'JavaScript': { bg: '#F7DF1E', back: '#1E1E1E' },
  'PHP': { bg: '#232531', back: '#8993C1' },
  'Laravel': { bg: '#181616', back: '#FF2D20' },
  'GitHub': { bg: '#475569', back: '#1F2328' },
  'Git': { bg: '#1E1B1B', back: '#F05032' },
  'Gemini': { bg: '#0F0C1B', back: '#7A1FA2' },
  'GSAP': { bg: '#0A0E0B', back: '#0AE448' },
  'Vercel': { bg: '#4A5568', back: '#111111' }
};

const ROTATIONS = [245, 220, 255, 230, 250, 215, 240, 260, 225, 250, 235, 245];

// Helper to generate the sticker texture dynamically via Canvas
const generateStickerTexture = (logoSrc: string, bgColor: string): Promise<string> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(logoSrc);
      return;
    }

    // Fill background with solid color
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);

    // Load the logo image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const padding = 65; // safe padding for logo
      const maxDim = 256 - padding * 2;
      let w = img.width;
      let h = img.height;
      
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = w * ratio;
      h = h * ratio;
      
      const x = (256 - w) / 2;
      const y = (256 - h) / 2;
      
      ctx.drawImage(img, x, y, w, h);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      resolve(logoSrc);
    };
    img.src = logoSrc;
  });
};

// ============================================================================
// STICKER PEELING THREE.JS COMPONENT (Originkit)
// ============================================================================

const CAMERA_DISTANCE = 1200;
const CAMERA_NEAR = 100;
const CAMERA_FAR = 2000;
const STICKER_DEPTH = 0.003;
const CANVAS_SCALE = 3;

// Reduced Grid sizes for solid mobile performance & WebGL compatibility
const BONE_GRID_X = 15;
const BONE_GRID_Y = 15;
const SEGMENTS_W = 40;
const SEGMENTS_H = 40;

const FIXED_CURL_RADIUS = 0.15;
const FIXED_CURL_FACTOR = 0.65;

const _scratchQuat = new Quaternion();
const _scratchRotAxis = new Vector3();

function calculateCameraFov(width: number, height: number, distance: number): number {
    const aspect = width / height;
    return 2 * Math.atan(width / aspect / (2 * distance)) * (180 / Math.PI);
}

function mapLinear(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
    if (inMax === inMin) return outMin;
    const t = (value - inMin) / (inMax - inMin);
    return outMin + t * (outMax - outMin);
}

function mapInternalRadiusToUIValue(ui: number): number {
    const clamped = Math.max(0.1, Math.min(1, ui));
    return mapLinear(clamped, 0.1, 1, 0.05, 1 / Math.PI);
}

function resolveTokenColor(input: string): string {
    return input;
}

function parseColorToRgba(input: string): { r: number; g: number; b: number; a: number } {
    if (!input) return { r: 0, g: 0, b: 0, a: 1 };
    const str = input.trim();
    const hex = str.replace(/^#/, "");
    if (hex.length === 6) {
        return {
            r: parseInt(hex.slice(0, 2), 16) / 255,
            g: parseInt(hex.slice(2, 4), 16) / 255,
            b: parseInt(hex.slice(4, 6), 16) / 255,
            a: 1,
        };
    }
    return { r: 0, g: 0, b: 0, a: 1 };
}

function makeBackTextureViewConsistent(tex: any, frontTex: any): any {
    if (!tex) return null;
    const out = tex === frontTex && typeof tex.clone === "function" ? tex.clone() : tex;
    out.wrapS = RepeatWrapping;
    out.repeat.x = -1;
    out.offset.x = 1;
    out.needsUpdate = true;
    return out;
}

export function StickerPeeling(__props: {
    image: string;
    imageWidth?: number;
    imageHeight?: number;
    curlRotation?: number;
    hoverPeel?: number;
    pressPeel?: number;
    backColor?: string;
    style?: React.CSSProperties;
}) {
    const {
        image,
        imageWidth = 140,
        imageHeight = 140,
        curlRotation = 240,
        hoverPeel = 45,
        pressPeel = 64,
        backColor = "#000000",
        style,
    } = __props;

    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<any>(null);
    const rendererRef = useRef<any>(null);
    const cameraRef = useRef<any>(null);
    const meshRef = useRef<any>(null);
    const groupRef = useRef<any>(null);
    const bonesRef = useRef<any[]>([]);
    const bonesInitialPositionsRef = useRef<any[]>([]);
    const loadedImageRef = useRef<HTMLImageElement | null>(null);
    const imageLoadAbortRef = useRef(false);
    const lightRef = useRef<any>(null);
    const ambientLightRef = useRef<any>(null);
    const backgroundPlaneRef = useRef<any>(null);
    const curlRotationRef = useRef(curlRotation);
    const pendingUpdateRef = useRef(false);
    const lastBuiltSizeRef = useRef<{ width: number; height: number } | null>(null);
    const isAnimatingRef = useRef(false);
    const renderLoopIdRef = useRef<number | null>(null);

    const [sceneReady, setSceneReady] = useState(false);

    const curlAmountMotion = useMotionValue(0);
    const animatedCurlRef = useRef({ amount: 0 });

    const createStickerGeometry = useCallback(
        (width: number, height: number, gridX: number, gridY: number) => {
            const geometry = new BoxGeometry(
                width,
                height,
                STICKER_DEPTH,
                SEGMENTS_W,
                SEGMENTS_H,
                1
            );

            const position = geometry.attributes.position;
            const vertex = new Vector3();
            const skinIndexes: number[] = [];
            const skinWeights: number[] = [];

            for (let i = 0; i < position.count; i++) {
                vertex.fromBufferAttribute(position, i);

                const normalizedX = (vertex.x + width / 2) / width;
                const normalizedY = (vertex.y + height / 2) / height;
                const gridXPos = normalizedX * (gridX - 1);
                const gridYPos = normalizedY * (gridY - 1);
                const x0 = Math.floor(gridXPos);
                const y0 = Math.floor(gridYPos);
                const x1 = Math.min(x0 + 1, gridX - 1);
                const y1 = Math.min(y0 + 1, gridY - 1);
                const tx = gridXPos - x0;
                const ty = gridYPos - y0;

                const idx00 = y0 * gridX + x0;
                const idx10 = y0 * gridX + x1;
                const idx01 = y1 * gridX + x0;
                const idx11 = y1 * gridX + x1;

                skinIndexes.push(idx00, idx10, idx01, idx11);
                skinWeights.push(
                    (1 - tx) * (1 - ty),
                    tx * (1 - ty),
                    (1 - tx) * ty,
                    tx * ty
                );
            }

            geometry.setAttribute(
                "skinIndex",
                new Uint16BufferAttribute(skinIndexes, 4)
            );
            geometry.setAttribute(
                "skinWeight",
                new Float32BufferAttribute(skinWeights, 4)
            );
            geometry.computeVertexNormals();
            return geometry;
        },
        []
    );

    const renderFrame = useCallback(() => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
        const gl = rendererRef.current.getContext();
        if (!gl || gl.isContextLost()) return;

        if (meshRef.current?.skeleton) {
            meshRef.current.updateMatrixWorld(true);
            meshRef.current.skeleton.bones.forEach((bone: any) => {
                if (bone && typeof bone.updateMatrixWorld === "function") {
                    bone.updateMatrixWorld(true);
                }
            });
            meshRef.current.skeleton.update();
        }
        rendererRef.current.render(sceneRef.current, cameraRef.current);
    }, []);

    const startRenderLoop = useCallback(() => {
        if (isAnimatingRef.current) return;
        isAnimatingRef.current = true;
        const loop = () => {
            if (!isAnimatingRef.current) return;
            renderFrame();
            renderLoopIdRef.current = requestAnimationFrame(loop);
        };
        renderLoopIdRef.current = requestAnimationFrame(loop);
    }, [renderFrame]);

    const stopRenderLoop = useCallback(() => {
        isAnimatingRef.current = false;
        if (renderLoopIdRef.current !== null) {
            cancelAnimationFrame(renderLoopIdRef.current);
            renderLoopIdRef.current = null;
        }
        requestAnimationFrame(() => renderFrame());
    }, [renderFrame]);

    const createBackTexture = useCallback(
        (img: HTMLImageElement, backColorValue: string) => {
            const backCanvas = document.createElement("canvas");
            backCanvas.width = img.width;
            backCanvas.height = img.height;
            const backCtx = backCanvas.getContext("2d");
            if (!backCtx) return null;

            const resolved = resolveTokenColor(backColorValue);
            const { r, g, b, a: backA } = parseColorToRgba(resolved);
            const backR = Math.round(r * 255);
            const backG = Math.round(g * 255);
            const backB = Math.round(b * 255);

            backCtx.drawImage(img, 0, 0);
            const imageData = backCtx.getImageData(0, 0, img.width, img.height);

            for (let i = 0; i < imageData.data.length; i += 4) {
                const imgR = imageData.data[i];
                const imgG = imageData.data[i + 1];
                const imgB = imageData.data[i + 2];

                if (backA >= 1) {
                    imageData.data[i] = backR;
                    imageData.data[i + 1] = backG
                    imageData.data[i + 2] = backB;
                } else if (backA > 0) {
                    imageData.data[i] = Math.round(backR * backA + imgR * (1 - backA));
                    imageData.data[i + 1] = Math.round(backG * backA + imgG * (1 - backA));
                    imageData.data[i + 2] = Math.round(backB * backA + imgB * (1 - backA));
                }
            }

            backCtx.putImageData(imageData, 0, 0);
            const tex = new Texture(backCanvas);
            tex.needsUpdate = true;
            tex.minFilter = LinearFilter;
            tex.colorSpace = SRGBColorSpace;
            tex.format = RGBAFormat;
            return tex;
        },
        []
    );

    const setupScene = useCallback(() => {
        if (!canvasRef.current || !containerRef.current) return null;

        const meshW = imageWidth;
        const meshH = imageHeight;
        if (meshW <= 0 || meshH <= 0) return null;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const canvasWidth = meshW * CANVAS_SCALE;
        const canvasHeight = meshH * CANVAS_SCALE;

        const scene = new Scene();
        sceneRef.current = scene;

        const camera = new PerspectiveCamera(
            calculateCameraFov(canvasWidth, canvasHeight, CAMERA_DISTANCE),
            canvasWidth / canvasHeight,
            CAMERA_NEAR,
            CAMERA_FAR
        );
        camera.position.set(0, 0, CAMERA_DISTANCE);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        if (rendererRef.current) {
            try {
                rendererRef.current.dispose();
            } catch (_) {}
            rendererRef.current = null;
        }

        let gl: WebGLRenderingContext | null = null;
        try {
            gl = (canvasRef.current.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" }) ||
                  canvasRef.current.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" })) as WebGLRenderingContext | null;
        } catch {
            gl = null;
        }

        if (!gl || gl.isContextLost()) {
            return null;
        }

        let renderer: any;
        try {
            renderer = new WebGLRenderer({
                canvas: canvasRef.current,
                context: gl,
                alpha: true,
                antialias: false,
                powerPreference: "high-performance",
            });
            renderer.setSize(Math.round(canvasWidth * dpr), Math.round(canvasHeight * dpr), false);
            renderer.setPixelRatio(1);
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = PCFShadowMap;
            rendererRef.current = renderer;
        } catch (_) {
            return null;
        }

        canvasRef.current.style.width = `${canvasWidth}px`;
        canvasRef.current.style.height = `${canvasHeight}px`;

        const geometry = createStickerGeometry(meshW, meshH, BONE_GRID_X, BONE_GRID_Y);

        const bones: any[] = [];
        const boneSpacingX = meshW / (BONE_GRID_X - 1);
        const boneSpacingY = meshH / (BONE_GRID_Y - 1);
        for (let y = 0; y < BONE_GRID_Y; y++) {
            for (let x = 0; x < BONE_GRID_X; x++) {
                const bone = new Bone();
                bone.position.x = -meshW / 2 + x * boneSpacingX;
                bone.position.y = -meshH / 2 + y * boneSpacingY;
                bone.position.z = 0;
                bones.push(bone);
            }
        }
        bonesRef.current = bones;
        bonesInitialPositionsRef.current = bones.map((b) => b.position.clone());

        const skeleton = new Skeleton(bones);
        const backColorRgba = parseColorToRgba(resolveTokenColor(backColor));

        const frontMaterial = new MeshStandardMaterial({
            color: 0xffffff,
            side: FrontSide,
            transparent: true,
            roughness: 0.25,
            metalness: 0.2,
            emissive: 0xffffff,
            emissiveIntensity: 0.8,
        });
        const backMaterial = new MeshStandardMaterial({
            color: 0xffffff,
            side: FrontSide,
            transparent: true,
            roughness: 0.35,
            metalness: 0,
            emissive: 0xffffff,
            emissiveIntensity: 0.3,
        });
        const sideMaterial = new MeshStandardMaterial({
            color: new Color(backColorRgba.r, backColorRgba.g, backColorRgba.b),
            transparent: true,
            opacity: 1,
            roughness: 0.1,
            metalness: 0,
        });

        const materials = [
            sideMaterial,
            sideMaterial,
            sideMaterial,
            sideMaterial,
            frontMaterial,
            backMaterial,
        ];

        const mesh = new SkinnedMesh(geometry, materials);
        mesh.frustumCulled = false;
        bones.forEach((bone) => {
            mesh.add(bone);
            bone.updateMatrixWorld(true);
        });
        mesh.bind(skeleton);
        mesh.updateMatrixWorld(true);
        skeleton.update();
        mesh.castShadow = true;
        mesh.receiveShadow = false;

        const group = new Group();
        groupRef.current = group;
        mesh.position.set(0, 0, 0);
        group.add(mesh);
        meshRef.current = mesh;
        lastBuiltSizeRef.current = { width: meshW, height: meshH };
        scene.add(group);

        const ambientLight = new AmbientLight(0xffffff, 0.7);
        ambientLightRef.current = ambientLight;
        scene.add(ambientLight);

        const directionalLight = new DirectionalLight(0xffffff, 1.8);
        directionalLight.position.set(-200, 150, 400);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        directionalLight.shadow.camera.near = 1;
        directionalLight.shadow.camera.far = 2000;
        directionalLight.shadow.bias = -0.0001;
        directionalLight.shadow.radius = 4;

        const baseShadowSize = Math.max(canvasWidth, canvasHeight);
        const shadowCameraSize = Math.max(baseShadowSize, baseShadowSize * (3.5 / CANVAS_SCALE));
        directionalLight.shadow.camera.left = -shadowCameraSize / 2;
        directionalLight.shadow.camera.right = shadowCameraSize / 2;
        directionalLight.shadow.camera.top = shadowCameraSize / 2;
        directionalLight.shadow.camera.bottom = -shadowCameraSize / 2;
        lightRef.current = directionalLight;
        scene.add(directionalLight);

        const shadowMat = new ShadowMaterial({
            opacity: 0.15,
            color: new Color(0, 0, 0),
        });
        const planeGeometry = new PlaneGeometry(shadowCameraSize, shadowCameraSize);
        const backgroundPlane = new Mesh(planeGeometry, shadowMat);
        backgroundPlane.receiveShadow = true;
        backgroundPlane.position.set(0, 0, -1);
        backgroundPlaneRef.current = backgroundPlane;
        scene.add(backgroundPlane);

        renderer.render(scene, camera);
        setSceneReady(true);
        return { scene, camera, renderer, mesh, bones };
    }, [
        createStickerGeometry,
        backColor,
        imageWidth,
        imageHeight,
    ]);

    const loadTexture = useCallback(() => {
        if (!image || !meshRef.current) {
            return;
        }
        imageLoadAbortRef.current = false;

        const img = new Image();
        img.crossOrigin = "anonymous";

        img.onload = () => {
            if (imageLoadAbortRef.current || !meshRef.current) return;
            loadedImageRef.current = img;

            if (!meshRef.current?.material) return;

            const materials = meshRef.current.material as any[];
            const hasTexture = Array.isArray(materials) && materials[4]?.map;
            let texture: any;

            if (hasTexture) {
                texture = materials[4].map;
                if (texture) texture.needsUpdate = true;
            } else {
                texture = new Texture(img);
                texture.needsUpdate = true;
                texture.minFilter = LinearFilter;
                texture.colorSpace = SRGBColorSpace;
                texture.format = RGBAFormat;
            }

            const backColorRgba = parseColorToRgba(resolveTokenColor(backColor));
            const rawBackTexture = backColorRgba.a <= 0 ? texture : createBackTexture(img, backColor);
            const backTexture = makeBackTextureViewConsistent(rawBackTexture, texture);

            if (Array.isArray(materials)) {
                if (materials[4]) {
                    materials[4].map = texture;
                    materials[4].transparent = true;
                    materials[4].alphaTest = 0.01;
                    materials[4].emissiveMap = texture;
                    materials[4].emissive = new Color(0xffffff);
                    materials[4].emissiveIntensity = 0.8;
                    materials[4].needsUpdate = true;
                }
                if (materials[5]) {
                    if (backTexture) {
                        materials[5].map = backTexture;
                        materials[5].transparent = true;
                        materials[5].alphaTest = 0.01;
                        if (backColorRgba.a <= 0) {
                            materials[5].emissiveMap = texture;
                            materials[5].emissive = new Color(0xffffff);
                            materials[5].emissiveIntensity = 0.8;
                        }
                    }
                    materials[5].needsUpdate = true;
                }
                for (let i = 0; i < 4; i++) {
                    if (materials[i] && texture) {
                        materials[i].map = texture;
                        materials[i].transparent = true;
                        materials[i].alphaTest = 0.01;
                        materials[i].emissiveMap = texture;
                        materials[i].emissive = new Color(0xffffff);
                        materials[i].emissiveIntensity = 0.8;
                        materials[i].needsUpdate = true;
                    }
                }
            }

            setSceneReady(true);

            if (!imageLoadAbortRef.current && meshRef.current) {
                requestAnimationFrame(() => {
                    if (imageLoadAbortRef.current || !meshRef.current) return;
                    (meshRef.current.material as any[]).forEach((mat: any) => {
                        if (mat) {
                            mat.needsUpdate = true;
                            if (mat.map) mat.map.needsUpdate = true;
                        }
                    });
                    meshRef.current.updateMatrixWorld(true);
                    meshRef.current.skeleton?.update();
                    updateBones();
                    renderFrame();
                });
            }
        };

        img.src = image;
    }, [image, backColor, createBackTexture, renderFrame]);

    const updateBones = useCallback(() => {
        if (!bonesRef.current.length || !meshRef.current || !bonesInitialPositionsRef.current.length) return;
        if (!meshRef.current.skeleton) return;

        const skeletonBones = meshRef.current.skeleton.bones;
        if (!skeletonBones?.length) return;

        meshRef.current.updateMatrixWorld(true);
        skeletonBones.forEach((bone: any) => {
            if (bone && typeof bone.updateMatrixWorld === "function") bone.updateMatrixWorld(true);
        });
        meshRef.current.skeleton.update();

        const bones = bonesRef.current;
        const initialPositions = bonesInitialPositionsRef.current;
        const amount = Math.min(1, Math.max(0, animatedCurlRef.current.amount));
        const curlStart = 1 - amount;
        const curlFactor = amount <= 0 ? 1e-4 : FIXED_CURL_FACTOR;
        const r = mapInternalRadiusToUIValue(FIXED_CURL_RADIUS);

        const { geometry } = meshRef.current;
        const width: number = geometry.parameters.width;
        const height: number = geometry.parameters.height;

        const curlRotationRad = curlRotationRef.current * (Math.PI / 180);
        const dirX = Math.cos(curlRotationRad);
        const dirY = Math.sin(curlRotationRad);

        _scratchRotAxis.set(-dirY, dirX, 0).normalize();

        const halfWidth = width / 2;
        const halfHeight = height / 2;
        const maxDistAlongDir = Math.max(
            halfWidth * dirX + halfHeight * dirY,
            halfWidth * dirX - halfHeight * dirY,
            -halfWidth * dirX + halfHeight * dirY,
            -halfWidth * dirX - halfHeight * dirY
        );
        const diagonalLength = Math.sqrt(width * width + height * height);
        const maxDistFromCenter = diagonalLength / 2;
        const foldOffset = -maxDistAlongDir + curlStart * 2 * maxDistAlongDir;

        const radiusWorld = r * maxDistFromCenter;
        const RPrime = radiusWorld / curlFactor;
        const arcLimit = Math.PI * radiusWorld;

        for (let i = 0; i < bones.length; i++) {
            const bone = bones[i];
            const initialPos = initialPositions[i];
            const distOnDir = initialPos.x * dirX + initialPos.y * dirY;
            const signedDist = distOnDir - foldOffset;

            if (signedDist > 0) {
                let xRel: number, zRel: number, finalAngle: number;

                const angle_s = (signedDist * curlFactor) / radiusWorld;
                if (signedDist <= arcLimit) {
                    xRel = RPrime * Math.sin(angle_s);
                    zRel = RPrime * (1 - Math.cos(angle_s));
                    finalAngle = angle_s;
                } else {
                    const Phi = Math.PI * curlFactor;
                    const xArcEnd = RPrime * Math.sin(Phi);
                    const zArcEnd = RPrime * (1 - Math.cos(Phi));
                    const extra = signedDist - arcLimit;
                    xRel = xArcEnd + extra * Math.cos(Phi);
                    zRel = zArcEnd + extra * Math.sin(Phi);
                    finalAngle = Phi;
                }

                const dx = xRel - signedDist;
                bone.position.x = initialPos.x + dx * dirX;
                bone.position.y = initialPos.y + dx * dirY;
                bone.position.z = initialPos.z + zRel;
                _scratchQuat.setFromAxisAngle(_scratchRotAxis, -finalAngle);
                bone.quaternion.copy(_scratchQuat);
            } else {
                bone.position.copy(initialPos);
                bone.quaternion.identity();
            }
        }

        meshRef.current.skeleton?.update();
    }, []);

    const scheduleBoneUpdate = useCallback(() => {
        if (pendingUpdateRef.current) return;
        pendingUpdateRef.current = true;
        requestAnimationFrame(() => {
            pendingUpdateRef.current = false;
            updateBones();
        });
    }, [updateBones]);

    // Track Framer Motion value
    useEffect(() => {
        const unsubscribe = curlAmountMotion.on("change", (latest) => {
            animatedCurlRef.current.amount = latest;
            scheduleBoneUpdate();
        });
        return () => unsubscribe();
    }, [curlAmountMotion, scheduleBoneUpdate]);

    const animateCurlTo = useCallback((targetNormalized: number) => {
        startRenderLoop();
        animate(curlAmountMotion, targetNormalized, {
            type: "spring",
            stiffness: 100,
            damping: 15,
            onComplete: () => stopRenderLoop(),
        });
    }, [curlAmountMotion, startRenderLoop, stopRenderLoop]);

    const handlePointerEnter = useCallback(() => {
        animateCurlTo(hoverPeel / 100);
    }, [hoverPeel, animateCurlTo]);

    const handlePointerLeave = useCallback(() => {
        animateCurlTo(0);
    }, [animateCurlTo]);

    const handlePointerDown = useCallback(() => {
        animateCurlTo(pressPeel / 100);
    }, [pressPeel, animateCurlTo]);

    const handlePointerUp = useCallback(() => {
        animateCurlTo(hoverPeel / 100);
    }, [hoverPeel, animateCurlTo]);

    const cleanupScene = useCallback(() => {
        stopRenderLoop();
        setSceneReady(false);
        if (meshRef.current) {
            const oldMesh = meshRef.current;
            groupRef.current?.remove(oldMesh);
            sceneRef.current?.remove(oldMesh);
            oldMesh.geometry?.dispose();
            if (Array.isArray(oldMesh.material)) {
                oldMesh.material.forEach((mat: any) => {
                    mat.map?.dispose();
                    mat.dispose();
                });
            }
            oldMesh.skeleton?.bones.forEach((bone: any) => bone.parent?.remove(bone));
            meshRef.current = null;
        }
        bonesRef.current = [];
        bonesInitialPositionsRef.current = [];
        groupRef.current = null;
        if (rendererRef.current) {
            try {
                rendererRef.current.dispose();
            } catch (_) {}
            rendererRef.current = null;
        }
        if (sceneRef.current) {
            try {
                sceneRef.current.clear();
            } catch (_) {}
            sceneRef.current = null;
        }
        cameraRef.current = null;
        lightRef.current = null;
        ambientLightRef.current = null;
        backgroundPlaneRef.current = null;
        loadedImageRef.current = null;
        imageLoadAbortRef.current = true;
    }, [stopRenderLoop]);

    useEffect(() => {
        const sceneSetup = setupScene();
        if (sceneSetup && meshRef.current) {
            meshRef.current.skeleton?.update();
            updateBones();
            renderFrame();
            loadTexture();
        }
        return () => cleanupScene();
    }, [setupScene, loadTexture, updateBones, renderFrame, cleanupScene]);

    useEffect(() => {
        curlRotationRef.current = curlRotation;
        if (!meshRef.current || !bonesRef.current.length) return;
        updateBones();
        renderFrame();
    }, [curlRotation, updateBones, renderFrame]);

    const offsetPercent = ((CANVAS_SCALE - 1) / 2) * 100;

    return (
        <div
            ref={containerRef}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            style={{
                ...style,
                position: "relative",
                width: imageWidth,
                height: imageHeight,
                overflow: "visible",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "transparent",
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    top: `-${offsetPercent}%`,
                    left: `-${offsetPercent}%`,
                    display: sceneReady ? "block" : "none",
                    pointerEvents: "none",
                }}
            />
            {!sceneReady && (
                <img
                    src={image}
                    alt="Sticker"
                    className="w-full h-full object-contain pointer-events-none select-none rounded-2xl"
                    loading="lazy"
                />
            )}
        </div>
    );
}

// ============================================================================
// STICKER ITEM CONTAINER
// ============================================================================

interface StickerItemProps {
  tool: typeof TOOLS[0];
  isDarkMode: boolean;
  texture: string | null;
  rotation: number;
  size: number;
  colorCfg: { bg: string; back: string };
  key?: string | number;
  index: number;
  isMobile?: boolean;
}

const StickerItem = ({
  tool,
  isDarkMode,
  texture,
  rotation,
  size,
  colorCfg,
  index,
  isMobile = false,
}: StickerItemProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const itemRef = useRef<HTMLDivElement>(null);

  const handlePointerEnter = () => {
    if (itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const halfTooltipWidth = vw < 640 ? 90 : 112;

      if (rect.left + rect.width / 2 < halfTooltipWidth + 12) {
        setAlign('left');
      } else if (rect.left + rect.width / 2 > vw - (halfTooltipWidth + 12)) {
        setAlign('right');
      } else {
        setAlign('center');
      }
    }
    setIsHovered(true);
  };

  let alignClasses = "left-1/2 -translate-x-1/2 text-center";
  if (align === 'left') {
    alignClasses = "left-0 translate-x-0 text-left";
  } else if (align === 'right') {
    alignClasses = "right-0 left-auto translate-x-0 text-right";
  }

  return (
    <motion.div
      ref={itemRef}
      initial={{ opacity: 0, scale: 0.3, y: 50, rotate: index % 2 === 0 ? -12 : 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ 
        type: "spring",
        stiffness: 85,
        damping: 13,
        delay: index * 0.04
      }}
      className="relative flex items-center justify-center p-2"
      onMouseEnter={handlePointerEnter}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handlePointerEnter}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`absolute bottom-full mb-3 w-48 sm:w-60 max-w-[calc(100vw-2rem)] pointer-events-none z-50 ${alignClasses}`}
          >
            <div className={`p-2.5 sm:p-3 rounded-xl border backdrop-blur-xl transition-all duration-200 text-left shadow-2xl ${
              isDarkMode 
                ? 'bg-zinc-900/80 border-white/10 ring-1 ring-black/50 text-zinc-100 shadow-black/80' 
                : 'bg-white/85 border-zinc-200/80 ring-1 ring-white/60 text-zinc-900 shadow-zinc-900/10'
            }`}>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-1.5 h-1.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: colorCfg.back }} />
                <div className={`font-sans text-xs font-semibold tracking-tight ${
                  isDarkMode ? 'text-zinc-100' : 'text-zinc-900'
                }`}>
                  {tool.name}
                </div>
              </div>
              <div className={`font-sans text-[11px] leading-normal font-normal ${
                isDarkMode ? 'text-zinc-300' : 'text-zinc-600'
              }`}>
                {tool.desc}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 3D Sticker Container */}
      <div 
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center select-none"
      >
        {texture && !isMobile ? (
          <StickerPeeling
            image={texture}
            imageWidth={size}
            imageHeight={size}
            backColor={colorCfg.back}
            curlRotation={rotation}
            hoverPeel={45}
            pressPeel={70}
            style={{
              transform: `rotate(${rotation - 240}deg)`, // Apply organic desktop tilt
            }}
          />
        ) : (
          <div
            style={{
              width: size,
              height: size,
              backgroundColor: colorCfg.bg,
              transform: `rotate(${rotation - 240}deg)`,
            }}
            className="flex items-center justify-center shadow-lg border border-transparent transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer relative rounded-2xl"
          >
            <img
              src={tool.logo}
              alt={tool.name}
              className="w-12 h-12 object-contain"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================================================
// MAIN MARQUEE REFACTOR
// ============================================================================

export const Marquee = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const [textures, setTextures] = useState<Record<string, string>>({});
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Responsive design check
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pre-generate solid background textures for all tools on mount
  useEffect(() => {
    // Mobile devices do not use 3D peel stickers, so skip texture generation entirely
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return;
    }

    let isCancelled = false;

    // Yield to the main thread during initial page load so hero and layout paint instantly
    const timer = setTimeout(() => {
      const loadChunked = async () => {
        const loaded: Record<string, string> = {};
        for (const tool of TOOLS) {
          if (isCancelled) return;
          try {
            const colorCfg = TOOL_COLORS[tool.name] || { bg: '#222222' };
            const dataUrl = await generateStickerTexture(tool.logo, colorCfg.bg);
            if (isCancelled) return;
            loaded[tool.name] = dataUrl;
            // Progressive yield between stickers
            await new Promise((r) => setTimeout(r, 20));
          } catch (e) {
            loaded[tool.name] = tool.logo;
          }
        }
        if (!isCancelled) {
          setTextures(loaded);
        }
      };

      if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        (window as any).requestIdleCallback(() => loadChunked(), { timeout: 3000 });
      } else {
        loadChunked();
      }
    }, 1500);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Dynamic scale calculation to ensure stickers are perfectly sized and never wrap on desktops/tablets
  const size = windowWidth < 380 
    ? 76 
    : windowWidth < 480 
      ? 86 
      : windowWidth < 640 
        ? 100 
        : windowWidth < 768 
          ? 108 
          : windowWidth < 1024 
            ? 110 
            : windowWidth < 1280 
              ? 135 
              : 155;

  // Split into Row 1 & Row 2 for a beautifully staggered developer deck
  const row1 = TOOLS.slice(0, 6);
  const row2 = TOOLS.slice(6, 12);
  const isMobile = windowWidth < 768;

  return (
    <div className="w-full py-6 sm:py-10 md:py-14 flex flex-col items-center justify-center relative overflow-visible select-none">
      
      {/* Centered Section Title - Elevated higher up on mobile & desktop */}
      <div className="flex flex-col items-center justify-center text-center relative -translate-y-14 sm:-translate-y-16 md:-translate-y-18 lg:-translate-y-20 mb-0 px-4 z-20 pointer-events-none">
        <h2 className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light tracking-tighter ${
          isDarkMode ? "text-white" : "text-zinc-900"
        }`}>
          Skills &amp; <em className="font-display italic" style={{ color: "var(--theme-color-hex)" }}>Technologies</em>
        </h2>
      </div>

      {/* Sticker Layout Container - Thin padding on sides to prevent wrapping */}
      <div className="flex flex-col gap-3 sm:gap-5 md:gap-12 lg:gap-16 items-center justify-center w-full max-w-7xl mx-auto px-1 sm:px-2 md:px-3 overflow-visible">
        
        {/* Row 1 */}
        <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4 md:gap-4 lg:gap-8 xl:gap-10 w-full overflow-visible">
          {row1.map((tool, index) => (
            <StickerItem
              key={tool.name}
              tool={tool}
              isDarkMode={isDarkMode}
              texture={textures[tool.name] || null}
              rotation={ROTATIONS[index]}
              size={size}
              colorCfg={TOOL_COLORS[tool.name]}
              index={index}
              isMobile={isMobile}
            />
          ))}
        </div>

        {/* Row 2 */}
        <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4 md:gap-4 lg:gap-8 xl:gap-10 w-full overflow-visible">
          {row2.map((tool, index) => (
            <StickerItem
              key={tool.name}
              tool={tool}
              isDarkMode={isDarkMode}
              texture={textures[tool.name] || null}
              rotation={ROTATIONS[index + 6]}
              size={size}
              colorCfg={TOOL_COLORS[tool.name]}
              index={index + 6}
              isMobile={isMobile}
            />
          ))}
        </div>

      </div>

    </div>
  );
};
