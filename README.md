# @honglinwei/arcade-core

Pure game logic for my arcade (2048, Battleship, Liar's Dice), plus the socket message types shared by the frontend, API and realtime service. Written in TypeScript, and the package includes `.d.ts` files. No DOM, Node or Svelte code, and no function changes its input.

```sh
npm install @honglinwei/arcade-core
```

## Liar's Dice

```ts
import { isHigherBid, resolveChallenge, rollDice } from '@honglinwei/arcade-core';

const allDice = [rollDice(5), rollDice(5), rollDice(5)].flat();
isHigherBid({ quantity: 3, face: 6 }, { quantity: 3, face: 4 }); // true
resolveChallenge({ quantity: 3, face: 6 }, allDice); // { count, loser: 'bidder' | 'challenger' }
```

| Function | Returns |
| --- | --- |
| `rollDice(count, random?)` | `count` dice from 1 to 6. |
| `isValidBid(bid, totalDice)` | `true` if the quantity is 1 to `totalDice` and the face is 2 to 6. |
| `isHigherBid(bid, previousBid)` | `true` if `bid` beats `previousBid`, or `previousBid` is `null`. |
| `countMatching(allDice, face)` | How many dice show `face` or a 1. |
| `resolveChallenge(bid, allDice)` | `{ count, loser }`. `loser` is `'challenger'` if `count >= bid.quantity`, else `'bidder'`. |

Rules: 5 dice each, and ones are wild, so bids use faces 2 to 6. A higher bid has more dice, or the same number of a higher face. No "spot on" call. Constants: `DICE_PER_PLAYER` (5), `MIN_PLAYERS` (3), `MAX_PLAYERS` (6).

## Socket protocol

Defined in `src/protocol.ts`. Every message is `{ type, payload }`:

```ts
type ClientMessage =
  | { type: 'auth'; payload: { ticket: string } } // must be first
  | { type: 'join'; payload: { gameId: number } }
  | { type: 'start'; payload: {} }
  | { type: 'bid'; payload: Bid }
  | { type: 'challenge'; payload: {} }
  | { type: 'joinChat'; payload: {} }
  | { type: 'chat'; payload: { text: string } }
  | { type: 'ping'; payload: {} };

type ServerMessage =
  | { type: 'room'; payload: RoomState }
  | { type: 'chatHistory'; payload: { messages: ChatMessage[] } }
  | { type: 'chat'; payload: ChatMessage }
  | { type: 'error'; payload: { message: string } };
```

In the source, `{}` is `Record<string, never>`. Also exported: `RoomState`, `RoomPlayer`, `Reveal`, `LiarsDiceGame`, `ChatMessage`, `Ticket`, `Account`, `GameStatus`, `RECONNECT_SECONDS` (30) and `MAX_CHAT_LENGTH` (500).

## 2048

| Function | Returns |
| --- | --- |
| `move(board, direction)` | A new board after sliding. Each tile merges at most once. Throws `TypeError` for an unknown direction. |
| `spawn(board, rng?)` | A new board with a 2 (90%) or 4 (10%) in a random empty cell. |
| `canMove(board, direction)` / `hasMoves(board)` | Whether that move, or any move, changes the board. |
| `score(board)` | Points from the move that made `board`. (Written before the 10/26 instruction update.) |
| `hasWon(board, target = 2048)` | `true` once a tile reaches `target`. |
| `createBoard(size = 4)`, `fromValues(grid)`, `toValues(board)` | Make a board, or convert to and from a grid of numbers (`0` = empty). |

## Battleship

| Function | Returns |
| --- | --- |
| `createRandomBoard(random?)` | A 10×10 board with the five ships of `FLEET` and no shots. |
| `isValidShot(board, x, y)` | `true` if the square is on the board and hasn't been shot. |
| `updateBoard(board, x, y)` | A new board with the shot added. Throws `RangeError` if the shot isn't valid. |
| `isGameComplete(board)` | `true` when every ship is sunk. |
| `shipAt`, `isSunk`, `hideShips` | Helpers. `hideShips` keeps only sunk ships, for the opponent's view. |

Pass a seeded `random` or `rng` to get the same results every time.

## Versions

The package follows semver (see `CHANGELOG.md`). 1.x releases only add things, so the apps, which use `^1.2.0`, can run `npm update @honglinwei/arcade-core` without code changes.

## Development

```sh
npm install
npm test        # builds to dist, then runs the tests (Node 22.18+)
npm run check   # tsc --noEmit
npm run build   # JavaScript and .d.ts files in dist
```