import assert from 'node:assert/strict';
import {wrap,stringY,springStep,swingStep,nearestAt} from '../lib/polaroid-physics.ts';
assert.equal(wrap(-1,6),5);assert.equal(wrap(1,0),0);
assert.equal(stringY(0,1000,40,46),40);assert.equal(stringY(500,1000,40,46),86);assert.equal(stringY(1000,1000,40,46),40);assert.ok(Number.isFinite(stringY(0,0,40,46)));
let x=0,v=0;for(let i=0;i<300;i++)[x,v]=springStep(x,v,300,1/60);assert.ok(Math.abs(x-300)<.01);assert.ok(Math.abs(v)<.01);
let angle=.5,velocity=0;for(let i=0;i<300;i++)[angle,velocity]=swingStep(angle,velocity,0,1/60,1);assert.ok(Math.abs(angle)<.001);assert.ok(Math.abs(swingStep(0,0,100000,1/30,1)[0])<=.6);
assert.equal(nearestAt(-100,200,6),0);assert.equal(nearestAt(550,200,6),3);assert.equal(nearestAt(10000,200,6),5);assert.equal(nearestAt(0,0,0),0);
console.log('Polaroids: cuerda, muelle, amortiguación, límites e índices correctos.');
