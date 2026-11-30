import { describe, expect, it } from 'vitest';
import { LocalRepository } from './repository';
import {
  PIN_LOCK_MS,
  PIN_MAX_FAILED,
  cleanPinInput,
  isPinCheckResult,
  isTooEasyPin,
  isValidPin,
  memoryPinStorage,
} from './pin';

describe('PIN-hjälpare', () => {
  it('godkänner bara exakt fyra siffror', () => {
    expect(isValidPin('0123')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('1234\n')).toBe(false);
    expect(isValidPin('١٢٣٤')).toBe(false); // andra sifferskrivsätt räknas inte
  });

  it('rensar inmatning och inklistring till högst fyra siffror', () => {
    expect(cleanPinInput('12 34')).toBe('1234');
    expect(cleanPinInput('a1b2c3d4e5')).toBe('1234');
    expect(cleanPinInput('')).toBe('');
    expect(cleanPinInput('99')).toBe('99');
  });

  it('spärrar koder som är för lätta att gissa', () => {
    for (const pin of ['0000', '7777', '1234', '0123', '6789', '4321', '9876']) {
      expect(isTooEasyPin(pin)).toBe(true);
    }
    for (const pin of ['1357', '2468', '1122', '9012', '1243', '0918']) {
      expect(isTooEasyPin(pin)).toBe(false);
    }
  });

  it('känner igen svaren från en kontroll', () => {
    for (const v of ['ok', 'wrong', 'locked', 'none']) expect(isPinCheckResult(v)).toBe(true);
    expect(isPinCheckResult('OK')).toBe(false);
    expect(isPinCheckResult(null)).toBe(false);
  });
});

function setup() {
  let now = Date.UTC(2026, 11, 1, 8, 0, 0);
  const storage = memoryPinStorage();
  const repo = new LocalRepository({ pins: storage, now: () => now });
  return {
    repo,
    storage,
    advance: (ms: number) => {
      now += ms;
    },
  };
}

async function firstPlayerIds(repo: LocalRepository, n: number) {
  const db = await repo.getSnapshot();
  return db.players.slice(0, n).map((p) => p.id);
}

describe('LocalRepository: personlig kod', () => {
  it('sätter en kod bara en gång och bara för spelare som finns', async () => {
    const { repo } = setup();
    const [a, b] = await firstPlayerIds(repo, 2);
    expect(await repo.playersWithPin()).toEqual([]);
    expect(await repo.setPin(a, '1357')).toBe(true);
    expect(await repo.setPin(a, '2468')).toBe(false);
    expect(await repo.setPin('finns-inte', '1357')).toBe(false);
    await expect(repo.setPin(b, '12a4')).rejects.toThrow();
    expect(await repo.playersWithPin()).toEqual([a]);
    // Den andra koden ersatte inte den första.
    expect(await repo.checkPin(a, '1357')).toBe('ok');
    expect(await repo.checkPin(a, '2468')).toBe('wrong');
  });

  it('svarar none utan kod, ok vid rätt och wrong vid fel', async () => {
    const { repo } = setup();
    const [a] = await firstPlayerIds(repo, 1);
    expect(await repo.checkPin(a, '1357')).toBe('none');
    await repo.setPin(a, '1357');
    expect(await repo.checkPin(a, '1357')).toBe('ok');
    expect(await repo.checkPin(a, '7531')).toBe('wrong');
    expect(await repo.checkPin(a, 'abcd')).toBe('wrong');
  });

  it(`låser efter ${PIN_MAX_FAILED} fel i rad i 5 minuter`, async () => {
    const { repo, advance } = setup();
    const [a] = await firstPlayerIds(repo, 1);
    await repo.setPin(a, '1357');
    for (let i = 1; i < PIN_MAX_FAILED; i++) expect(await repo.checkPin(a, '0000')).toBe('wrong');
    expect(await repo.checkPin(a, '0000')).toBe('locked');
    // Låst: även rätt kod nekas.
    expect(await repo.checkPin(a, '1357')).toBe('locked');
    advance(PIN_LOCK_MS - 1000);
    expect(await repo.checkPin(a, '1357')).toBe('locked');
    advance(2000);
    // Låsningen har gått ut: räkningen börjar om från noll.
    for (let i = 1; i < PIN_MAX_FAILED; i++) expect(await repo.checkPin(a, '0000')).toBe('wrong');
    expect(await repo.checkPin(a, '1357')).toBe('ok');
  });

  it('nollställer räknaren vid rätt kod', async () => {
    const { repo } = setup();
    const [a] = await firstPlayerIds(repo, 1);
    await repo.setPin(a, '1357');
    for (let i = 1; i < PIN_MAX_FAILED; i++) await repo.checkPin(a, '0000');
    expect(await repo.checkPin(a, '1357')).toBe('ok');
    for (let i = 1; i < PIN_MAX_FAILED; i++) expect(await repo.checkPin(a, '0000')).toBe('wrong');
  });

  it('låser bara det namn som fått fel', async () => {
    const { repo } = setup();
    const [a, b] = await firstPlayerIds(repo, 2);
    await repo.setPin(a, '1357');
    await repo.setPin(b, '2468');
    for (let i = 0; i < PIN_MAX_FAILED; i++) await repo.checkPin(a, '0000');
    expect(await repo.checkPin(a, '1357')).toBe('locked');
    expect(await repo.checkPin(b, '2468')).toBe('ok');
  });

  it('coachen nollställer: koden försvinner och en ny kan väljas', async () => {
    const { repo } = setup();
    const [a] = await firstPlayerIds(repo, 1);
    await repo.setPin(a, '1357');
    for (let i = 0; i < PIN_MAX_FAILED; i++) await repo.checkPin(a, '0000');
    await repo.resetPin(a);
    expect(await repo.playersWithPin()).toEqual([]);
    expect(await repo.checkPin(a, '1357')).toBe('none');
    expect(await repo.setPin(a, '2468')).toBe(true);
    expect(await repo.checkPin(a, '2468')).toBe('ok');
    // Att nollställa något som inte finns är ofarligt.
    await expect(repo.resetPin('finns-inte')).resolves.toBeUndefined();
  });

  it('sparar aldrig själva koden, och inget av det hamnar i datalagret', async () => {
    const { repo, storage } = setup();
    const [a] = await firstPlayerIds(repo, 1);
    await repo.setPin(a, '1357');
    const raw = storage.read() ?? '';
    expect(raw).not.toContain('1357');
    expect(raw).toMatch(/"hash":"[0-9a-f]{64}"/);
    const snapshot = JSON.stringify(await repo.getSnapshot());
    expect(snapshot).not.toContain('hash');
    expect(snapshot).not.toContain('salt');
  });

  it('samma kod för två personer ger olika avtryck (salt)', async () => {
    const { repo, storage } = setup();
    const [a, b] = await firstPlayerIds(repo, 2);
    await repo.setPin(a, '1357');
    await repo.setPin(b, '1357');
    const pins = JSON.parse(storage.read() ?? '{}') as Record<string, { hash: string }>;
    expect(pins[a].hash).not.toBe(pins[b].hash);
  });
});
