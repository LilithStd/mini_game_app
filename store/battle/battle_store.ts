import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EnemyStats, EnemyType, BossType } from '../enemy/enemy_store_types';
import { getRandomEnumValue, getRandomNumber } from '@/constants/helpers';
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
	attack:() => void;
	defense:() => void;
	escape:() => void;
	startBattle: (character: CharacterStats, enemy: EnemyType | BossType) => void;
	setPhaseBattle: (phase: PHASE_STATUS) => void;
	enemyTurnActions: MultilanguageType | null;
	characterActions: (actionType: ACTOR_ACTIONS) => void;
	enemyActions: (type: ENEMY_ACTION_TYPE) => void;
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
				set({
					character: character,
					enemy: enemy,
					phaseBattle: PHASE_STATUS.PLAYER_TURN,
					isInitialized: true,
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
			
			attack: () => {
				const { phaseBattle, enemy, character, totalDamage } = get();

				if (phaseBattle !== PHASE_STATUS.PLAYER_TURN) return;
				
				set({
					isActiveTurn: true,
					battleMessages: {
						actor: ACTOR.PLAYER,
						type: ACTOR_ACTIONS.ATTACK,
					}
				});

				const currentHP = enemy.stats.healPoints.current;

				const newHP = Math.max(
					0,
					currentHP - character.stats.attack
				);

				const actualDamage = currentHP - newHP;

				set({
					enemy: {
						...enemy,
						stats: {
							...enemy.stats,
							healPoints: {
								...enemy.stats.healPoints,
								current: newHP,
							},
							activeEffects: enemy.stats.activeEffects,
							death: newHP <= 0,
						}
					},

					totalDamage: {
						...totalDamage,
						character: totalDamage.character + actualDamage,
					},

					phaseBattle: newHP <= 0
						? PHASE_STATUS.DEFAULT
						: PHASE_STATUS.ENEMY_TURN
				});

				get().updateActiveBattleEffects(ACTOR.PLAYER);

				if (newHP <= 0) return;
				get().timeOut(() => {
					const enemyActionTypeOnCurrentIteration = getRandomEnumValue(ENEMY_ACTION_TYPE);
					get().updateActiveBattleEffects(ACTOR.ENEMY);
					get().enemyActions(enemyActionTypeOnCurrentIteration);

					set({battleMessages: null, isActiveTurn: false, phaseBattle: PHASE_STATUS.ENEMY_TURN});
					
				}, 700);
			},
			defense: () => {
				const { phaseBattle, character } = get();

				if (phaseBattle !== PHASE_STATUS.PLAYER_TURN) return;

				const newDefense = character.stats.defense * DEFENSE_MULTIPLIER;

				set({
					character: {
						...character,
						stats: {
							...character.stats,
							defense: newDefense,
						},
					}
				});
			},
			escape: () => {},
			characterActions:(actionType: ACTOR_ACTIONS) => {
				const { phaseBattle, isActiveTurn , character , enemy , totalDamage } = get();
				if (phaseBattle !== PHASE_STATUS.PLAYER_TURN) return;
				if (isActiveTurn) return;

				const finishTurn = () => {
					set({
						battleMessages: null,
						isActiveTurn: false,
						phaseBattle: PHASE_STATUS.ENEMY_TURN,
					});

					get().timeOut(() => {
							const enemyActionTypeOnCurrentIteration = getRandomEnumValue(ENEMY_ACTION_TYPE);
							get().enemyActions(enemyActionTypeOnCurrentIteration);
							
							
						}, 700);
				};

				set({
					isActiveTurn: true,
					battleMessages: {
						actor: ACTOR.PLAYER,
						type: actionType,
					}
				});

				const attack = () => {

					const currentHP = enemy.stats.healPoints.current;

					const newHP = Math.max(
						0,
						currentHP - character.stats.attack
					);

					const actualDamage = currentHP - newHP;

						set({
							enemy: {
								...enemy,
								stats: {
									...enemy.stats,
									healPoints: {
										...enemy.stats.healPoints,
										current: newHP,
									},
									activeEffects: enemy.stats.activeEffects,
									death: newHP <= 0,
								}
							},

							totalDamage: {
								...totalDamage,
								character: totalDamage.character + actualDamage,
							},

							phaseBattle: newHP <= 0
								? PHASE_STATUS.DEFAULT
								: PHASE_STATUS.ENEMY_TURN
						});

						get().updateActiveBattleEffects(ACTOR.PLAYER);

						if (newHP <= 0) return;
						// get().timeOut(() => {
						// 	const enemyActionTypeOnCurrentIteration = getRandomEnumValue(ENEMY_ACTION_TYPE);
						// 	// console.log("Enemy action type on current iteration:", enemyActionTypeOnCurrentIteration);
						// 	get().enemyActions(enemyActionTypeOnCurrentIteration);
						// 	// console.log("Enemy action executed");
						// 	// set({
						// 	// 	battleMessages: null, 
						// 	// 	isActiveTurn: false,
						// 	// 	phaseBattle: PHASE_STATUS.ENEMY_TURN,
						// 	// });
						// 	// console.log(get().phaseBattle);
							
						// }, 700);
				};
				const defense = () => {
					const newDefense = character.stats.defense * DEFENSE_MULTIPLIER;

					set({
						character: {
							...character,
							stats: {
								...character.stats,
								defense: newDefense,
							},
						}
					});
				};
				const escape = () => get().escape();

				get().timeOut(() => {
					switch (actionType) {
					case ACTOR_ACTIONS.ATTACK:
						// console.log("Player attempts to attack");
						attack();
						break;
					case ACTOR_ACTIONS.DEFENSE:
						// console.log("Player attempts to defend");
						defense();
						break;
					case ACTOR_ACTIONS.ESCAPE:
						// console.log("Player attempts to escape");
						escape();
						break;

				}

					if (get().phaseBattle === PHASE_STATUS.ENEMY_TURN) {
						finishTurn();
					} else {
						set({
							battleMessages: null,
							isActiveTurn: false,
						});
					}
				}, 700);

				

				
			},
			enemyActions: (type) => {
				const { phaseBattle, isActiveTurn } = get();
				if (phaseBattle !== PHASE_STATUS.ENEMY_TURN) return;
				if (isActiveTurn) return;

				// console.log("Enemy action type:", type);

				const finishTurn = () => {
					set({
						battleMessages: null,
						isActiveTurn: false,
						phaseBattle: PHASE_STATUS.PLAYER_TURN,
					});
				};

				set({
					isActiveTurn: true,
					battleMessages: {
						actor: ACTOR.ENEMY,
						type:type,
					},
				});

				

				const executeAttack = () => {
					// Расчёт урона
					 const { character, enemy, totalDamage } = get();

					const currentHP = character.stats.healPoints.current;

					const newHP = Math.max(
						0,
						currentHP - enemy.stats.attack
					);

					const actualDamage = currentHP - newHP;

					set({
						character: {
							...character,
							stats: {
								...character.stats,
								healPoints: {
									...character.stats.healPoints,
									current: newHP,
								},
								death: newHP <= 0,
							},
						},

						totalDamage: {
							...totalDamage,
							enemy: totalDamage.enemy + actualDamage,
						},
					});

					if (newHP <= 0) {
						set({
							phaseBattle: PHASE_STATUS.PLAYER_LOSE,
						});
					}
								};

				const executeDefense = () => {
						// Добавление эффекта защиты
						// console.log("Enemy executes defense");
					const { enemy } = get();
					const newDefense = enemy.stats.defense * DEFENSE_MULTIPLIER;

						set({
							enemy: {
								...enemy,
								stats: {
									...enemy.stats,
									defense: newDefense,
								},
							}
						});
					};

				set({
					isActiveTurn: true,
					battleMessages: {
						actor: ACTOR.ENEMY,
						type,
					},
					activeBattleEffects: [...get().activeBattleEffects, {id:Date.now().toString(), actor: ACTOR.ENEMY, type:BATTLE_EFFECT.DEFENSE, remainingTurns: 1 }],
				});

				const executeEscape = () => {
					// Логика побега врага
					// console.log("Enemy attempts to escape");
					// set({
					// 	battleMessages: null,
					// 	isActiveTurn: false,
					// 	phaseBattle: PHASE_STATUS.ENEMY_ESCAPE,
					// });
				};

				const executeEvade = () => {
					// Логика уклонения врага
					// console.log("Enemy attempts to evade");
				};

				const executeSkill = () => {
					// Логика использования навыка врагом
					// console.log("Enemy attempts to use skill");
				};

				get().timeOut(() => {
					console.log("Enemy action bm", get().battleMessages);
					switch (type) {
						case ENEMY_ACTION_TYPE.ATTACK:
							executeAttack();
							// console.log("Enemy executes attack");
							break;
						case ENEMY_ACTION_TYPE.DEFENSE:
							executeDefense();
							// console.log("Enemy executes defense");
							break;
						case ENEMY_ACTION_TYPE.ESCAPE:
							executeEscape();
							// console.log("Enemy executes escape");
							break;
						case ENEMY_ACTION_TYPE.EVADE:
							executeEvade();
							// console.log("Enemy executes evade");
							break;
						case ENEMY_ACTION_TYPE.SKILL:
							executeSkill();
							// console.log("Enemy executes skill");
							break;
					}

					if (get().phaseBattle === PHASE_STATUS.ENEMY_TURN) {
						finishTurn();
					} else {
						set({
							battleMessages: null,
							isActiveTurn: false,
						});
					}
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
							effect.actor === actor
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
				AsyncStorage.removeItem('battle-storage').then(() => {
				});
				set({
					character: {...defaultValues},
					enemy: {...defaultValuesEnemy},
					phaseBattle: PHASE_STATUS.DEFAULT,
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
