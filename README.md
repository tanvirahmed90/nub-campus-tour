# NUB Campus Tour

**Live:** https://nub-campus-tour.netlify.app

**Khelte:** `NUB-Campus-Tour.html` file-e double-click korun (Chrome ba Edge). Internet ba install lage na.

## Control
WASD hata/gari, Mouse dekha, Shift dour, Space laf/brake, E kaj, F gari, V first person, C photo, M map, T shomoy, Esc menu

**Phone:** bam dike gol stick diye hata, screen tene charpash dekha, Use / Jump / Car button, upore Menu / Map / Photo. Phone aar kore dhorle bhalo.

## Code bodlate
1. Node.js install korun, ei folder-e `npm install`
2. `src/` er file edit korun
3. `npm run build` dile notun `NUB-Campus-Tour.html` toiri hobe

| File | Kaj |
|---|---|
| `src/campus.js` | Main building. **Upore `ROOMS` ar `BACK` list-e room-er naam bodlan** |
| `src/world.js` | Gate, rasta, math, dokan, gach |
| `src/missions.js` | Mission, quiz-er proshno, flame-er jayga |
| `src/people.js` | NPC kothay hatbe, boshbe, ki bolbe (`LINES`) |
| `src/actors.js` | Realistic manush: model, bone animation, dur-er jonno choto model |
| `src/lightvol.js` | Ray-traced alo (bake) ar floor reflection-er shader |
| `src/assets.js`, `src/assets/` | Photo-scan texture, manush, logo |
| `src/physics.js` | Dewal-e dhakka, shiri, camera |
| `src/lift.js`, `src/car.js` | Lift ar gari |
| `src/sky.js`, `src/textures.js` | Akash, alo, texture |
| `src/audio.js` | Shobdo |
| `src/main.js` | Shob kichu ek shathe chalay |

## Kothay ki ache
- Main gate: tower-er pashe, bam dike. Kache gele nije khule. Bhitore shada column-er shari dhore shiri.
- Ground floor: NUB Auditorium, Cafeteria. **G3: CSE floor** (CSE Lab 1, CSE Lab 2, Programming Lab, Networking Lab, Room 304/306, Lab 308, 311-314). **G5: Central Library**.
- Baki room-er naam ar jayga amar anumaan. `src/campus.js` er `ROOMS` e thik kora jay.

## Viva-r jonno mul kotha
- **Three.js / WebGL** diye 3D aka hoy, **esbuild** shob ek file-e bandhe.
- **Batching:** hajar hajar box ek mesh-e jora, tai draw call kom, game druto.
- **Collision:** AABB box + 4 meter-er grid (spatial hash), shudhu kacher box check hoy.
- **Ray tracing (baked global illumination):** game khular shomoy building-ta 192 x 30 x 184 ghorer 3D grid-e bhag hoy. Protita khali ghor theke 14 ta ray chure dekha hoy akash koto ta dekha jay, ar proti ta light theke ray chure dekha hoy majhe dewal ache kina. Tarpor alo dewal-e bounce kore. Result ekta 3D texture-e thake, shob material seta pore. Eta protita frame-e hoy na, shurute ekbar hoy, tai game fast thake.
- **Real-time shadow:** shadow map, shurjo-r dik theke scene-er depth aka hoy.
- **Ambient occlusion:** kon-e alo kom pouchay. Light grid theke ashe, High mode-e GTAO-o jog hoy.
- **Reflection:** floor-er niche theke ulta camera diye scene abar aka hoy (planar reflection), kach-e akash-er reflection.
- **Dynamic light:** shurjo, raat-e street light, gari-r headlight.
- **PBR material:** color + normal + roughness map, photo-scan theke.
- **Animation:** motion-capture kora hata, dour, kotha, bosha. 53 ta bone, ek bhongi theke onnotay mishe jay (blending).
- **LOD:** dur-er manush kom triangle-e aka hoy.
- **Mission:** state machine, protita step ekta event-er opekkhay thake.
- **Adaptive resolution:** FPS komle chobir resolution nijei kome.

Campus-er baire-r look NUB website, Google Street View ar satellite dekhe banano. Bhitorer room-er obosthan anuman kora.

## Credit (competition-e eta bolben)
- Manush ar animation: Microsoft Rocketbox Avatar Library (MIT License)
- Texture ar sunset akash: Poly Haven (CC0)
- Logo: Northern University Bangladesh
- Code: Three.js diye, AI (Claude)-er shahajje banano

Puro license `LICENSES.md`-e. `assets/dl/` holo original download (435 MB), game-er dorkar nei, muche fela jay.
