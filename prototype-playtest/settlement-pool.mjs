// 多人测试积分奖池结算（见 requirements/09-player-pool）。
// 奖池只由玩家已确认实扣构成；系统投点只强化，不参与分配。

const legacyPoolRules = 2;
export const playerPoolRules = 3;
const rakePercent = 5n;

export function isPoolRule(rules) {
  return rules === legacyPoolRules || rules === playerPoolRules;
}

// accounts: [{ uid, red, blue }] —— 每账号本轮已确认的胜/败两侧实扣（整数，非负数）。
// winner: 'red' | 'blue' | 'draw' | 'void'。
// 返回 { byUid: Map<uid, credit>, detail }。detail 为公共奖池口径，不含个人金额。
export function settlePlayerPool(accounts, winner, rules = playerPoolRules) {
  const redTotal = accounts.reduce((sum, { red }) => sum + red, 0);
  const blueTotal = accounts.reduce((sum, { blue }) => sum + blue, 0);
  const detail = { red: redTotal, blue: blueTotal, winnerPool: 0, loserPool: 0, rake: 0, distributable: 0 };

  if (rules === playerPoolRules) detail.undistributed = 0;

  // 退款：平局/作废，或只有一边有玩家实扣（对侧只有系统参照投入也一样全退）。
  if (winner === 'draw' || winner === 'void' || redTotal === 0 || blueTotal === 0) {
    const byUid = new Map(accounts.map(({ uid, red, blue }) => [uid, red + blue]));
    return { byUid, detail };
  }

  const winSide = winner;
  const loseSide = winner === 'red' ? 'blue' : 'red';
  const winnerPool = winSide === 'red' ? redTotal : blueTotal;
  const loserPool = loseSide === 'red' ? redTotal : blueTotal;
  const rake = Number((BigInt(loserPool) * rakePercent) / 100n); // 向下取整
  const distributable = loserPool - rake;
  Object.assign(detail, { winnerPool, loserPool, rake, distributable });

  const byUid = new Map();
  const remainders = [];
  let allocated = 0;
  const denominator = BigInt(winnerPool);
  for (const [index, account] of accounts.entries()) {
    const principal = account[winSide];
    const numerator = BigInt(distributable) * BigInt(principal);
    const share = Number(numerator / denominator);
    allocated += share;
    byUid.set(account.uid, principal + share);
    if (rules === legacyPoolRules && principal > 0) {
      remainders.push({ uid: account.uid, remainder: numerator % denominator, index });
    }
  }

  const leftover = distributable - allocated;
  if (rules === legacyPoolRules) {
    // 仅升级前已开的规则 2 轮次保留补点，传入顺序即原服务读取顺序。
    remainders.sort((a, b) => a.remainder === b.remainder
      ? a.index - b.index : a.remainder > b.remainder ? -1 : 1);
    for (const { uid } of remainders.slice(0, leftover)) byUid.set(uid, byUid.get(uid) + 1);
  } else {
    detail.undistributed = leftover;
  }
  return { byUid, detail };
}

// 下注/封盘展示用的奖池回报率（含本金），只按玩家实扣计算，系统投点不计入。
// 若任一边没有玩家实扣则无法成池，返回 null，由界面显示「待成池／退款」。
export function poolRatesFor(teams) {
  const red = teams.red?.player ?? 0;
  const blue = teams.blue?.player ?? 0;
  const rate = (own, other) => {
    if (own <= 0 || other <= 0) return null;
    const rake = Number((BigInt(other) * rakePercent) / 100n);
    const distributable = other - rake;
    return Number(((BigInt(own) + BigInt(distributable)) * 100n) / BigInt(own));
  };
  return { red: rate(red, blue), blue: rate(blue, red) };
}

export function poolPending(teams) {
  return (teams.red?.player ?? 0) <= 0 || (teams.blue?.player ?? 0) <= 0;
}
