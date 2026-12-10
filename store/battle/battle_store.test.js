jest.mock('@react-native-async-storage/async-storage', () =>
	require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { ACTOR_ACTIONS, ENEMY_ACTION_TYPE, PHASE_STATUS, useBattleStore } from './battle_store';

describe('battle store character actions', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		useBattleStore.getState().setDefaultState();
		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(
			{ ...character, stats: { ...character.stats, attack: 30, defense: 0 } },
			{ ...enemy, stats: { ...enemy.stats, attack: 10 } },
		);
	});

	afterEach(() => {
		useBattleStore.getState().clearTimeout();
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	it('executes one attack and hands the turn to the enemy', () => {
		const random = jest.spyOn(Math, 'random').mockReturnValue(0);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		expect(useBattleStore.getState().isActiveTurn).toBe(true);

		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(70);
		expect(useBattleStore.getState().totalDamage.character).toBe(30);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.ENEMY_TURN);

		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().battleMessages.type).toBe(ENEMY_ACTION_TYPE.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(90);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		random.mockRestore();
	});

	it('ends a lethal attack with victory and no enemy action', () => {
		const { enemy, setEnemyStats, characterActions } = useBattleStore.getState();
		setEnemyStats({
			...enemy,
			stats: { ...enemy.stats, healPoints: { ...enemy.stats.healPoints, current: 20 } },
		});
		characterActions(ACTOR_ACTIONS.ATTACK);
		jest.runAllTimers();

		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_WIN);
		expect(useBattleStore.getState().enemy.stats.death).toBe(true);
		expect(useBattleStore.getState().totalDamage.character).toBe(20);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('defends or retreats after the action delay', () => {
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.DEFENSE);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().character.stats.defense).toBe(0);
		expect(useBattleStore.getState().activeBattleEffects).toEqual([
			expect.objectContaining({ actor: 'player', type: 'defense' }),
		]);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.ENEMY_TURN);

		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(character, enemy);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ESCAPE);
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_RETREAT);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('reduces the next enemy hit by the boosted defense and drops the effect afterwards', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0);
		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(
			{ ...character, stats: { ...character.stats, defense: 4 } },
			{ ...enemy, stats: { ...enemy.stats, attack: 10 } },
		);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.DEFENSE);
		jest.advanceTimersByTime(2100);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(96);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(1);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.STAND);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
		jest.advanceTimersByTime(2100);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(90);
	});

	it('uses the latest stats when the delayed action executes', () => {
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, attack: 40 } });
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(60);
	});

	it('expires enemy effects between enemy turns', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.3);
		for (let turn = 0; turn < 3; turn++) {
			useBattleStore.getState().characterActions(ACTOR_ACTIONS.DEFENSE);
			jest.advanceTimersByTime(2100);
			expect(useBattleStore.getState().activeBattleEffects).toHaveLength(2);
		}
	});

	it.each([0, 700, 1400])('cancels pending actions on reset after %i ms', (elapsed) => {
		jest.spyOn(Math, 'random').mockReturnValue(0);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		jest.advanceTimersByTime(elapsed);
		useBattleStore.getState().setDefaultState();
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.DEFAULT);
		expect(useBattleStore.getState().isInitialized).toBe(false);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(100);
		expect(useBattleStore.getState().battleMessages).toBeNull();
	});

	it('cancels an old turn and resets transient state when starting another battle', () => {
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		jest.advanceTimersByTime(700);
		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(character, enemy);
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		expect(useBattleStore.getState().totalDamage.character).toBe(0);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('rejects unsupported actions without locking the turn', () => {
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.SKILL);
		expect(warning).toHaveBeenCalled();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
		expect(jest.getTimerCount()).toBe(0);
	});

	it.each([ACTOR_ACTIONS.STAND, ACTOR_ACTIONS.WAIT])('%s passes the turn without changing stats', (action) => {
		jest.spyOn(Math, 'random').mockReturnValue(0);
		const { character, enemy } = useBattleStore.getState();
		useBattleStore.getState().characterActions(action);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().character).toEqual(character);
		expect(useBattleStore.getState().enemy).toEqual(enemy);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.ENEMY_TURN);
		jest.advanceTimersByTime(1400);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
	});

	it.each([
		[0.49, 100],
		[0.5, 90],
	])('player evasion uses its percent chance and is consumed on attack (%s)', (roll, expectedHP) => {
		const random = jest.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValue(roll);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, evasion: 50 } });
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.EVADE);
		jest.advanceTimersByTime(2100);
		expect(random).toHaveBeenCalledTimes(2);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(expectedHP);
		expect(useBattleStore.getState().totalDamage.enemy).toBe(100 - expectedHP);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
	});

	it('keeps player evasion through non-attacking turns until the next attack', () => {
		jest.spyOn(Math, 'random').mockReturnValueOnce(0.3).mockReturnValueOnce(0).mockReturnValueOnce(0.49);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, evasion: 50 } });
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.EVADE);
		jest.advanceTimersByTime(2100);
		expect(useBattleStore.getState().activeBattleEffects).toEqual(
			expect.arrayContaining([expect.objectContaining({ actor: 'player', type: 'evasion' })]),
		);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.STAND);
		jest.advanceTimersByTime(2100);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(100);
		expect(useBattleStore.getState().activeBattleEffects.some(effect => effect.type === 'evasion')).toBe(false);
	});
});

describe('battle store enemy actions', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		useBattleStore.getState().setDefaultState();
		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(
			character,
			{ ...enemy, stats: { ...enemy.stats, attack: 10, defense: 0 } },
		);
		useBattleStore.getState().setPhaseBattle(PHASE_STATUS.ENEMY_TURN);
	});

	afterEach(() => {
		useBattleStore.getState().clearTimeout();
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	it('executes one delayed attack using the latest enemy stats', () => {
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		expect(useBattleStore.getState().battleMessages).toEqual({
			actor: 'enemy', type: ENEMY_ACTION_TYPE.ATTACK,
		});
		const { enemy, setEnemyStats } = useBattleStore.getState();
		setEnemyStats({ ...enemy, stats: { ...enemy.stats, attack: 25 } });
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().character.stats.healPoints.current).toBe(75);
		expect(useBattleStore.getState().totalDamage.enemy).toBe(25);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
		expect(useBattleStore.getState().battleMessages).toBeNull();
	});

	it('ends a lethal attack with defeat and records only actual damage', () => {
		const { character, setCharacterStats, enemyActions } = useBattleStore.getState();
		setCharacterStats({
			...character,
			stats: { ...character.stats, healPoints: { ...character.stats.healPoints, current: 5 } },
		});
		enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		jest.runAllTimers();
		expect(useBattleStore.getState().character.stats.death).toBe(true);
		expect(useBattleStore.getState().totalDamage.enemy).toBe(5);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_LOSE);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('adds a defense effect only when defense executes and expires it on the next turn', () => {
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.DEFENSE);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.defense).toBe(0);
		expect(useBattleStore.getState().activeBattleEffects).toEqual([
			expect.objectContaining({ actor: 'enemy', type: 'defense', remainingTurns: 1 }),
		]);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		useBattleStore.getState().setPhaseBattle(PHASE_STATUS.ENEMY_TURN);
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
	});

	it('keeps enemy evasion across non-attacking turns and consumes it only once', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.3);
		const { enemy, setEnemyStats } = useBattleStore.getState();
		setEnemyStats({ ...enemy, stats: { ...enemy.stats, evasion: 100 } });
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.EVADE);
		jest.advanceTimersByTime(700);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.STAND);
		jest.advanceTimersByTime(2100);
		expect(useBattleStore.getState().activeBattleEffects).toEqual(
			expect.arrayContaining([expect.objectContaining({ actor: 'enemy', type: 'evasion' })]),
		);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, attack: 30 } });
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(100);
		expect(useBattleStore.getState().activeBattleEffects.some(effect => effect.type === 'evasion')).toBe(false);
		jest.advanceTimersByTime(1400);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(70);
	});

	it('cancels a pending enemy defense when the battle is reset', () => {
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.DEFENSE);
		useBattleStore.getState().setDefaultState();
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.DEFAULT);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('ignores enemy actions outside the enemy turn', () => {
		useBattleStore.getState().setPhaseBattle(PHASE_STATUS.PLAYER_TURN);
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
		expect(jest.getTimerCount()).toBe(0);
	});

	it('reports unsupported enemy actions without modifying the turn', () => {
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.SKILL);
		expect(warning).toHaveBeenCalled();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.ENEMY_TURN);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
		expect(jest.getTimerCount()).toBe(0);
	});

	it.each([
		[0, 0, 70],
		[50, 0.49, 100],
		[50, 0.5, 70],
		[100, 0.99, 100],
	])('enemy evasion %s%% against roll %s resolves the next player attack', (chance, roll, expectedHP) => {
		jest.spyOn(Math, 'random').mockReturnValue(roll);
		const { enemy, setEnemyStats } = useBattleStore.getState();
		setEnemyStats({ ...enemy, stats: { ...enemy.stats, evasion: chance } });
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.EVADE);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, attack: 30 } });
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(expectedHP);
		expect(useBattleStore.getState().totalDamage.character).toBe(100 - expectedHP);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
	});

	it('ends the battle with victory when the enemy escapes', () => {
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ESCAPE);
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_WIN);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
		expect(useBattleStore.getState().battleMessages).toBeNull();
		expect(useBattleStore.getState().enemy.stats.death).toBe(false);
	});
});
