"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Every vertical rib acts as a small lens: it squeezes a wide slice of the
// picture into a narrow strip, which gives the fractal (reeded) glass look.
const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uResolution;
uniform float uFromAspect;
uniform float uToAspect;
uniform float uMix;
uniform float uRib;
uniform float uTime;
uniform vec2 uPointer;

vec2 coverUv(vec2 uv, float imageAspect) {
  float viewAspect = uResolution.x / uResolution.y;
  vec2 scale = viewAspect > imageAspect
    ? vec2(1.0, imageAspect / viewAspect)
    : vec2(viewAspect / imageAspect, 1.0);
  return clamp((uv - 0.5) * scale * 0.94 + 0.5, 0.0, 1.0);
}

vec3 picture(vec2 uv) {
  vec3 from = texture2D(uFrom, coverUv(uv, uFromAspect)).rgb;
  vec3 to = texture2D(uTo, coverUv(uv, uToAspect)).rgb;
  return mix(from, to, uMix);
}

void main() {
  float ribs = uResolution.x / uRib;
  float local = fract(vUv.x * ribs) * 2.0 - 1.0;
  float curve = sign(local) * pow(abs(local), 1.5);
  float ribWidth = 1.0 / ribs;

  vec2 uv = vUv;
  uv.x += curve * ribWidth * 1.5;
  uv.x += sin(uTime * 0.22) * 0.012 + uPointer.x * 0.022;
  uv.y += cos(uTime * 0.17) * 0.006 + uPointer.y * 0.012;

  vec3 color = vec3(0.0);
  float spread = ribWidth * (0.04 + 0.2 * abs(local));
  for (int i = -2; i <= 2; i++) {
    color += picture(uv + vec2(float(i) * spread, 0.0));
  }
  color /= 5.0;

  float fringe = ribWidth * 0.3 * local;
  color.r = mix(color.r, picture(uv + vec2(fringe, 0.0)).r, 0.35);
  color.b = mix(color.b, picture(uv - vec2(fringe, 0.0)).b, 0.35);

  // Lift the mid-tones so dark concert photos still read through the glass.
  color = pow(color, vec3(0.82)) * 1.12;

  float body = mix(1.15, 0.58, smoothstep(-0.7, 1.0, local));
  float glint = smoothstep(0.24, 0.0, abs(local + 0.74));
  color = color * body + (color * 0.55 + 0.022) * glint;

  gl_FragColor = vec4(color, 1.0);
}
`;

const TRANSITION_MS = 1500;

type Slide = { texture: WebGLTexture; aspect: number };
type Engine = { show: (src: string) => void };

function optimizedSrc(src: string) {
  const width = window.innerWidth > 820 ? 960 : 540;
  // The 2x candidate is returned as `src`, so this loads 1920px or 1080px.
  return getImageProps({ src, alt: "", width, height: width }).props.src;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function HeroFractalGlass({
  src,
  nextSrc,
  still,
  onUnsupported,
}: {
  src: string;
  nextSrc?: string;
  still: boolean;
  onUnsupported: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const preloadRef = useRef<((src: string) => void) | null>(null);
  const unsupportedRef = useRef(onUnsupported);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    unsupportedRef.current = onUnsupported;
  }, [onUnsupported]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    const program = gl ? createProgram(gl) : null;
    if (!gl || !program) {
      unsupportedRef.current();
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      resolution: uniform("uResolution"),
      fromAspect: uniform("uFromAspect"),
      toAspect: uniform("uToAspect"),
      mix: uniform("uMix"),
      rib: uniform("uRib"),
      time: uniform("uTime"),
      pointer: uniform("uPointer"),
    };
    gl.uniform1i(uniform("uFrom"), 0);
    gl.uniform1i(uniform("uTo"), 1);

    const cache = new Map<string, Promise<Slide | null>>();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let from: Slide | null = null;
    let to: Slide | null = null;
    let wanted = "";
    let transitionStart = 0;
    let frame = 0;
    let visible = true;
    let disposed = false;

    function load(source: string) {
      const cached = cache.get(source);
      if (cached) return cached;
      const pending = new Promise<Slide | null>((resolve) => {
        const image = new Image();
        image.onload = () => {
          const texture = disposed ? null : gl!.createTexture();
          if (!texture) {
            resolve(null);
            return;
          }
          gl!.activeTexture(gl!.TEXTURE0);
          gl!.bindTexture(gl!.TEXTURE_2D, texture);
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
          gl!.texImage2D(
            gl!.TEXTURE_2D,
            0,
            gl!.RGB,
            gl!.RGB,
            gl!.UNSIGNED_BYTE,
            image,
          );
          resolve({ texture, aspect: image.naturalWidth / image.naturalHeight });
        };
        image.onerror = () => {
          cache.delete(source);
          resolve(null);
        };
        image.src = optimizedSrc(source);
      });
      cache.set(source, pending);
      return pending;
    }

    function draw(now: number) {
      if (!from || !to) return;
      const progress = still
        ? 1
        : Math.min((now - transitionStart) / TRANSITION_MS, 1);
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, from.texture);
      gl!.activeTexture(gl!.TEXTURE1);
      gl!.bindTexture(gl!.TEXTURE_2D, to.texture);
      gl!.uniform1f(uniforms.fromAspect, from.aspect);
      gl!.uniform1f(uniforms.toAspect, to.aspect);
      gl!.uniform1f(uniforms.mix, progress * progress * (3 - 2 * progress));
      gl!.uniform1f(uniforms.time, still ? 0 : now / 1000);
      gl!.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      draw(now);
      frame = window.requestAnimationFrame(loop);
    }

    function sync() {
      window.cancelAnimationFrame(frame);
      if (disposed || !to) return;
      if (still) {
        frame = window.requestAnimationFrame(draw);
      } else if (visible) {
        frame = window.requestAnimationFrame(loop);
      }
    }

    function resize() {
      const { clientWidth, clientHeight } = canvas!;
      if (!clientWidth || !clientHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(clientWidth * ratio);
      canvas!.height = Math.round(clientHeight * ratio);
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.uniform2f(uniforms.resolution, canvas!.width, canvas!.height);
      const rib = Math.min(Math.max(clientWidth / 26, 24), 60);
      gl!.uniform1f(uniforms.rib, rib * ratio);
      // Resizing clears the canvas, so repaint before the browser shows it.
      draw(performance.now());
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = 1 - (event.clientY / window.innerHeight) * 2;
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      window.cancelAnimationFrame(frame);
      unsupportedRef.current();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibilityObserver.observe(canvas);
    canvas.addEventListener("webglcontextlost", onContextLost);
    if (!still) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    resize();

    preloadRef.current = (source) => void load(source);
    engineRef.current = {
      show(source) {
        wanted = source;
        void load(source).then((slide) => {
          if (disposed || wanted !== source) return;
          if (!slide) {
            if (!to) unsupportedRef.current();
            return;
          }
          if (slide === to) return;
          from = to ?? slide;
          to = slide;
          transitionStart = performance.now();
          sync();
          setReady(true);
        });
      },
    };

    return () => {
      disposed = true;
      engineRef.current = null;
      preloadRef.current = null;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("pointermove", onPointerMove);
      for (const pending of cache.values()) {
        void pending.then((slide) => slide && gl.deleteTexture(slide.texture));
      }
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [still]);

  useEffect(() => {
    engineRef.current?.show(src);
    if (nextSrc && !still) preloadRef.current?.(nextSrc);
  }, [src, nextSrc, still]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
