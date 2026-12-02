import assert from 'node:assert/strict';
import { initial, cutoff, validate, localRepository as repo } from '../lib/data.ts';
const memory = new Map();
globalThis.localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
const event = { ...initial, id: 'test', date: '2099-11-21', deadline: '2099-11-20' };
assert.equal(validate(event), '');
repo.save(event);
repo.save({ ...event, name: 'Editada' });
assert.equal(repo.invitations().length, 1);
assert.equal(repo.invitations()[0].name, 'Editada');
const response = { id: 'guest-a', invitationId: 'test', name: 'Alex', attending: true, companions: 2, message: '¡Nos vemos!', updatedAt: new Date().toISOString() };
repo.respond(event, response);
assert.equal(repo.responses('test').reduce((n,r) => n + (r.attending ? r.companions + 1 : 0), 0), 3);
repo.respond(event, { ...response, attending: false, companions: 0 });
assert.equal(repo.responses('test').length, 1);
assert.equal(repo.responses('test')[0].attending, false);
repo.respond(event, { ...response, id: 'guest-b' });
assert.equal(repo.responses('test').length, 2, 'Nombres iguales conservan identidades distintas');
assert.throws(() => repo.respond(event, { ...response, companions: 3 }));
assert.throws(() => repo.respond({ ...event, companions: false }, response));
assert.throws(() => repo.respond(event, { ...response, attending: false, companions: 1 }));
assert.throws(() => repo.respond(event, { ...response, name: ' ' }));
assert.throws(() => repo.respond({ ...event, deadline: '2020-01-01' }, response));
assert.equal(new Date(cutoff({ ...event, deadline: '2026-11-20' })).toISOString(), '2026-11-21T05:59:59.000Z');
assert.equal(repo.responses('other').length, 0);


assert.equal(new Date((await import('../lib/data.ts')).eventTimestamp(event)).toISOString(), '2099-11-22T00:00:00.000Z');
assert.equal(new Date((await import('../lib/data.ts')).eventTimestamp({date:'2026-07-01',time:'18:00',timezone:'Europe/Madrid'})).toISOString(), '2026-07-01T16:00:00.000Z');
assert.ok(Number.isNaN((await import('../lib/data.ts')).eventTimestamp({date:'',time:'',timezone:'America/Mexico_City'})));

console.log('Comprobaciones correctas: guardado, RSVP, identidad, límites, cierre y contador con zonas horarias y datos vacíos.');

const { getMusic } = await import('../lib/data.ts');
assert.equal(getMusic(event), 'disco', 'Las invitaciones anteriores heredan la música de su tema');
assert.equal(getMusic({...event, theme:'party'}), 'dembow');
assert.equal(getMusic({...event, music:'none'}), 'none');
assert.equal(getMusic({...event, theme:'orbit', music:'house'}), 'house');
assert.equal(getMusic({...event, music:'unknown'}), 'disco');
assert.notEqual(validate({...event, music:'unknown'}), '');
repo.save({...event, music:'cosmic'});
assert.equal(repo.invitations()[0].music, 'cosmic');
console.log('Música: valores heredados, selección, silencio, validación y persistencia correctos.');
