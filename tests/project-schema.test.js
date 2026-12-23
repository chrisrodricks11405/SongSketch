import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProject } from '../js/platform/project-schema.js';
const sample={title:'Test song',key:0,mode:'major',bpm:100,bars:4,chords:[{numeral:'I',duration:4}],melody:[{row:7,step:0,duration:4}]};
test('accepts a valid SongSketch project',()=>assert.equal(validateProject(sample).valid,true));
test('rejects invalid key and mode',()=>assert.equal(validateProject({...sample,key:12,mode:'alien'}).errors.length,2));
test('rejects missing chord data',()=>assert.equal(validateProject({...sample,chords:null}).valid,false));
test('rejects invalid tempo',()=>assert.equal(validateProject({...sample,bpm:0}).valid,false));
