# Card

Flipping credit-card demo on a plain black page. The card surface uses a vgpu mesh gradient + iridescent sheen (CSS animated fallback when WebGPU is unavailable).

## Features

- Plain `#000` page background
- Idle 3D float, pointer/touch tilt, optional gyro
- Mesh + sheen on front and back faces
- Animated CSS fallback path
- Respects `prefers-reduced-motion` (reduced, not frozen)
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
