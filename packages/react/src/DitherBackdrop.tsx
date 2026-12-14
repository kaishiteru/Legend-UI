import { useEffect, useRef } from 'react';
import { cx } from './cx';

// One full-screen triangle pair and one fragment shader. The canvas is drawn at one pixel per dither
// cell and scaled up by CSS with `image-rendering: pixelated`, so the cells stay crisp and the GPU
// does very little work.
const PATTERNS = ['spiral', 'rings', 'waves', 'clouds', 'rain'] as const;

const VERTEX = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;

uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uTime;
uniform vec3 uShadow;
uniform vec3 uHighlight;
uniform float uPattern;

// Ordered dither thresholds, built up from 2x2 to 8x8.
float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += valueNoise(p) * amp;
    p *= 2.0;
    amp *= 0.5;
  }
  return sum;
}

// Three arms that wind tighter towards the middle and turn slowly.
float spiral(float r, float a) {
  return smoothstep(0.05, 0.95, sin(a * 3.0 + log(r + 0.001) * 4.0 - uTime * 0.2) * 0.5 + 0.5);
}

// Rings that ripple out from the middle.
float rings(float r) {
  return smoothstep(0.25, 0.85, sin(r * 18.0 - uTime * 0.6) * 0.5 + 0.5);
}

// Horizontal bands that drift and bend, like a slow signal.
float waves(vec2 uv) {
  float y = uv.y * 9.0 + sin(uv.x * 4.0 + uTime * 0.3) * 1.2 + sin(uv.x * 9.0 - uTime * 0.2) * 0.4;
  return smoothstep(0.1, 0.9, sin(y) * 0.5 + 0.5);
}

// Soft clouds that drift sideways.
float clouds(vec2 uv, float aspect) {
  vec2 q = uv * vec2(aspect, 1.0) * 3.0 + vec2(uTime * 0.05, uTime * 0.02);
  return smoothstep(0.35, 0.75, fbm(q));
}

// Columns of pixels falling at their own speeds, with gaps between them.
float rain(vec2 cell) {
  float column = floor(cell.x / 2.0);
  float speed = 0.3 + hash(vec2(column, 1.0)) * 0.7;
  float drop = 1.0 - fract(cell.y / uResolution.y + uTime * speed * 0.15 + hash(vec2(column, 7.0)));
  return pow(drop, 3.0) * step(0.35, hash(vec2(column, 3.0)));
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = (cell + 0.5) / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (uv - uCenter) * vec2(aspect, 1.0);
  float r = length(p);
  float a = atan(p.y, p.x);

  float band;
  if (uPattern < 0.5) band = spiral(r, a);
  else if (uPattern < 1.5) band = rings(r);
  else if (uPattern < 2.5) band = waves(uv);
  else if (uPattern < 3.5) band = clouds(uv, aspect);
  else band = rain(cell);

  // A calm eye in the middle, so text over it stays easy to read.
  float eye = smoothstep(0.16, 0.6, r);

  // Fixed grain, so the arms break up into pixels.
  float grain = hash(cell) * 0.2 - 0.1;

  // No hard border: the field fades out towards every edge.
  vec2 edge = min(uv, 1.0 - uv);
  float fade = smoothstep(0.0, 0.12, edge.x) * smoothstep(0.0, 0.18, edge.y);

  float value = clamp(band * 0.9 + grain, 0.0, 1.0) * eye * fade * 0.6;
  float on = step(bayer8(cell) + 0.001, value);
  gl_FragColor = vec4(mix(uShadow, uHighlight, on), 1.0);
}`;

type Rgb = [number, number, number];

/** Reads a colour the browser has resolved: `rgb(r, g, b)`, or `#rgb` and `#rrggbb`. */
function parseColor(value: string): Rgb | null {
  const channels = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(value.trim());
  if (channels) return [1, 2, 3].map((i) => Number(channels[i]) / 255) as Rgb;
  const hex = value.trim().replace(/^#/, '');
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * @purpose A slow, moving field of square pixels behind a hero banner, drawn in the neutral page and border colours.
 * @category Layout
 * @use Behind a Hero, through its `backdrop` prop. Hero places it, sizes it and keeps it behind the text.
 * @use Pick a `pattern`: spiral, rings, waves, clouds or rain. All share the same colours, grain and calm centre.
 * @use Elsewhere, as the first child of an element with `position: relative` and `isolation: isolate`.
 * @avoid Working screens of an app. Motion behind content is a distraction when people are scanning.
 * @avoid More than one on a screen.
 * @avoid Tinting it. It draws only in the `page` and `border` tokens, because colour in Legend UI always means something.
 * @a11y Decorative: the canvas is hidden from screen readers and ignores the pointer.
 * @a11y Holds still for people who ask for reduced motion, and pauses while it is off screen or the tab is hidden.
 * @a11y Lit pixels use the `border` token, so `fg-faint` text over them still passes 4.5:1 in every theme and mode.
 * @a11y Without WebGL it draws nothing and the plain page colour shows through.
 * @example
 * <Hero
 *   title="Every resource gets an owner"
 *   backdrop={<DitherBackdrop center={[0.3, 0.5]} />}
 * />
 * @mistake
 * // A backdrop behind a working list: the motion competes with every row.
 * <Card>
 *   <DitherBackdrop />
 *   <RowList label="Unowned resources">...</RowList>
 * </Card>
 */
export interface DitherBackdropProps {
  /**
   * The motion. Spiral turns, rings ripple out, waves drift, clouds roll, rain falls.
   * @default "spiral"
   */
  pattern?: 'spiral' | 'rings' | 'waves' | 'clouds' | 'rain';
  /**
   * Where the calm centre sits, from 0 to 1 across and down. Put it under the text.
   * @default [0.5, 0.5]
   */
  center?: readonly [number, number];
  /**
   * Size of one pixel cell, in CSS pixels. Keep it on the 4px scale.
   * @default 4
   */
  pixelSize?: 4 | 8 | 12;
  /**
   * Whether the swirl turns. It always holds still when reduced motion is asked for.
   * @default true
   */
  animate?: boolean;
  className?: string;
}

export function DitherBackdrop({ pattern = 'spiral', center = [0.5, 0.5], pixelSize = 4, animate = true, className }: DitherBackdropProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [centerX, centerY] = center;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.dataset.fallback = '';
      return;
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl!.getUniformLocation(program, name);
    const uResolution = uniform('uResolution');
    const uCenter = uniform('uCenter');
    const uTime = uniform('uTime');
    const uShadow = uniform('uShadow');
    const uHighlight = uniform('uHighlight');
    // Shader y runs bottom to top; `center` runs top to bottom.
    gl.uniform2f(uCenter, centerX, 1 - centerY);
    gl.uniform1f(uniform('uPattern'), Math.max(0, PATTERNS.indexOf(pattern)));

    const readColors = () => {
      const style = getComputedStyle(canvas);
      // The stylesheet puts the two tokens on the canvas as real colours, so the browser resolves the theme and
      // the mode. A token's own text may be a light-dark() pair, which can't be read as one colour.
      const shadow = parseColor(style.backgroundColor) ?? [0, 0, 0];
      const highlight = parseColor(style.color) ?? [0.22, 0.22, 0.22];
      gl!.uniform3fv(uShadow, shadow);
      gl!.uniform3fv(uHighlight, highlight);
    };

    const resize = () => {
      const width = Math.max(1, Math.ceil(canvas.clientWidth / pixelSize));
      const height = Math.max(1, Math.ceil(canvas.clientHeight / pixelSize));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl!.viewport(0, 0, width, height);
      gl!.uniform2f(uResolution, width, height);
    };

    // A still frame picks a moment where the arms are well formed.
    const STILL_TIME = 12;
    const start = performance.now();
    const draw = (seconds: number) => {
      gl!.uniform1f(uTime, seconds);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    };

    const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    let frame = 0;
    let visible = true;
    const moving = () => animate && !reduced?.matches && visible && !document.hidden;
    const tick = () => {
      draw(STILL_TIME + (performance.now() - start) / 1000);
      frame = moving() ? requestAnimationFrame(tick) : 0;
    };
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (moving()) frame = requestAnimationFrame(tick);
      else draw(STILL_TIME);
    };

    readColors();
    resize();
    refresh();

    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => (resize(), refresh())) : null;
    resizeObserver?.observe(canvas);
    const visibility = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        })
      : null;
    visibility?.observe(canvas);
    // The theme and the mode can change on any ancestor, so watch for both anywhere.
    const themeObserver = new MutationObserver(() => (readColors(), refresh()));
    themeObserver.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme', 'data-mode'] });
    reduced?.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      visibility?.disconnect();
      themeObserver.disconnect();
      reduced?.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      // The context is not released here: a canvas keeps one context for life, so releasing it would
      // leave a remount (React StrictMode runs effects twice) drawing into a lost context. The browser
      // frees it with the canvas.
      gl!.deleteProgram(program);
      gl!.deleteBuffer(buffer);
    };
  }, [pattern, centerX, centerY, pixelSize, animate]);

  return <canvas ref={ref} aria-hidden="true" data-pattern={pattern} className={cx('lgd-dither-backdrop', className)} />;
}
