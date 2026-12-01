// ── The night layer's shader, in WGSL ──

/**
 * One instanced quad per point of light. The vertex stage moves and fades each point by its
 * kind: lamps flicker in place, fireflies wander and blink, stars twinkle. The fragment
 * stage paints a soft round falloff. Output is premultiplied, and the pipeline adds
 * overlapping points together.
 */
export const SHADER: string = `
struct Globals {
  viewport: vec2f,
  origin: vec2f,
  time: f32,
  strength: f32,
};

@group(0) @binding(0) var<uniform> globals: Globals;

struct Point {
  @location(0) center: vec2f,
  @location(1) size: f32,
  @location(2) phase: f32,
  @location(3) color: vec3f,
  @location(4) kind: f32,
};

struct Lit {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec3f,
  @location(2) level: f32,
  @location(3) falloff: f32,
};

@vertex
fn vs(@builtin(vertex_index) index: u32, point: Point) -> Lit {
  var corners = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
  );
  let corner = corners[index];
  let t = globals.time;
  let p = point.phase;
  var center = point.center;
  var level = 1.0;
  var falloff = 3.2;

  if (point.kind < 0.5) {
    // A lamp: steady, with a slow uneven flicker, and a wide soft glow.
    level = 0.42 + 0.07 * sin(t * 2.3 + p) * sin(t * 5.1 + p * 1.7);
    falloff = 2.4;
  } else if (point.kind < 1.5) {
    // A firefly: wanders in a loose loop and blinks on and off.
    center += vec2f(
      sin(t * 0.31 + p) * 46.0 + sin(t * 0.9 + p * 2.3) * 10.0,
      cos(t * 0.23 + p * 1.9) * 34.0 + cos(t * 0.7 + p) * 8.0,
    );
    level = smoothstep(0.15, 0.9, 0.5 + 0.5 * sin(t * 1.4 + p * 3.1));
    falloff = 6.0;
  } else {
    // A star: stays put and twinkles.
    level = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 1.1 + p * 5.0));
    falloff = 5.0;
  }

  let pixel = center + globals.origin + corner * point.size;
  var lit: Lit;
  lit.position = vec4f(
    pixel.x / globals.viewport.x * 2.0 - 1.0,
    1.0 - pixel.y / globals.viewport.y * 2.0,
    0.0,
    1.0,
  );
  lit.uv = corner;
  lit.color = point.color;
  lit.level = level * globals.strength;
  lit.falloff = falloff;
  return lit;
}

@fragment
fn fs(lit: Lit) -> @location(0) vec4f {
  let distance = length(lit.uv);
  // Fade to exactly nothing at the quad's edge, so no square outline shows.
  let edge = 1.0 - smoothstep(0.75, 1.0, distance);
  let alpha = exp(-distance * distance * lit.falloff) * edge * lit.level;
  return vec4f(lit.color * alpha, alpha);
}
`;
