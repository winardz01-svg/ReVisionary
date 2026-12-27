"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Continuously animated 3D background: an "orbital knowledge field".
 *
 * A slowly rotating wireframe core, glowing orbital rings with satellites,
 * a connected node constellation and floating particles. Three.js is loaded
 * lazily on the client after first paint. The canvas is pointer-events-none.
 *
 * - Respects prefers-reduced-motion (renders one static frame, no loop).
 * - Uses fewer particles and a lower pixel ratio on mobile.
 * - Pauses when off-screen or when the tab is hidden.
 * - Falls back silently to the CSS gradient behind it if WebGL is unavailable.
 */
export function OrbitalBackground({ className }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let cancelled = false;
    let dispose: (() => void) | null = null;

    import("three")
      .then((THREE) => {
        if (cancelled || !mount) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isCoarse = window.matchMedia("(pointer: coarse)").matches;
        const isMobile = window.innerWidth < 768;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: !isMobile,
            alpha: true,
            powerPreference: "high-performance",
          });
        } catch {
          return; // Keep the CSS gradient fallback.
        }

        const canvas = renderer.domElement;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.8));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        canvas.setAttribute("aria-hidden", "true");
        Object.assign(canvas.style, {
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          display: "block",
        });
        mount.appendChild(canvas);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050811, 0.026);

        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
        camera.position.set(0, 0.35, 8.8);
        camera.lookAt(0, 0, 0);

        const root = new THREE.Group();
        scene.add(root);

        // Soft radial glow sprite used for points, satellite halos and the core.
        const makeGlowTexture = () => {
          const size = 128;
          const c = document.createElement("canvas");
          c.width = size;
          c.height = size;
          const ctx = c.getContext("2d");
          if (ctx) {
            const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
            g.addColorStop(0, "rgba(255,255,255,1)");
            g.addColorStop(0.22, "rgba(255,255,255,0.85)");
            g.addColorStop(0.55, "rgba(255,255,255,0.22)");
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, size, size);
          }
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          return tex;
        };
        const glowTex = makeGlowTexture();

        const disposables: { dispose: () => void }[] = [glowTex];
        const track = <T extends { dispose: () => void }>(item: T): T => {
          disposables.push(item);
          return item;
        };

        // ---------- Deep dust field ----------
        const dustCount = isMobile ? 320 : 1050;
        const dustPositions = new Float32Array(dustCount * 3);
        const dustColors = new Float32Array(dustCount * 3);
        const cCyan = new THREE.Color(0x38bdf8);
        const cIce = new THREE.Color(0xa5f3fc);
        const cIris = new THREE.Color(0x8b8ff8);
        for (let i = 0; i < dustCount; i += 1) {
          const r = 3.2 + Math.pow(Math.random(), 0.7) * 10.5;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          dustPositions[i * 3 + 1] = r * Math.cos(phi) * 0.72;
          dustPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.6;
          const pick = Math.random();
          const color = pick < 0.5 ? cIce : pick < 0.82 ? cCyan : cIris;
          dustColors[i * 3] = color.r;
          dustColors[i * 3 + 1] = color.g;
          dustColors[i * 3 + 2] = color.b;
        }
        const dustGeo = track(new THREE.BufferGeometry());
        dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
        dustGeo.setAttribute("color", new THREE.BufferAttribute(dustColors, 3));
        const dustMat = track(
          new THREE.PointsMaterial({
            size: 0.09,
            map: glowTex,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true,
          }),
        );
        const dust = new THREE.Points(dustGeo, dustMat);
        root.add(dust);

        // ---------- Connected node constellation ----------
        const nodeCount = isMobile ? 26 : 52;
        const nodePositions: InstanceType<typeof THREE.Vector3>[] = [];
        const nodeArray: number[] = [];
        for (let i = 0; i < nodeCount; i += 1) {
          const r = 2.3 + Math.random() * 2.9;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const v = new THREE.Vector3(
            r * Math.sin(phi) * Math.cos(theta),
            r * Math.cos(phi) * 0.8,
            r * Math.sin(phi) * Math.sin(theta),
          );
          nodePositions.push(v);
          nodeArray.push(v.x, v.y, v.z);
        }
        const nodeGeo = track(new THREE.BufferGeometry());
        nodeGeo.setAttribute("position", new THREE.Float32BufferAttribute(nodeArray, 3));
        const nodeMat = track(
          new THREE.PointsMaterial({
            size: 0.17,
            map: glowTex,
            color: 0x67e8f9,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true,
          }),
        );
        const nodes = new THREE.Points(nodeGeo, nodeMat);
        root.add(nodes);

        const edgePositions: number[] = [];
        let edgeCount = 0;
        for (let i = 0; i < nodePositions.length && edgeCount < 150; i += 1) {
          for (let j = i + 1; j < nodePositions.length && edgeCount < 150; j += 1) {
            if (nodePositions[i].distanceTo(nodePositions[j]) < 2.15) {
              edgePositions.push(
                nodePositions[i].x,
                nodePositions[i].y,
                nodePositions[i].z,
                nodePositions[j].x,
                nodePositions[j].y,
                nodePositions[j].z,
              );
              edgeCount += 1;
            }
          }
        }
        const edgeGeo = track(new THREE.BufferGeometry());
        edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
        const edgeMat = track(
          new THREE.LineBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.17,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        const edges = new THREE.LineSegments(edgeGeo, edgeMat);
        root.add(edges);

        // ---------- Core: wireframe orb + glow ----------
        const core = new THREE.Group();
        root.add(core);

        const coreGlow = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: 0x22d3ee,
              transparent: true,
              opacity: 0.34,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            }),
          ),
        );
        coreGlow.scale.set(7, 7, 1);
        coreGlow.position.z = -0.5;
        core.add(coreGlow);

        const orbGeo = track(new THREE.IcosahedronGeometry(1.38, 1));
        const orbMat = track(
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            wireframe: true,
            transparent: true,
            opacity: 0.24,
          }),
        );
        const orb = new THREE.Mesh(orbGeo, orbMat);
        core.add(orb);

        const innerGeo = track(new THREE.IcosahedronGeometry(0.76, 1));
        const innerMat = track(
          new THREE.MeshBasicMaterial({
            color: 0x8b8ff8,
            wireframe: true,
            transparent: true,
            opacity: 0.2,
          }),
        );
        const inner = new THREE.Mesh(innerGeo, innerMat);
        core.add(inner);

        // ---------- Glowing orbital rings + satellites ----------
        const rings: { spinner: InstanceType<typeof THREE.Group>; speed: number; base: number }[] = [];
        const addRing = (
          radius: number,
          color: number,
          opacity: number,
          tilt: [number, number, number],
          speed: number,
          satellites: number,
          satelliteColor: number,
        ) => {
          const orient = new THREE.Group();
          orient.rotation.set(tilt[0], tilt[1], tilt[2]);
          const spinner = new THREE.Group();
          orient.add(spinner);
          core.add(orient);

          const ringGeo = track(new THREE.TorusGeometry(radius, 0.007, 6, 180));
          const ringMat = track(
            new THREE.MeshBasicMaterial({
              color,
              transparent: true,
              opacity,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            }),
          );
          spinner.add(new THREE.Mesh(ringGeo, ringMat));

          for (let i = 0; i < satellites; i += 1) {
            const angle = (i / satellites) * Math.PI * 2 + 0.5;
            const dotGeo = track(new THREE.SphereGeometry(0.042, 10, 10));
            const dotMat = track(
              new THREE.MeshBasicMaterial({
                color: satelliteColor,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
              }),
            );
            const dot = new THREE.Mesh(dotGeo, dotMat);
            dot.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
            spinner.add(dot);

            const halo = new THREE.Sprite(
              track(
                new THREE.SpriteMaterial({
                  map: glowTex,
                  color: satelliteColor,
                  transparent: true,
                  opacity: 0.55,
                  depthWrite: false,
                  blending: THREE.AdditiveBlending,
                }),
              ),
            );
            halo.position.copy(dot.position);
            halo.scale.set(0.55, 0.55, 1);
            spinner.add(halo);
          }

          rings.push({ spinner, speed, base: Math.random() * Math.PI * 2 });
        };

        addRing(2.05, 0x22d3ee, 0.5, [1.22, 0.15, 0], 0.16, 2, 0x67e8f9);
        addRing(2.78, 0x818cf8, 0.32, [1.02, -0.48, 0.45], -0.11, 3, 0xa5b4fc);
        addRing(3.5, 0x38bdf8, 0.18, [1.5, 0.58, -0.35], 0.07, 1, 0x7dd3fc);

        // ---------- Floating geometric shapes ----------
        const shapes: {
          mesh: InstanceType<typeof THREE.Mesh>;
          baseY: number;
          phase: number;
          speed: number;
        }[] = [];
        const shapeDefs: { radius: number; detail: number; kind: "octa" | "tetra" | "dodeca"; pos: [number, number, number]; color: number; opacity: number }[] = [
          { radius: 0.36, detail: 0, kind: "octa", pos: [-3.7, 1.75, -1.2], color: 0x67e8f9, opacity: 0.55 },
          { radius: 0.3, detail: 0, kind: "tetra", pos: [3.55, -1.55, -0.6], color: 0xa5b4fc, opacity: 0.48 },
          { radius: 0.24, detail: 0, kind: "octa", pos: [3.0, 2.3, -2.4], color: 0x38bdf8, opacity: 0.42 },
          { radius: 0.3, detail: 0, kind: "dodeca", pos: [-2.9, -2.05, -1.5], color: 0x8b8ff8, opacity: 0.38 },
          { radius: 0.22, detail: 0, kind: "octa", pos: [0.45, 3.0, -3.1], color: 0x67e8f9, opacity: 0.4 },
          { radius: 0.2, detail: 0, kind: "tetra", pos: [-1.1, -2.7, -2.2], color: 0x38bdf8, opacity: 0.34 },
        ];
        shapeDefs.slice(0, isMobile ? 4 : shapeDefs.length).forEach((def, index) => {
          const geo =
            def.kind === "octa"
              ? track(new THREE.OctahedronGeometry(def.radius, def.detail))
              : def.kind === "tetra"
                ? track(new THREE.TetrahedronGeometry(def.radius, def.detail))
                : track(new THREE.DodecahedronGeometry(def.radius, def.detail));
          const mat = track(
            new THREE.MeshBasicMaterial({
              color: def.color,
              wireframe: true,
              transparent: true,
              opacity: def.opacity,
            }),
          );
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
          root.add(mesh);
          shapes.push({ mesh, baseY: def.pos[1], phase: index * 1.7, speed: 0.35 + index * 0.06 });
        });

        // ---------- Interaction and layout ----------
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

        const resize = () => {
          const width = mount.clientWidth || window.innerWidth;
          const height = mount.clientHeight || window.innerHeight;
          renderer.setSize(width, height, false);
          camera.aspect = width / Math.max(height, 1);
          camera.updateProjectionMatrix();
          // On desktop the orbital field frames the product window: rings larger
          // than the window arc above, below and beside it. On mobile the field
          // sits behind the lower half of the hero so copy stays clear.
          const wide = width >= 1024;
          root.position.x = wide ? 1.85 : 0;
          root.position.y = wide ? 0.18 : -0.5;
          root.scale.setScalar(wide ? 1.38 : 0.92);
        };

        const renderFrame = (t: number, dt: number) => {
          pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.5);
          pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.5);

          root.rotation.y = t * 0.045 + pointer.x * 0.22;
          root.rotation.x = -0.1 + Math.sin(t * 0.16) * 0.045 + pointer.y * 0.14;
          core.rotation.y = t * 0.07;
          inner.rotation.x = t * 0.2;
          inner.rotation.z = -t * 0.14;
          for (const ring of rings) {
            ring.spinner.rotation.z = ring.base + ring.speed * t;
          }
          dust.rotation.y = t * 0.011;
          nodes.rotation.y = Math.sin(t * 0.06) * 0.12;
          edges.rotation.y = Math.sin(t * 0.06) * 0.12;
          for (const shape of shapes) {
            shape.mesh.position.y = shape.baseY + Math.sin(t * shape.speed + shape.phase) * 0.24;
            shape.mesh.rotation.x = t * 0.11 + shape.phase;
            shape.mesh.rotation.y = t * 0.15 + shape.phase * 0.6;
          }

          camera.position.x = pointer.x * 0.6;
          camera.position.y = 0.35 - pointer.y * 0.35;
          camera.lookAt(0, 0, 0);
        };

        const onPointerMove = (event: PointerEvent) => {
          pointer.tx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
          pointer.ty = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
        };
        if (!isCoarse && !reduceMotion) {
          window.addEventListener("pointermove", onPointerMove, { passive: true });
        }

        resize();

        if (reduceMotion) {
          renderFrame(0, 0.016);
          renderer.render(scene, camera);
        }

        let raf = 0;
        let visible = true;
        let last = performance.now();
        const started = last;

        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          if (!visible || document.hidden) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          renderFrame((now - started) / 1000, dt);
          renderer.render(scene, camera);
        };

        if (!reduceMotion) {
          raf = requestAnimationFrame(tick);
        }

        const onVisibility = () => {
          if (!document.hidden) last = performance.now();
        };
        document.addEventListener("visibilitychange", onVisibility);

        const resizeObserver = new ResizeObserver(() => {
          resize();
          if (reduceMotion) renderer.render(scene, camera);
        });
        resizeObserver.observe(mount);

        const intersectionObserver = new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
          },
          { threshold: 0.01 },
        );
        intersectionObserver.observe(mount);

        dispose = () => {
          cancelAnimationFrame(raf);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          document.removeEventListener("visibilitychange", onVisibility);
          window.removeEventListener("pointermove", onPointerMove);
          for (const item of disposables) {
            try {
              item.dispose();
            } catch {
              // ignore individual dispose failures
            }
          }
          renderer.dispose();
          if (canvas.parentElement === mount) mount.removeChild(canvas);
        };
      })
      .catch(() => {
        // WebGL or chunk load failed: the CSS gradient stays visible.
      });

    return () => {
      cancelled = true;
      if (dispose) dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    />
  );
}
