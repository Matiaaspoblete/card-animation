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
  // Cool graphite iridescence — silver with a quiet cool shift.
  return vec3f(0.50, 0.52, 0.56)
    + vec3f(0.16, 0.14, 0.12) * cos(6.2831853 * (phase + vec3f(0.0, 0.33, 0.67)));
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let aspect = 1.586;
  let p = (uv - 0.5) * vec2f(aspect, 1.0);

  // Reduced motion slows the drift; it does not freeze the surface.
  let pace = mix(1.0, 0.35, params.reduced_motion);
  let t = params.time * 0.28 * pace;

  var base = vec3f(0.045, 0.048, 0.055);
  base += vec3f(0.02) * (1.0 - uv.y);
  base += vec3f(0.014, 0.016, 0.02) * uv.x;

  let warp = fbmSimplex2d(p * 1.8 + vec2f(t * 0.55, -t * 0.32), 3, 2.17, 0.5);
  let field = fbmSimplex3d(
    vec3f(p * 2.2 + warp * 0.4, t * 0.7),
    4,
    2.17,
    0.52,
  );
  let grain = saturate(remap(-0.55, 0.55, 0.0, 1.0, field));

  // Idle-drifting light: pointer is already animated on the CPU when idle.
  let light = params.pointer * vec2f(aspect * 0.55, 0.55)
    + vec2f(sin(t * 0.9) * 0.12, cos(t * 0.7) * 0.08) * pace;
  let delta = p - light;
  let sweep = delta.x * 0.75 + delta.y * 0.45 + warp * 0.1 + t * 0.15;
  let band = exp(-(sweep / 0.32) * (sweep / 0.32));
  let spotlight = exp(-dot(delta * vec2f(1.05, 0.82), delta * vec2f(1.05, 0.82)) * 2.6);
  let glint = exp(-(sweep / 0.08) * (sweep / 0.08)) * spotlight;

  let phase = dot(params.pointer + params.tilt * 2.0, vec2f(0.55, -0.4))
    + p.y * 0.45
    + field * 0.22
    + t * 0.35;
  let iridescence = pearl(phase);

  var color = base;
  color += vec3f(0.034, 0.036, 0.04) * grain;
  // Stronger, always-visible foil wash so motion reads on phones.
  color += iridescence * (0.05 + band * spotlight * 0.28 * mix(1.0, 0.55, params.reduced_motion));
  color += vec3f(0.7, 0.72, 0.76) * glint * 0.22 * mix(1.0, 0.5, params.reduced_motion);
  color += iridescence * glint * 0.14;

  let rim = pow(1.0 - saturate(length(p) * 1.02), 2.2);
  color += (iridescence * 0.4 + vec3f(0.08)) * rim * (0.1 + abs(params.tilt.x) * 0.25);

  let edge = smoothstep(0.0, 0.012, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  color = mix(color + vec3f(0.12), color, edge);

  return vec4f(linearToSrgb3(max(color, vec3f(0.0))), 1.0);
}
