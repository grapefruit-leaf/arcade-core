import type { Bid, ChallengeResult, Rng } from './types.js';

export const DICE_PER_PLAYER = 5;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;

export const BID_FACES: readonly number[] = [2, 3, 4, 5, 6];

const FACES = 6;
const WILD_FACE = 1;

export function rollDice(count: number, random: Rng = Math.random): number[] {
    return Array.from({ length: count }, () => Math.floor(random() * FACES) + 1);
}

export function isValidBid(bid: Bid, totalDice: number): boolean {
    return (
        Number.isInteger(bid.quantity) && bid.quantity >= 1 && bid.quantity <= totalDice && BID_FACES.includes(bid.face)
    );
}

export function isHigherBid(bid: Bid, previousBid: Bid | null): boolean {
    if (!previousBid) return true;
    return (
        bid.quantity > previousBid.quantity || (bid.quantity === previousBid.quantity && bid.face > previousBid.face)
    );
}

export function countMatching(allDice: readonly number[], face: number): number {
    return allDice.filter((die) => die === face || die === WILD_FACE).length;
}

export function resolveChallenge(bid: Bid, allDice: readonly number[]): ChallengeResult {
    const count = countMatching(allDice, bid.face);
    return { count, loser: count >= bid.quantity ? 'challenger' : 'bidder' };
}
