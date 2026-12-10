import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { countMatching, isHigherBid, isValidBid, resolveChallenge, rollDice, type Bid } from '../dist/index.js';

const bid = (quantity: number, face: number): Bid => ({ quantity, face });

const sequence = (...values: number[]) => () => values.shift() ?? 0;

describe('rollDice', () => {
  test('rolls count dice from 1 to 6', () => {
    for (let i = 0; i < 200; i++) {
      const dice = rollDice(5);
      assert.equal(dice.length, 5);
      assert.ok(dice.every((die) => Number.isInteger(die) && die >= 1 && die <= 6));
    }
    assert.deepEqual(rollDice(0), []);
  });

  test('uses random for every die, so the same numbers give the same roll', () => {
    assert.deepEqual(rollDice(4, sequence(0, 0.2, 0.5, 0.999)), [1, 2, 4, 6]);
  });
});

describe('isValidBid', () => {
  test('accepts 1 up to every die on the table, of faces 2 to 6', () => {
    assert.equal(isValidBid(bid(1, 2), 15), true);
    assert.equal(isValidBid(bid(15, 6), 15), true);
  });

  test('rejects bids on ones, unknown faces, and quantities the table can’t have', () => {
    assert.equal(isValidBid(bid(3, 1), 15), false);
    assert.equal(isValidBid(bid(3, 7), 15), false);
    assert.equal(isValidBid(bid(0, 4), 15), false);
    assert.equal(isValidBid(bid(16, 4), 15), false);
    assert.equal(isValidBid(bid(2.5, 4), 15), false);
  });
});

describe('isHigherBid', () => {
  test('any bid opens the round', () => {
    assert.equal(isHigherBid(bid(1, 2), null), true);
  });

  test('raises with more dice of any face, or as many dice of a higher face', () => {
    assert.equal(isHigherBid(bid(4, 2), bid(3, 6)), true);
    assert.equal(isHigherBid(bid(3, 5), bid(3, 4)), true);
  });

  test('does not raise with fewer dice, the same bid, or a lower face', () => {
    assert.equal(isHigherBid(bid(2, 6), bid(3, 2)), false);
    assert.equal(isHigherBid(bid(3, 4), bid(3, 4)), false);
    assert.equal(isHigherBid(bid(3, 3), bid(3, 4)), false);
  });
});

describe('countMatching and resolveChallenge', () => {
  const table = [1, 5, 5, 2, 6, 1, 3, 5, 4, 2];

  test('ones are wild and count as every face', () => {
    assert.equal(countMatching(table, 5), 5);
    assert.equal(countMatching(table, 6), 3);
    assert.equal(countMatching(table, 1), 2);
    assert.equal(countMatching([], 4), 0);
  });

  test('the challenger loses when the table has at least the bid', () => {
    assert.deepEqual(resolveChallenge(bid(5, 5), table), { count: 5, loser: 'challenger' });
    assert.deepEqual(resolveChallenge(bid(2, 6), table), { count: 3, loser: 'challenger' });
  });

  test('the bidder loses when the table has fewer', () => {
    assert.deepEqual(resolveChallenge(bid(6, 5), table), { count: 5, loser: 'bidder' });
  });
});
