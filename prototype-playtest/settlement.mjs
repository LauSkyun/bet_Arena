import { winningCredit } from './returns.mjs';
import { isPoolRule, settlePlayerPool } from './settlement-pool.mjs';

export function settleSession(session, battleResult, finishedAt, now, options = {}) {
  const { round, balance } = session;
  if (round.result || now < finishedAt) return session;

  const { roundNumber, stakes, rates, receipts } = round.snapshot;
  const stake = stakes.red + stakes.blue;
  const { winner, scores, damage, decidedBy, fallenBases, endedAtMs } = battleResult;
  const rules = round.snapshot.settlementRules ?? 1;
  let credit = 0;
  let pool = null;
  if (isPoolRule(rules)) {
    const uid = options.uid ?? session.id;
    const settled = options.poolResult ?? settlePlayerPool(options.accounts ?? [{ uid, ...stakes }], winner, rules);
    credit = settled.byUid.get(uid) ?? 0;
    // 平局/作废/单边成池失败走退款：保留退款额，本金与分成记 0，不把退款误记为分成。
    const refunded = winner === 'draw' || winner === 'void' || settled.detail.winnerPool === 0 || settled.detail.loserPool === 0;
    const personal = options.accounts?.find(account => account.uid === uid) ?? stakes;
    const principal = refunded ? 0 : personal[winner];
    pool = { ...settled.detail, principal, share: refunded ? 0 : Math.max(0, credit - principal), refund: refunded ? credit : 0 };
  } else if (winner === 'draw' || winner === 'void') credit = stake;
  else credit = winningCredit(stakes[winner], rates[winner]);

  const balanceAfter = balance + credit;
  const result = {
    round: roundNumber,
    status: 'settled',
    winner,
    scores,
    stakes,
    rates,
    stake,
    credit,
    net: credit - stake,
    balanceAfter,
    settledAt: finishedAt,
    receipts,
  };
  if (isPoolRule(rules)) {
    result.settlementRules = rules;
    result.pool = pool;
  }
  if (decidedBy) result.decidedBy = decidedBy;
  if (damage) result.damage = damage;
  if (fallenBases) Object.assign(result, { fallenBases, endedAtMs });
  return { ...session, balance: balanceAfter, round: { ...round, result } };
}
