import { useEffect, useRef } from "react";
import * as THREE from 'three';
import toothGlbUrl from "../assets/models/object_0.glb?url";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

const laserVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Renders a crisp glowing laser line with soft falloff and subtle traveling pulse
const laserFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorCore;
  uniform vec3 uColorGlow;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    // Distance from center of the strip (vUv.y in [0, 1])
    float d = abs(vUv.y - 0.5) * 2.0;

    // Tight bright laser core + wider soft aura
    float core = smoothstep(0.28, 0.0, d);
    float aura = pow(clamp(1.0 - d, 0.0, 1.0), 2.4);

    // Subtle energy wave traveling along the edge (vUv.x)
    float wave = 0.85 + 0.15 * sin(vUv.x * 12.5663 - uTime * 3.0);

    vec3 col = mix(uColorGlow * aura * 0.9, uColorCore * 1.6, core) * wave * uIntensity;
    float alpha = clamp(aura * 0.65 + core * 0.95, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

// Renders glowing star/node flares at the bounding box corners
const nodeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float dist = length(p);
    if (dist > 1.0) discard;

    float pulse = 0.85 + 0.15 * sin(uTime * 4.0);
    float radial = pow(1.0 - dist, 2.5);

    // Subtle cross-flare like a laser/optical calibration node
    float crossH = exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 2.2);
    float crossV = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 2.2);

    float brightness = (radial * 1.2 + (crossH + crossV) * 0.75) * pulse;
    gl_FragColor = vec4(uColor * brightness * 1.5, clamp(brightness, 0.0, 1.0));
  }
`;

/**
 * Builds the 3D laser bounding box with glowing corner nodes and returns
 * an `update(elapsedSeconds, progress)` helper.
 */
export function createLaserCage({
  width = 2.5,
  height = 3.2,
  depth = 1.6,
  thickness = 0.055,
} = {}) {
  const group = new THREE.Group();

  const uniforms = {
    uTime: { value: 0 },
    uColorCore: { value: new THREE.Color(0xe8fcff) },
    uColorGlow: { value: new THREE.Color(0x4be3ff) },
    uIntensity: { value: 1.0 },
  };

  const edgeMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: laserVertexShader,
    fragmentShader: laserFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const hx = width * 0.5;
  const hy = height * 0.5;
  const hz = depth * 0.5;

  // Helper to create a glowing laser beam segment between two 3D points
  const addEdge = (a, b) => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();

    // Two crossed ribbon planes so the laser edge glows cleanly from any camera angle
    for (let r = 0; r < 2; r++) {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(len, thickness, 1, 1),
        edgeMat,
      );
      plane.position.copy(start).addScaledVector(dir, 0.5);
      plane.quaternion.setFromUnitVectors(
        new THREE.Vector3(1, 0, 0),
        dir.clone().normalize(),
      );
      if (r === 1) {
        plane.rotateX(Math.PI * 0.5);
      }
      group.add(plane);
    }
  };

  const corners = [
    [-hx, -hy, -hz],
    [hx, -hy, -hz],
    [hx, hy, -hz],
    [-hx, hy, -hz],
    [-hx, -hy, hz],
    [hx, -hy, hz],
    [hx, hy, hz],
    [-hx, hy, hz],
  ];

  // 12 edges of the bounding cube
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0], // back face
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4], // front face
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7], // connecting edges
  ];
  edges.forEach(([i, j]) => addEdge(corners[i], corners[j]));

  // Glowing calibration nodes at all 8 corners
  const nodeUniforms = {
    uTime: uniforms.uTime,
    uColor: { value: new THREE.Color(0x9cf3ff) },
  };
  const nodeMat = new THREE.ShaderMaterial({
    uniforms: nodeUniforms,
    vertexShader: laserVertexShader,
    fragmentShader: nodeFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const nodeGeo = new THREE.PlaneGeometry(0.28, 0.28);
  corners.forEach(([x, y, z]) => {
    const sprite = new THREE.Mesh(nodeGeo, nodeMat);
    sprite.position.set(x, y, z);
    group.add(sprite);
  });

  return {
    group,
    update(timeSec, progress = 0) {
      uniforms.uTime.value = timeSec;
      // Subtle scan-band highlight shift driven by scroll/progress
      uniforms.uIntensity.value = 0.9 + 0.25 * Math.sin(progress * Math.PI * 2);

      // Keep corner flare quads facing the camera
      group.children.forEach((child) => {
        if (child.geometry === nodeGeo && child.parent) {
          const camWorldPos = new THREE.Vector3();
          // LookAt works cleanly when parent transforms are applied
          child.lookAt(
            child.position.x,
            child.position.y,
            child.position.z + 1,
          );
        }
      });
    },
  };
}

/**
 * Adds a procedural 3D scan-grid / contour line overlay with a static X-axis rotation.
 * @param {THREE.Material} material
 * @param {{ value: number }} progressUniform
 * @param {number} [gridRotX=0] - Static rotation around X in radians (e.g. THREE.MathUtils.degToRad(15))
 */
export function applyScanGridToMaterial(material, progressUniform, gridRotX = 0) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScanProgress = progressUniform;
    shader.uniforms.uGridColor = { value: new THREE.Color(0x8beaff) };
    shader.uniforms.uGridRotX = { value: gridRotX };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vLocalPos;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vLocalPos = position;
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uScanProgress;
        uniform vec3 uGridColor;
        uniform float uGridRotX;
        varying vec3 vLocalPos;
        `,
      )
      .replace(
        '#include <dithering_fragment>',
        /* glsl */ `
        // Static rotation of the grid coordinates around the X-axis
        float c = cos(uGridRotX);
        float s = sin(uGridRotX);
        vec3 gPos = vec3(
          vLocalPos.x,
          vLocalPos.y * c - vLocalPos.z * s,
          vLocalPos.y * s + vLocalPos.z * c
        );

        // Fine horizontal & vertical scan-grid lines across rotated object space
        float lineY = 1.0 - smoothstep(0.0, 0.04, abs(fract(gPos.y * 28.0) - 0.5));
        float lineX = 1.0 - smoothstep(0.0, 0.04, abs(fract(gPos.x * 28.0) - 0.5));
        float grid = max(lineY * 0.75, lineX * 0.35);

        // Sweeping scan band controlled by progress (0..1 -> top to bottom)
        float scanY = mix(0.6, -0.6, uScanProgress);
        float band = exp(-pow((gPos.y - scanY) * 9.0, 2.0));

        gl_FragColor.rgb += uGridColor * grid * (0.06 + band * 0.28);
        #include <dithering_fragment>
        `,
      );
  };
  material.customProgramCacheKey = () => `tooth-scan-grid-rotX-${gridRotX.toFixed(4)}`;
  material.needsUpdate = true;
}

/**
 * Loads the exact tooth model from a GLB ArrayBuffer or URL.
 * @param {string | ArrayBuffer} source
 * @returns {Promise<THREE.Object3D>}
 */
export function makeToothFromGLB(source) {
  return new Promise((resolve, reject) => {
    const onLoad = (gltf) => {
      const root = gltf.scene;
      root.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.side = THREE.FrontSide;
          if (child.material.map) {
            child.material.map.colorSpace = THREE.SRGBColorSpace;
          }
        }
      });
      resolve(root);
    };

    if (source instanceof ArrayBuffer) {
      loader.parse(source, "", onLoad, reject);
    } else {
      loader.load(source, onLoad, undefined, reject);
    }
  });
}

export default function ToothScene({ progress = 0, glbSource = toothGlbUrl }) {
  const host = useRef(null);
  const state = useRef({ progress });
  state.current.progress = progress;

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let cancelled = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xeafaff, 0x5c8ca7, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x5de1ff, 24, 12);
    rim.position.set(-3, 1, 2);
    scene.add(rim);
    const fill = new THREE.PointLight(0x9bcfff, 15, 10);
    fill.position.set(2, -2, 3);
    scene.add(fill);

    const toothGroup = new THREE.Group();
    scene.add(toothGroup);

    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7fcff,
      roughness: 0.19,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x8beaff,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });

    // Load GLB geometry and attach both the physical tooth and diagnostic wireframe
    makeToothFromGLB(glbSource)
      .then((loadedRoot) => {
        if (cancelled) {
          loadedRoot.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
              if (Array.isArray(o.material))
                o.material.forEach((m) => m.dispose());
              else o.material.dispose();
            }
          });
          return;
        }

        const modelScale = 2.5;
        loadedRoot.scale.setScalar(modelScale);

        // loadedRoot.rotation.y = THREE.MathUtils.degToRad(12);
        // loadedRoot.rotation.x = THREE.MathUtils.degToRad(20);

        loadedRoot.traverse((child) => {
          if (!child.isMesh) return;

          // Preserve baseColorTexture if present while applying physical clearcoat response
          const baseMap = child.material?.map ?? null;
          child.material = toothMat.clone();
          if (baseMap) {
            child.material.map = baseMap;
            child.material.color.set(0xffffff);
            child.material.needsUpdate = true;
          }

          const wire = new THREE.Mesh(child.geometry, wireMat);
          wire.scale.setScalar(1.006);
          wire.position.copy(child.position);
          wire.rotation.copy(child.rotation);
          wire.scale.multiplyScalar(1.006);
          toothGroup.add(wire);
        });

        toothGroup.add(loadedRoot);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load tooth GLB:", err);
        }
      });

    const scanUniform = { value: progress };
    const staticGridTiltX = THREE.MathUtils.degToRad(18); // tilt grid 18° around X
    applyScanGridToMaterial(toothMat, scanUniform);

    const laserCage = createLaserCage({
      width: 2.4,
      height: 3.1,
      depth: 1.5,
      thickness: 0.06,
    });
    toothGroup.add(laserCage.group);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf;
    const tick = () => {
      const p = state.current.progress;
      scanUniform.value = p;
      laserCage.update(performance.now() * 0.001, p);

      toothGroup.rotation.y = Math.sin(p * Math.PI * 2) * 0.1;
      toothGroup.rotation.x = Math.sin(p * Math.PI) * 0.025;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    };
  }, [glbSource]);

  return (
    <div
      ref={host}
      className="tooth-canvas"
      aria-label="Interactive 3D dental model with a scanning laser"
    />
  );
}
