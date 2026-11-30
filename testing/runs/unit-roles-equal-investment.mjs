import assert from 'node:assert/strict';
import { initialBetting, confirmBet } from '../../prototype-playtest/betting.mjs';
import { battleLoadout, distance } from '../../prototype-playtest/roster.mjs';
import { simulateBattle } from '../../prototype-playtest/battle.mjs';

const board = 'hex-14';
const rules = 6;
const seeds = { L: 68, M: 77, H: 89, LL: 1125, MH: 915 };
const tierName = { L: '轻型', M: '中型', H: '重型' };

function sealedSet(red, blue) {
  let session = { id: 'roles', balance: 10000, round: { number: 1, board, threshold: 10,
    profile: 'arena-v1', ...initialBetting(seeds[red], seeds[blue]) } };
  const loadout = {};
  for (const [side, formation] of [['red', red], ['blue', blue]]) {
    const paid = confirmBet(session, 1, { sessionId: 'roles', roundNumber: 1, side, amount: 30, requestId: side });
    assert.ok(paid.receipt);
    assert.deepEqual(paid.receipt.effects.map(e => e.kind),
      formation.length === 1 ? ['build','upgrade','upgrade'] : ['build','build','upgrade']);
    session = paid.session;
    const team = session.round.teams[side];
    assert.equal(team.player, 30);
    const roster = team.roster.barracks;
    const plots = side === 'red' ? [[1,5],[2,5]] : [[14,3],[13,3]];
    assert.deepEqual(roster.map(b => b.at), plots.slice(0, formation.length));
    assert.deepEqual(roster.map(b => b.level), formation.length === 1 ? [3] : [2,1]);
    assert.deepEqual(roster.map(b => b.unit.tier), [...formation].map(x => tierName[x]));
    loadout[side] = battleLoadout(team.roster, board, rules);
  }
  assert.equal(session.balance, 9940);
  return loadout;
}

function observe(red, blue) {
  const loadout = sealedSet(red, blue);
  const { frames, result } = simulateBattle(loadout, 120000, board, rules, 2, false, true);
  assert.notEqual(result.winner, 'void');
  const tiers = new Map(Object.values(loadout).flatMap(team =>
    team.barracks.map(b => [b.unit.name, b.unit.tier])));
  let flip, heavy, medium, guard;
  for (const [i, frame] of frames.entries()) {
    const prior = frames[i - 1] ?? frame;
    const changed = Object.keys(frame.owners).filter(k => frame.terrain[k] === 'ground' &&
      prior.owners[k] !== frame.owners[k]);
    if (changed.length && !flip) flip = { ms: frame.elapsed, cells: changed };
    for (const shot of frame.shots) {
      const contact = { ms: frame.elapsed, side: shot.side, name: shot.name, target: shot.targetName,
        distance: distance(shot.from, shot.to, board) };
      if (tiers.get(shot.name) === '重型') {
        assert.ok(contact.distance <= 3);
        if (!heavy) heavy = contact;
      }
      if (!medium && tiers.get(shot.name) === '中型') medium = contact;
    }
    // Planning uses positions before movement. Compare a surviving guard's chosen ID to that state.
    for (const unit of frame.units.filter(u => tiers.get(u.name) === '中型')) {
      const before = prior.units.find(u => u.id === unit.id);
      const enemy = prior.units.find(u => u.id === unit.target && u.side !== unit.side);
      if (!before || !enemy || guard) continue;
      const ally = prior.units.find(u => u.side === unit.side && tiers.get(u.name) === '重型' &&
        distance(before.at,u.at,board) <= 2 && distance(enemy.at,u.at,board) <= u.range);
      if (ally) guard = { ms: frame.elapsed, side: unit.side, target: enemy.name ?? '基础卒',
        guardDistance: distance(before.at,ally.at,board), threatDistance: distance(enemy.at,ally.at,board) };
    }
  }
  assert.ok(flip);
  if ([red, blue].some(lineup => lineup.includes('H'))) assert.ok(heavy);
  if ([red, blue].some(lineup => lineup.includes('M'))) assert.ok(medium);
  if ([red, blue].includes('MH')) assert.ok(guard);
  return { red, blue, result, flip, heavy, medium, guard };
}

for (const [red,blue] of [['L','L'],['M','M'],['H','H'],['L','M'],['M','H'],['LL','MH']]) {
  const first = observe(red,blue);
  console.log(JSON.stringify(first));
  if (red === blue) { assert.equal(first.result.winner,'draw'); continue; }
  const swapped = observe(blue,red);
  console.log(JSON.stringify(swapped));
  assert.deepEqual(first.result.scores,{red:swapped.result.scores.blue,blue:swapped.result.scores.red});
  assert.equal(first.result.endedAtMs,swapped.result.endedAtMs);
  assert.equal(first.result.winner,({red:'blue',blue:'red',draw:'draw'})[swapped.result.winner]);
}
