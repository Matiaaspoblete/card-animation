import { fbmSimplex2d, fbmSimplex3d } from "@vgpu/wgsl-std/noise/simplex";
import { remap, saturate } from "@vgpu/wgsl-std/math";
import { linearToSrgb3 } from "@vgpu/wgsl-std/color";

struct Params {
  time: f32,
  reduced_motion: f32,
  pointer: vec2f,
  tilt: vec2f,
  face: f32, // 0 = front, 1 = back
}

@group(0) @binding(0) var<uniform> params: Params;

fn pearl(phase: f32) -> vec3f {
  return vec3f(0.52, 0.54, 0.58)
    + vec3f(0.18, 0.15, 0.12) * cos(6.2831853 * (phase + vec3f(0.0, 0.33, 0.67)));
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let aspect = 1.586;
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let pace = mix(1.0, 0.32, params.reduced_motion);
  let t = params.time * 0.22 * pace;

  // Domain-warped field drives a slow mesh of soft blobs.
  let warp = fbmSimplex2d(p * 1.35 + vec2f(t * 0.45, -t * 0.3), 3, 2.17, 0.5);
  let field = fbmSimplex3d(vec3f(p * 1.7 + warp * 0.45, t * 0.55), 5, 2.17, 0.52);
  let mesh = saturate(remap(-0.45, 0.7, 0.0, 1.0, field));

  // Vercel-like deep graphite mesh: layered cool greys, not neon.
  let c0 = vec3f(0.035, 0.037, 0.042);
  let c1 = vec3f(0.09, 0.095, 0.11);
  let c2 = vec3f(0.16, 0.17, 0.2);
  let c3 = vec3f(0.07, 0.08, 0.1);

  let blobA = exp(-length(p - vec2f(-0.45 + sin(t * 0.6) * 0.12, -0.25 + cos(t * 0.5) * 0.1)) * 2.2);
  let blobB = exp(-length(p - vec2f(0.4 + cos(t * 0.45) * 0.1, 0.3 + sin(t * 0.55) * 0.12)) * 1.9);
  let blobC = exp(-length(p - vec2f(0.05 + sin(t * 0.35) * 0.15, 0.55)) * 1.6);

  var color = mix(c0, c1, mesh * 0.85);
  color = mix(color, c2, blobA * 0.55);
  color = mix(color, c3, blobB * 0.45);
  color += vec3f(0.04, 0.045, 0.055) * blobC;
  color += vec3f(0.012) * (1.0 - uv.y);

  // Back face: slightly cooler / flatter so stripe/CVV stay readable.
  if (params.face > 0.5) {
    color = mix(color, vec3f(0.05, 0.055, 0.065), 0.28);
  }

  // Iridescent sheen riding on top of the mesh, driven by tilt + idle drift.
  let light = params.pointer * vec2f(aspect * 0.55, 0.55)
    + vec2f(sin(t * 0.85) * 0.14, cos(t * 0.65) * 0.1) * pace
    + params.tilt * 0.35;
  let delta = p - light;
  let sweep = delta.x * 0.72 + delta.y * 0.48 + warp * 0.12 + t * 0.18;
  let band = exp(-(sweep / 0.3) * (sweep / 0.3));
  let spotlight = exp(-dot(delta * vec2f(1.05, 0.8), delta * vec2f(1.05, 0.8)) * 2.4);
  let glint = exp(-(sweep / 0.075) * (sweep / 0.075)) * spotlight;

  let phase = dot(params.pointer + params.tilt * 2.0, vec2f(0.55, -0.4))
    + p.y * 0.4 + field * 0.25 + t * 0.4;
  let iridescence = pearl(phase);
  let foil = mix(1.0, 0.55, params.reduced_motion);

  color += iridescence * (0.045 + band * spotlight * 0.32) * foil;
  color += vec3f(0.72, 0.74, 0.78) * glint * 0.2 * foil;
  color += iridescence * glint * 0.12;

  let rim = pow(1.0 - saturate(length(p) * 1.02), 2.2);
  color += (iridescence * 0.35 + vec3f(0.07)) * rim * (0.1 + abs(params.tilt.x) * 0.22);

  let edge = smoothstep(0.0, 0.012, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  color = mix(color + vec3f(0.1), color, edge);

  return vec4f(linearToSrgb3(max(color, vec3f(0.0))), 1.0);
}
