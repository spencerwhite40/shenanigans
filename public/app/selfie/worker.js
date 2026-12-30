import { makeFaces, readLight, LAYERS } from './face.js';
onmessage = e => { try { const { shots, light } = e.data, o = makeFaces(shots, light ? readLight(light.data, light.w, light.h) : null); postMessage({ o }, LAYERS.map(l => o[l].buffer)); } catch (x) { postMessage({ err: String(x) }); } };
