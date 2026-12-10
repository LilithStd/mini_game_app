import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EnemyStats, EnemyType, BossType } from '../enemy/enemy_store_types';
import { getChancePercent, getRandomEnumValue } from '@/constants/helpers';
import { CharacterStats } from '../character_store';
import { MultilanguageType } from '@/constants/global_types';
import { LANGUAGE } from '../global_store';
const Character_Default_Preview = require('../../assets/character/character_00_preview.jpg');
const ENEMY_DEFAULT_ICON = require('../../assets/enemy/icons/type_enemy_icon.png');
const BOSS_DEFAULT_ICON = require('../../assets/enemy/icons/type_boss_icon.png');

export enum INCOMING_STATUS {
	ATTACK = 'attack',
	ITEM = 'item',
	// DEFAULT = 'default',
}

export enum ENEMY_ACTION_TYPE {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	EVADE = 'evade',
	ESCAPE = 'escape',
	SKILL = 'skill',
	// DEFAULT = 'default',
}

export enum ACTOR_ACTIONS {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	ESCAPE = 'escape',
	SKILL = 'skill',
	ITEM = 'item',
	EVADE = 'evade',
	STAND = 'stand',
	WAIT = 'wait'
}

enum TESTING_ENUM {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	ESCAPE = 'escape',
	EVADE = 'evade',
}

enum ACTOR {
	PLAYER = 'player',
	ENEMY = 'enemy'
}

const ENEMY_ACTIONS_PERCENT = {
	[ENEMY_ACTION_TYPE.ATTACK]: 0.5,
	[ENEMY_ACTION_TYPE.DEFENSE]: 0.2,
	[ENEMY_ACTION_TYPE.EVADE]: 0.1,
	[ENEMY_ACTION_TYPE.ESCAPE]: 0.1,
	[ENEMY_ACTION_TYPE.SKILL]: 0.3
};

const IMPLEMENTED_ENEMY_ACTIONS = {
	ATTACK: ENEMY_ACTION_TYPE.ATTACK,
	DEFENSE: ENEMY_ACTION_TYPE.DEFENSE,
	EVADE: ENEMY_ACTION_TYPE.EVADE,
	ESCAPE: ENEMY_ACTION_TYPE.ESCAPE,
} as const;

type ImplementedEnemyAction = (typeof IMPLEMENTED_ENEMY_ACTIONS)[keyof typeof IMPLEMENTED_ENEMY_ACTIONS];

const ACTOR_NAME = {
	en: {
		[ACTOR.PLAYER]: 'Player',
		[ACTOR.ENEMY]: 'Enemy'
	},
	lv: {
		[ACTOR.PLAYER]: 'Spēlētājs',
		[ACTOR.ENEMY]: 'Ienaidnieks'
	},
	ru: {
		[ACTOR.PLAYER]: 'Игрок',
		[ACTOR.ENEMY]: 'Враг'
	}
}

type EnemyActionsMultilanguage = {
	en: string;
	lv: string;
	ru: string;
}

export const ENEMY_ACTIONS = {
	[ENEMY_ACTION_TYPE.ATTACK]: {
		title: ENEMY_ACTION_TYPE.ATTACK,
		content:{
			en: 'Enemy after small thinking decides to attack',
			lv: 'Pēc īsas pārdomu brīža ienaidnieks nolemj uzbrukt.',
			ru: 'Враг, после недолгих раздумий, решает атаковать.'
		}
	},
	[ENEMY_ACTION_TYPE.DEFENSE]: {
		title: ENEMY_ACTION_TYPE.DEFENSE,
		content: {
			en: 'Enemy decides to defend',
			lv: 'Ienaidnieks nolemj aizstāvēt.',
			ru: 'Враг решает защищаться.'
		}
	},

}

export const ACTOR_ACTIONS_TEMPLATE = (actor: ACTOR, currentLanguage: LANGUAGE) => ({
	[ACTOR_ACTIONS.ATTACK]: {
		title: ACTOR_ACTIONS.ATTACK,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} decides to attack`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} nolemj uzbrukt.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} решает атаковать.`
		}
	},
	[ACTOR_ACTIONS.DEFENSE]: {
		title: ACTOR_ACTIONS.DEFENSE,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} decides to defend`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} nolemj aizstāvēt.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} решает защищаться.`
		}
	},
	[ACTOR_ACTIONS.ESCAPE]: {
		title: ACTOR_ACTIONS.ESCAPE,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} attempts to escape`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} mēģina bēgt.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} пытается сбежать.`
		}
	},
	[ACTOR_ACTIONS.SKILL]: {
		title: ACTOR_ACTIONS.SKILL,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} uses a skill`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} izmanto prasmi.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} использует навык.`
		}
	},
	[ACTOR_ACTIONS.ITEM]: {
		title: ACTOR_ACTIONS.ITEM,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} uses an item`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} izmanto priekšmetu.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} использует предмет.`
		}
	},
	[ACTOR_ACTIONS.STAND]: {
		title: ACTOR_ACTIONS.STAND,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} stands still`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} stāv uz vietas.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} стоит на месте.`
		}
	},
	[ACTOR_ACTIONS.EVADE]: {
		title: ACTOR_ACTIONS.EVADE,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} attempts to evade`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} mēģina izvairīties.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} пытается увернуться.`
		}
	},
	[ACTOR_ACTIONS.WAIT]: {
		title: ACTOR_ACTIONS.WAIT,
		content: {
			en: `${ACTOR_NAME[currentLanguage][actor]} waits`,
			lv: `${ACTOR_NAME[currentLanguage][actor]} gaida.`,
			ru: `${ACTOR_NAME[currentLanguage][actor]} ждёт.`
		}
	}
});


const DEFENSE_MULTIPLIER = 1.5;
const ESCAPE_MULTIPLIER = 0.5;
const EVADE_MULTIPLIER = 0.7;


export enum STATUS_BATTLE_SCREEN {
	DEFAULT = 'default',
	BOSS_BATTLE = 'boss_battle',
	MONSTER_BATTLE = 'monster_battle',
	STORY_BATTLE = 'story_battle',
}

export enum UPDATE_STATS {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	HP = 'healPoints',
	LEVEL = 'level',
	ALL = 'all',
}

export enum PHASE_STATUS {
	PLAYER_TURN = 'player_turn',
	ENEMY_TURN = 'enemy_turn',
	PLAYER_ACTION = 'player_action',
	PLAYER_RETREAT = 'retreat',
	ENEMY_ACTION = 'enemy_action',
	ENEMY_ESCAPE = 'enemy_escape',
	DEFAULT = 'default',
	PLAYER_LOSE = 'lose',
	PLAYER_WIN = 'win',
	WAITING = 'waiting'
}

export enum ACTIONS {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	STAND = 'stand',
	ITEMS = 'items',
	RETREAT = 'retreat',
	// DEFAULT = 'default',
}

enum BATTLE_EFFECT {
	ATTACK = 'attack',
	DEFENSE = 'defense',
	EVASION = 'evasion'
}

enum TYPE_BATTLE_EFFECT {
	BUFF = 'buff',
	DEBUFF = 'debuff'
}


type BattleActions = {
	actor: ACTOR;
	type: ACTOR_ACTIONS|ENEMY_ACTION_TYPE;
};

type ActiveBattleEffect = {
	id: string;
	actor: ACTOR;
	type: BATTLE_EFFECT;
	remainingTurns: number;
};

const resolveEvasion = (effects: ActiveBattleEffect[], actor: ACTOR, chance: number) => {
	const hasEvasion = effects.some(effect => effect.actor === actor && effect.type === BATTLE_EFFECT.EVASION);
	return {
		evaded: hasEvasion && getChancePercent(Math.max(0, Math.min(100, chance))),
		effects: hasEvasion
			? effects.filter(effect => effect.actor !== actor || effect.type !== BATTLE_EFFECT.EVASION)
			: effects,
	};
};

const calculateDamage = (effects: ActiveBattleEffect[], target: ACTOR, attack: number, defense: number) => {
	const isDefending = effects.some(effect => effect.actor === target && effect.type === BATTLE_EFFECT.DEFENSE);
	const effectiveDefense = isDefending ? defense * DEFENSE_MULTIPLIER : defense;
	return Math.max(1, Math.round(attack - effectiveDefense));
};

const timers = new Set<ReturnType<typeof setTimeout>>();

export interface BattleStoreInterface {
	battleStatus: STATUS_BATTLE_SCREEN;
	character: CharacterStats;
	battleMessages: BattleActions | null;
	activeBattleEffects: ActiveBattleEffect[];
	isActiveTurn: boolean;
	isInitialized: boolean;
	enemy: EnemyType | BossType;
	timeOut: (callback: () => void, delay: number) => void;
	clearTimeout: () => void;
	totalDamage: {
		character: number;
		enemy: number;
	};
	phaseBattle:PHASE_STATUS;
	startBattle: (character: CharacterStats, enemy: EnemyType | BossType) => void;
	setPhaseBattle: (phase: PHASE_STATUS) => void;
	enemyTurnActions: MultilanguageType | null;
	characterActions: (actionType: ACTOR_ACTIONS) => void;
	enemyActions: (type: ImplementedEnemyAction) => void;
	setCharacterStats: (stats: CharacterStats) => void;
	setEnemyStats: (stats: EnemyType | BossType) => void;
	setBattleStatus: (status: STATUS_BATTLE_SCREEN) => void;
	setActiveBattleEffects: (effects: ActiveBattleEffect) => void;
	updateActiveBattleEffects: (actor: ACTOR) => void;
	checkActiveBattleEffect: (actor: ACTOR, type: BATTLE_EFFECT) => ActiveBattleEffect | undefined;
	setDefaultState: () => void;
	currentBuffAndDebuff: {
		character: string[];
		enemy: string[];
	};
	setCurrentBuffAndDebuff: (status: string) => void;
}



const defaultValues: CharacterStats = {
	name: 'default_character',
	model: 0,
	preview: Character_Default_Preview,
	stats: {
		level: 1,
		attack: 0,
		defense: 0,
		accuracy: 0,
		criticalRate: 0,
		criticalDamage: 0,
		evasion: 0,
		reduceCriticalDamage: 0,
		atribute: '',
		resistAtribute: '',
		itemsSkills: [],
		activeEffects: [],
		healPoints: { current: 100, max: 100 },
		death: false,
		expirience: 0,
		totalDamage: 0
	}
};
const defaultValuesEnemy: EnemyType = {
	name: 'default_enemy',
	model: 0,
	icon: ENEMY_DEFAULT_ICON,
	stats: {
		level: 1,
		attack: 0,
		defense: 0,
		accuracy: 0,
		criticalRate: 0,
		criticalDamage: 0,
		evasion: 0,
		reduceCriticalDamage: 0,
		atribute: '',
		resistAtribute: '',
		activeEffects: [],
		expirience: 0,
		healPoints: { current: 100, max: 100 },
		death: false,
	},
};

export const useBattleStore = create<BattleStoreInterface>()(
	persist(
		(set, get) => ({
			battleStatus: STATUS_BATTLE_SCREEN.DEFAULT,
			totalDamage: {
				character: 0,
				enemy: 0,
			},
			isInitialized: false,
			phaseBattle: PHASE_STATUS.DEFAULT,
			isActiveTurn: false,
			character: {...defaultValues},
			enemy: {...defaultValuesEnemy},
			battleMessages: null,
			activeBattleEffects: [],
			timeOut: (callback, delay) => {
				const timer = setTimeout(() => {
					timers.delete(timer);
					callback();
				}, delay);

				timers.add(timer);
			},
			clearTimeout: () => {
				timers.forEach(clearTimeout);
				timers.clear();
			},
			startBattle: (character, enemy) => {
				get().clearTimeout();
				set({
					character: character,
					enemy: enemy,
					phaseBattle: PHASE_STATUS.PLAYER_TURN,
					isInitialized: true,
					isActiveTurn: false,
					battleMessages: null,
					activeBattleEffects: [],
					totalDamage: {character: 0, enemy: 0},
				});
			},
			setPhaseBattle: (phase) => set({phaseBattle: phase}),
			setCharacterStats: (stats) => set({character: stats}),
			enemyTurnActions: null,
			setEnemyStats: (stats) => set({enemy: stats}),
			currentBuffAndDebuff: {
				character: [],
				enemy: [],
			},
			
			characterActions: (actionType) => {
				const { phaseBattle, isActiveTurn } = get();
				if (phaseBattle !== PHASE_STATUS.PLAYER_TURN || isActiveTurn) return;
				if (actionType !== ACTOR_ACTIONS.ATTACK &&
					actionType !== ACTOR_ACTIONS.DEFENSE &&
					actionType !== ACTOR_ACTIONS.ESCAPE &&
					actionType !== ACTOR_ACTIONS.EVADE &&
					actionType !== ACTOR_ACTIONS.STAND &&
					actionType !== ACTOR_ACTIONS.WAIT) {
					console.warn(`Unsupported character action: ${actionType}`);
					return;
				}

				get().updateActiveBattleEffects(ACTOR.PLAYER);
				set({
					isActiveTurn: true,
					battleMessages: { actor: ACTOR.PLAYER, type: actionType },
				});

				get().timeOut(() => {
					const { character, enemy, totalDamage, activeBattleEffects } = get();

					switch (actionType) {
						case ACTOR_ACTIONS.ATTACK: {
							const currentHP = enemy.stats.healPoints.current;
							const { evaded, effects } = resolveEvasion(activeBattleEffects, ACTOR.ENEMY, enemy.stats.evasion);
							const newHP = Math.max(0, currentHP - (evaded ? 0 : calculateDamage(activeBattleEffects, ACTOR.ENEMY, character.stats.attack, enemy.stats.defense)));
							set({
								enemy: {
									...enemy,
									stats: {
										...enemy.stats,
										healPoints: { ...enemy.stats.healPoints, current: newHP },
										death: newHP <= 0,
									},
								},
								totalDamage: {
									...totalDamage,
									character: totalDamage.character + currentHP - newHP,
								},
								activeBattleEffects: effects,
								phaseBattle: newHP <= 0 ? PHASE_STATUS.PLAYER_WIN : PHASE_STATUS.ENEMY_TURN,
							});
							break;
						}
						case ACTOR_ACTIONS.DEFENSE:
							get().setActiveBattleEffects({
								id: `${ACTOR.PLAYER}-${BATTLE_EFFECT.DEFENSE}`,
								actor: ACTOR.PLAYER,
								type: BATTLE_EFFECT.DEFENSE,
								remainingTurns: 1,
							});
							set({ phaseBattle: PHASE_STATUS.ENEMY_TURN });
							break;
						case ACTOR_ACTIONS.ESCAPE:
							set({ phaseBattle: PHASE_STATUS.PLAYER_RETREAT });
							break;
						case ACTOR_ACTIONS.EVADE:
							get().setActiveBattleEffects({
								id: `${ACTOR.PLAYER}-${BATTLE_EFFECT.EVASION}`,
								actor: ACTOR.PLAYER,
								type: BATTLE_EFFECT.EVASION,
								remainingTurns: 1,
							});
							set({ phaseBattle: PHASE_STATUS.ENEMY_TURN });
							break;
						case ACTOR_ACTIONS.STAND:
						case ACTOR_ACTIONS.WAIT:
							set({ phaseBattle: PHASE_STATUS.ENEMY_TURN });
							break;
					}

					set({ battleMessages: null, isActiveTurn: false });

					if (get().phaseBattle === PHASE_STATUS.ENEMY_TURN) {
						get().timeOut(() => {
							get().enemyActions(getRandomEnumValue(IMPLEMENTED_ENEMY_ACTIONS));
						}, 700);
					}
				}, 700);
			},
			enemyActions: (type) => {
				const { phaseBattle, isActiveTurn } = get();
				if (phaseBattle !== PHASE_STATUS.ENEMY_TURN || isActiveTurn) return;
				if (type !== ENEMY_ACTION_TYPE.ATTACK &&
					type !== ENEMY_ACTION_TYPE.DEFENSE &&
					type !== ENEMY_ACTION_TYPE.EVADE &&
					type !== ENEMY_ACTION_TYPE.ESCAPE) {
					console.warn(`Unsupported enemy action: ${type}`);
					return;
				}

				get().updateActiveBattleEffects(ACTOR.ENEMY);
				set({
					isActiveTurn: true,
					battleMessages: { actor: ACTOR.ENEMY, type },
				});

				get().timeOut(() => {
					const { character, enemy, totalDamage, activeBattleEffects } = get();

					switch (type) {
						case ENEMY_ACTION_TYPE.ATTACK: {
							const currentHP = character.stats.healPoints.current;
							const { evaded, effects } = resolveEvasion(activeBattleEffects, ACTOR.PLAYER, character.stats.evasion);
							const newHP = Math.max(0, currentHP - (evaded ? 0 : calculateDamage(activeBattleEffects, ACTOR.PLAYER, enemy.stats.attack, character.stats.defense)));
							set({
								character: {
									...character,
									stats: {
										...character.stats,
										healPoints: { ...character.stats.healPoints, current: newHP },
										death: newHP <= 0,
									},
								},
								totalDamage: {
									...totalDamage,
									enemy: totalDamage.enemy + currentHP - newHP,
								},
								activeBattleEffects: effects,
								phaseBattle: newHP <= 0 ? PHASE_STATUS.PLAYER_LOSE : PHASE_STATUS.PLAYER_TURN,
							});
							break;
						}
						case ENEMY_ACTION_TYPE.DEFENSE:
							get().setActiveBattleEffects({
								id: `${ACTOR.ENEMY}-${BATTLE_EFFECT.DEFENSE}`,
								actor: ACTOR.ENEMY,
								type: BATTLE_EFFECT.DEFENSE,
								remainingTurns: 1,
							});
							set({ phaseBattle: PHASE_STATUS.PLAYER_TURN });
							break;
						case ENEMY_ACTION_TYPE.EVADE:
							get().setActiveBattleEffects({
								id: `${ACTOR.ENEMY}-${BATTLE_EFFECT.EVASION}`,
								actor: ACTOR.ENEMY,
								type: BATTLE_EFFECT.EVASION,
								remainingTurns: 1,
							});
							set({ phaseBattle: PHASE_STATUS.PLAYER_TURN });
							break;
						case ENEMY_ACTION_TYPE.ESCAPE:
							set({ phaseBattle: PHASE_STATUS.PLAYER_WIN });
							break;
					}

					set({ battleMessages: null, isActiveTurn: false });
				}, 700);
			},
			setBattleStatus: (status) => {
				if (get().battleStatus !== status) {
					set({battleStatus: status});
				}
			},
			setCurrentBuffAndDebuff: (status) => {},
			checkActiveBattleEffect: (actor, type) => {
				const { activeBattleEffects } = get();

				return activeBattleEffects.find(
					effect => effect.actor === actor && effect.type === type
				);
			},
			setActiveBattleEffects: (effects) => {
				const existingEffects = get().activeBattleEffects;
				if(effects.id && !existingEffects.some(effect => effect.id === effects.id)) {
					set({
						activeBattleEffects: [...get().activeBattleEffects, effects]
					});
				}
			},
			updateActiveBattleEffects: (actor) => {
				set(state => ({
					activeBattleEffects: state.activeBattleEffects
						.map(effect =>
							// Evasion is consumed by the next incoming attack, not by a turn.
							effect.actor === actor && effect.type !== BATTLE_EFFECT.EVASION
								? {
									...effect,
									remainingTurns: effect.remainingTurns - 1,
								}
								: effect
						)
						.filter(effect => effect.remainingTurns > 0),
				}));
			},
			setDefaultState: () => {
				get().clearTimeout();
				set({
					character: {...defaultValues},
					enemy: {...defaultValuesEnemy},
					phaseBattle: PHASE_STATUS.DEFAULT,
					isInitialized: false,
					isActiveTurn: false,
					activeBattleEffects: [],
					totalDamage: {
						character: 0,
						enemy: 0,
					},
					battleMessages: null,
				});
			},
		}),
		{
			name: 'battle-storage',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
