# Card

A flipping credit-card demo with a Vercel-grade UI and a WebGPU iridescent sheen powered by [vgpu](https://vgpu.sh).

## Features

- Geist typography, black/white palette, subtle grid background
- Pointer-driven 3D tilt and smooth flip (CVV focus)
- `vgpu` fragment shader surface with noise + holographic sheen
- CSS gradient fallback when WebGPU is unavailable
- Respects `prefers-reduced-motion`
- Client-only GPU init (no SSR crashes)
- Demo data only (`4242 4242 4242 4242`)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run lint
npx vgpu check ./shaders/card-sheen.wgsl
```
