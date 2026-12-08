import { fbmSimplex2d, fbmSimplex3d } from "@vgpu/wgsl-std/noise/simplex";
import { remap, saturate } from "@vgpu/wgsl-std/math";
import { linearToSrgb3 } from "@vgpu/wgsl-std/color";

struct Params {
  time: f32,
  reduced_motion: f32,
  pointer: vec2f,
  tilt: vec2f,
}

@group(0) @binding(0) var<uniform> params: Params;

fn pearl(phase: f32) -> vec3f {
  // Cool graphite iridescence — restrained silver, not neon.
  return vec3f(0.48, 0.50, 0.54)
    + vec3f(0.12, 0.11, 0.10) * cos(6.2831853 * (phase + vec3f(0.0, 0.33, 0.67)));
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let aspect = 1.586;
  let p = (uv - 0.5) * vec2f(aspect, 1.0);

  let motion = 1.0 - params.reduced_motion;
  let t = params.time * 0.18 * motion;

  // Soft graphite base with a faint vertical falloff.
  var base = vec3f(0.045, 0.048, 0.055);
  base += vec3f(0.018) * (1.0 - uv.y);
  base += vec3f(0.012, 0.014, 0.018) * uv.x;

  // Domain-warped fBM for a foil-like microtexture.
  let warp = fbmSimplex2d(p * 1.8 + vec2f(t * 0.4, -t * 0.25), 3, 2.17, 0.5);
  let field = fbmSimplex3d(
    vec3f(p * 2.4 + warp * 0.35, t * 0.55),
    4,
    2.17,
    0.52,
  );
  let grain = saturate(remap(-0.55, 0.55, 0.0, 1.0, field));

  // Pointer-driven light center in card space.
  let light = params.pointer * vec2f(aspect * 0.5, 0.5);
  let delta = p - light;
  let sweep = delta.x * 0.75 + delta.y * 0.45 + warp * 0.08;
  let band = exp(-(sweep / 0.28) * (sweep / 0.28));
  let spotlight = exp(-dot(delta * vec2f(1.1, 0.85), delta * vec2f(1.1, 0.85)) * 3.2);
  let glint = exp(-(sweep / 0.07) * (sweep / 0.07)) * spotlight;

  let phase = dot(params.pointer + params.tilt * 2.0, vec2f(0.55, -0.4))
    + p.y * 0.45
    + field * 0.18
    + t * 0.12;
  let iridescence = pearl(phase);

  var color = base;
  color += vec3f(0.028, 0.03, 0.034) * grain;
  color += iridescence * (0.028 + band * spotlight * 0.14 * (0.55 + 0.45 * motion));
  color += vec3f(0.62, 0.64, 0.68) * glint * 0.14 * motion;
  color += iridescence * glint * 0.08 * motion;

  // Soft rim that picks up tilt.
  let rim = pow(1.0 - saturate(length(p) * 1.05), 2.4);
  color += (iridescence * 0.35 + vec3f(0.07)) * rim * (0.07 + abs(params.tilt.x) * 0.2);

  // Hairline edge highlight.
  let edge = smoothstep(0.0, 0.012, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  color = mix(color + vec3f(0.1), color, edge);

  return vec4f(linearToSrgb3(max(color, vec3f(0.0))), 1.0);
}
