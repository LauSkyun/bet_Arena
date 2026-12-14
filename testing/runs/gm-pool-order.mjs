// GM57-06：用相同的两次胜方下注，对比第二名参与者是真人或陪练时的余点归属。
// 守恒、重试、重启、个人历史和纯真人顺序都可断言。混合组单独报告与首次确认顺序的差异。
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createArenaServer } from '../../server/http.mjs';
import { openArena } from '../../server/shared-arena.mjs';
import { timeline } from '../../prototype-playtest/round.mjs';

async function observe({ seed, winner, partnerMs, playerMs, bot, reopen }) {
  const folder = mkdtempSync(join(tmpdir(), 'gm57-06-'));
  const db = join(folder, 'isolated.sqlite');
  const durations = { betMs: 10_000, battleMs: 40_000 };
  let now = 100_000;
  let arena, server;

  function advanceTo(time) {
    assert.ok(time >= now);
    now = time;
  }

  async function start() {
    arena = openArena(db, { clock: () => now, seed, durations, gmUsers: ['alpha'] });
    server = createArenaServer({ arena });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
  }

  async function stop() {
    if (server?.listening) {
      server.closeAllConnections();
      await new Promise(resolve => server.close(resolve));
    }
    arena?.close();
    arena = null;
  }

  async function request(path, user, data) {
    const headers = { 'Content-Type': 'application/json' };
    if (user) headers.Authorization = 'Bearer ' + user.token;
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      method: data ? 'POST' : 'GET', headers, body: JSON.stringify(data),
    });
    assert.equal(res.status, 200, path);
    return res.json();
  }

  const session = async user => (await request('state', user)).session;
  const download = user => request('archive?round=2&download=1', user);
  async function checkAccount(user) {
    const { round, balance } = await session(user);
    const history = await request('history', user);
    assert.deepEqual(history.entries, [round.result]);
    assert.deepEqual((await download(user)).battle_log.settlement, round.result);
    assert.equal(balance, 9900 + round.result.credit);
    return round.result.credit;
  }

  try {
    await start();
    const login = username => request('login', null, { username });
    const a = await login('alpha'), b = await login('beta'), c = await login('gamma');
    const round = async () => (await session(a)).round;
    const config = { settlementMode: 2, botEnabled: bot, botCount: 1, minAmount: 100, maxAmount: 100 };
    assert.equal((await request('gm/config', a, config)).roundNumber, 2);
    // 封盘后按实际战斗结束时间进入下一局，兼容基地提前被毁。
    advanceTo(timeline(await round()).lock + 1);
    advanceTo(timeline(await round()).next + 1);
    const second = await round();
    assert.equal(second.number, 2);
    assert.equal(now - second.startedAt, 1);
    const loser = winner === 'red' ? 'blue' : 'red';
    const bets = [[100, b, loser, 'b'], [playerMs, a, winner, 'a'], [partnerMs, bot ? null : c, winner, 'c']];
    for (const [ms, user, side, requestId] of bets.sort(([x], [y]) => x - y)) {
      advanceTo(second.startedAt + ms);
      if (!user) {
        await round(); // 由服务推进陪练计划
        continue;
      }
      const body = { sessionId: user.account.uid, roundNumber: 2, requestId, amount: 100, side };
      const { receipt } = await request('bets', user, body);
      assert.equal(receipt.confirmedAt, now);
      assert.equal(receipt.amount, 100);
      assert.equal((await request('bets', user, body)).replayed, true);
    }

    advanceTo(second.startedAt + 9000);
    const times = (doc, source) => doc.bet_log.entries.filter(e => e.source === source && e.accepted).map(e => e.elapsedMs);
    const open = await download(a);
    assert.deepEqual(times(open, 'system'), [4000, 8000]);
    assert.deepEqual(times(open, 'player'), [playerMs]);
    assert.deepEqual(times(open, 'bot'), bot ? [partnerMs] : []);
    assert.deepEqual(times(await download(b), 'player'), [100]);
    assert.deepEqual(times(await download(c), 'player'), bot ? [] : [partnerMs]);
    if (reopen) {
      await stop();
      await start();
    }

    advanceTo(timeline(second).lock + 1);
    const sealed = await round();
    assert.equal(sealed.snapshot.rates[winner], 147);
    advanceTo(timeline(sealed).finish);
    const doc = await download(a);
    const result = doc.battle_log.settlement;
    assert.equal(result.winner, winner);
    assert.equal(result.pool[winner], 200);
    assert.equal(result.pool[loser], 100);
    assert.equal(result.pool.rake, 5);
    assert.equal(result.pool.distributable, 95);
    const playerCredit = await checkAccount(a);
    assert.equal(await checkAccount(b), 0);
    if (bot) {
      assert.deepEqual((await request('history', c)).entries, []);
      assert.equal(doc.sim.length, 1);
      assert.equal(doc.sim[0].side, winner);
    }
    const partnerCredit = bot ? doc.sim[0].credit : await checkAccount(c);
    assert.deepEqual([playerCredit, partnerCredit].sort((x, y) => x - y), [147, 148]);
    assert.equal(playerCredit + partnerCredit + result.pool.rake, 300);
    const byTime = playerMs < partnerMs ? 148 : 147;
    if (!bot) assert.equal(playerCredit, byTime);
    advanceTo(timeline(sealed).next + 1);
    assert.equal((await round()).number, 3);
    const past = await download(a);
    assert.deepEqual(past.battle_log.settlement, result);
    assert.deepEqual(past.sim, doc.sim);
    assert.equal((await session(a)).balance, result.balanceAfter);
    return { playerCredit, partnerCredit, balance: result.balanceAfter, byTime, matchesTimeOrder: playerCredit === byTime };
  } finally {
    await stop();
    rmSync(folder, { recursive: true, force: true });
  }
}

const runs = [];
for (const [seed, winner, partnerMs] of [[6, 'red', 1557], [14, 'blue', 2082]]) {
  for (const bot of [false, true]) {
    for (const playerMs of [500, 3800]) {
      const sample = { seed, winner, partnerMs, playerMs, bot };
      const continuous = await observe({ ...sample, reopen: false });
      const reopened = await observe({ ...sample, reopen: true });
      assert.deepEqual(reopened, continuous);
      runs.push({ ...sample, reopen: false, ...continuous }, { ...sample, reopen: true, ...reopened });
    }
  }
}
console.log(JSON.stringify({ node: process.version, runs, differences: runs.filter(r => !r.matchesTimeOrder).length }, null, 2));
