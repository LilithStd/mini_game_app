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
			{ ...character, stats: { ...character.stats, attack: 30, defense: 10 } },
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
		expect(useBattleStore.getState().character.stats.defense).toBe(15);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.ENEMY_TURN);

		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(character, enemy);
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ESCAPE);
		jest.runAllTimers();
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_RETREAT);
		expect(useBattleStore.getState().isActiveTurn).toBe(false);
	});

	it('uses the latest stats when the delayed action executes', () => {
		useBattleStore.getState().characterActions(ACTOR_ACTIONS.ATTACK);
		const { character, setCharacterStats } = useBattleStore.getState();
		setCharacterStats({ ...character, stats: { ...character.stats, attack: 40 } });
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().enemy.stats.healPoints.current).toBe(60);
	});

	it('expires enemy effects between enemy turns', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.9);
		for (let turn = 0; turn < 3; turn++) {
			useBattleStore.getState().characterActions(ACTOR_ACTIONS.DEFENSE);
			jest.advanceTimersByTime(2100);
			expect(useBattleStore.getState().activeBattleEffects).toHaveLength(1);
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
});

describe('battle store enemy actions', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		useBattleStore.getState().setDefaultState();
		const { character, enemy, startBattle } = useBattleStore.getState();
		startBattle(
			character,
			{ ...enemy, stats: { ...enemy.stats, attack: 10, defense: 10 } },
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
		expect(useBattleStore.getState().enemy.stats.defense).toBe(15);
		expect(useBattleStore.getState().activeBattleEffects).toEqual([
			expect.objectContaining({ actor: 'enemy', type: 'defense', remainingTurns: 1 }),
		]);
		expect(useBattleStore.getState().phaseBattle).toBe(PHASE_STATUS.PLAYER_TURN);
		useBattleStore.getState().setPhaseBattle(PHASE_STATUS.ENEMY_TURN);
		useBattleStore.getState().enemyActions(ENEMY_ACTION_TYPE.ATTACK);
		jest.advanceTimersByTime(700);
		expect(useBattleStore.getState().activeBattleEffects).toHaveLength(0);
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
});
