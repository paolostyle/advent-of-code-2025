import dedent from 'dedent';
import { cli, define } from 'gunshi';
import { z } from 'zod';

const stringToAocDay = z.codec(
  z.string().regex(z.regexes.integer),
  z.int().min(1).max(25),
  {
    decode: (str) => Number.parseInt(str, 10),
    encode: (num) => num.toString().padStart(2, '0'),
  },
);

type DayModule = {
  part1: (data: string) => string | number;
  part2: (data: string) => string | number;
};

const runCommand = define({
  name: 'run',
  args: {
    day: {
      type: 'positional',
      short: 'd',
      description: 'Day to run.',
    },
    parts: {
      type: 'enum',
      short: 'p',
      choices: ['1', '2', 'all'] as const,
      default: 'all',
      description: 'Parts to run. Defaults to running both parts.',
    },
    test: {
      type: 'boolean',
      short: 't',
      description:
        'Indicates whether the solution should be run with test data.',
    },
  },
  run: async ({ values }) => {
    const { day: rawDay, parts, test } = values;
    const day = stringToAocDay.encode(stringToAocDay.decode(rawDay));

    const { part1, part2 } = (await import(`./src/day${day}.ts`)) as DayModule;
    const data = await Bun.file(
      `./inputs/${test ? 'test' : 'day'}${day}.txt`,
    ).text();

    console.log(`AoC DAY ${day}`, test ? '(test mode)' : '');
    console.log(`====================`);

    if (parts === '1' || parts === 'all') {
      console.time('Part 1 execution time');
      console.log('Part 1 result:', part1(data));
      console.timeEnd('Part 1 execution time');
    }

    if (parts === '2' || parts === 'all') {
      console.time('Part 2 execution time');
      console.log('Part 2 result:', part2(data));
      console.timeEnd('Part 2 execution time');
    }
  },
});

const envSchema = z.object({
  YEAR: z.string(),
  COOKIE: z.string(),
});

const initCommand = define({
  name: 'init',
  args: {
    day: {
      type: 'positional',
      short: 'd',
      description: 'Day to prepare boilerplate for.',
    },
    overwrite: {
      type: 'boolean',
      short: 'o',
      description: 'When passed, it will override the input file.',
    },
  },
  run: async ({ values }) => {
    const { day, overwrite } = values;
    const { COOKIE, YEAR } = envSchema.parse(Bun.env);
    const unpaddedDay = stringToAocDay.decode(day);
    const paddedDay = stringToAocDay.encode(unpaddedDay);

    const inputFile = Bun.file(`./inputs/day${paddedDay}.txt`);
    const testFile = Bun.file(`./inputs/test${paddedDay}.txt`);
    const sourceFile = Bun.file(`./src/day${paddedDay}.ts`);

    if ((await inputFile.exists()) && !overwrite) {
      throw new Error('Pass --overwrite argument to overwrite the input file.');
    }

    const response = await fetch(
      `https://adventofcode.com/${YEAR}/day/${unpaddedDay}/input`,
      {
        headers: {
          cookie: `session=${COOKIE}`,
        },
      },
    );

    await inputFile.write(response);
    console.log(`Input file for day ${paddedDay} created!`);

    if (!(await testFile.exists())) {
      await testFile.write('');
      console.log(`Test file for day ${paddedDay} created!`);
    } else {
      console.log('Test file already exists, skipping...');
    }

    if (!(await sourceFile.exists())) {
      await sourceFile.write(dedent`
        export function part1(data: string): string | number {
          return 0;
        }
        
        export function part2(data: string): string | number {
          return 0;
        }
      `);
      console.log(`Source file for day ${paddedDay} created!`);
    } else {
      console.log('Source file already exists, skipping...');
    }
  },
});

// Define the main command
const mainCommand = define({
  name: 'aoc',
  run: () => {
    console.log('Available commands: init, run');
    console.log('Run "--help" for more information');
  },
});

await cli(Bun.argv.slice(2), mainCommand, {
  name: 'aoccli',
  version: '1.0.0',
  subCommands: {
    run: runCommand,
    init: initCommand,
  },
});
