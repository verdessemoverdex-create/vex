import * as tf from '@tensorflow/tfjs-core'; import '@tensorflow/tfjs-backend-webgl'; import '@tensorflow/tfjs-backend-cpu'; import {load} from 'nsfwjs/core'; import {MobileNetV2Model} from 'nsfwjs/models/mobilenet_v2';
let p=null; export const liga=()=>p??=(async()=>{ await tf.setBackend('webgl').catch(()=>false)||await tf.setBackend('cpu'); await tf.ready(); return load('MobileNetV2',{modelDefinitions:[MobileNetV2Model]}); })().catch(e=>{ p=null; throw e; });
/* devolve a chance de cada tipo: Drawing, Hentai, Neutral, Porn, Sexy */
export async function olha(el){ const m=await liga(); return Object.fromEntries((await m.classify(el,5)).map(x=>[x.className,x.probability])); } export const motor=()=>tf.getBackend();
