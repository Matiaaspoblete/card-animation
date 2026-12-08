import { fbmSimplex3d } from "@vgpu/wgsl-std/noise/simplex";
import { remap, saturate } from "@vgpu/wgsl-std/math";
import { linearToSrgb3 } from "@vgpu/wgsl-std/color";

struct Params {
  time: f32,
  reduced_motion: f32,
}

@group(0) @binding(0) var<uniform> params: Params;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let pace = mix(1.0, 0.3, params.reduced_motion);
  let t = params.time * 0.12 * pace;
  let p = (uv - 0.5) * vec2f(1.6, 1.0);

  let field = fbmSimplex3d(vec3f(p * 1.4, t), 4, 2.17, 0.55);
  let soft = saturate(remap(-0.5, 0.65, 0.0, 1.0, field));
  let blob = exp(-dot(p * vec2f(0.9, 1.15) - vec2f(sin(t * 0.7) * 0.2, cos(t * 0.5) * 0.15), p) * 1.4);

  var color = vec3f(0.02, 0.022, 0.028);
  color += vec3f(0.08, 0.085, 0.1) * soft * 0.55;
  color += vec3f(0.12, 0.13, 0.15) * blob * 0.45;
  color += vec3f(0.06, 0.07, 0.09) * (1.0 - uv.y) * 0.35;

  // Keep mostly transparent so the page grid remains visible.
  let alpha = 0.55 + soft * 0.2 + blob * 0.15;
  return vec4f(linearToSrgb3(color), alpha * mix(1.0, 0.7, params.reduced_motion));
}
