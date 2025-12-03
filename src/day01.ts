const operationRegex = /(?<direction>L|R)(?<turnsRaw>\d+)/;

const parseOperation = (
  line: string,
): { direction: 'L' | 'R'; turns: number } => {
  const parsed = operationRegex.exec(line)?.groups;

  if (!parsed) {
    throw new Error('Parsing failed');
  }

  const { direction, turnsRaw } = parsed;
  const turns = Number(turnsRaw);

  if (direction !== 'L' && direction !== 'R') {
    throw new Error('Invalid direction');
  }

  return { direction, turns };
};

export function part1(data: string): number {
  let dial = 50;
  let zeroes = 0;

  data.split('\n').forEach((line) => {
    const { direction, turns } = parseOperation(line);
    const turnsWrapped = turns % 100;

    if (direction === 'L') {
      dial -= turnsWrapped;
    } else if (direction === 'R') {
      dial += turnsWrapped;
    }

    if (dial < 0) {
      dial = 100 + dial;
    }

    if (dial > 99) {
      dial = dial % 100;
    }

    if (dial === 0) {
      zeroes += 1;
    }
  });

  return zeroes;
}

export function part2(data: string): number {
  let dial = 50;
  let zeroes = 0;
  let previousDial = 50;

  data.split('\n').forEach((line) => {
    previousDial = dial;
    const { direction, turns } = parseOperation(line);

    const overturns = Math.floor(turns / 100);
    zeroes += overturns;

    const turnsWrapped = turns % 100;

    if (direction === 'L') {
      dial -= turnsWrapped;
    } else if (direction === 'R') {
      dial += turnsWrapped;
    }

    if (dial === 0) {
      zeroes += 1;
    } else if (dial < 0) {
      dial = 100 + dial;

      if (previousDial !== 0) {
        zeroes += 1;
      }
    } else if (dial > 99) {
      dial = dial % 100;

      if (previousDial !== 0) {
        zeroes += 1;
      }
    }
  });

  return zeroes;
}
