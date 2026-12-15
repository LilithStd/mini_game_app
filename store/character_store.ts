import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Character_Default = require('../assets/character/character_00.jpg');
const Character_Default_Preview = require('../assets/character/character_00_preview.jpg');

const Character = {
	CHARACTER_1: require('../assets/character/character_00.jpg'),
	CHARACTER_2: require('../assets/character/character_01.jpg'),
	CHARACTER_3: require('../assets/character/character_02.jpg'),
};

const LEVELS = [
	{level: 1, experience: 1000, reward: 'none'},
	{level: 2, experience: 2000, reward: 'small potion'},
	{level: 3, experience: 3000, reward: 'medium potion'},
	{level: 4, experience: 4000, reward: 'large potion'},
	{level: 5, experience: 5000, reward: 'bronze sword'},
	{level: 6, experience: 6000, reward: 'silver sword'},
	{level: 7, experience: 7000, reward: 'golden armor'},
	{level: 8, experience: 8000, reward: 'magic ring'},
	{level: 9, experience: 9000, reward: 'legendary scroll'},
	{level: 10, experience: 10000, reward: 'dragon slayer sword'},
	{level: 11, experience: 11000, reward: 'none'},
	{level: 12, experience: 12000, reward: 'none'},
	{level: 13, experience: 13000, reward: 'none'},
	{level: 14, experience: 14000, reward: 'none'},
	{level: 15, experience: 15000, reward: 'none'},
	{level: 16, experience: 16000, reward: 'none'},
	{level: 17, experience: 17000, reward: 'none'},
	{level: 18, experience: 18000, reward: 'none'},
	{level: 19, experience: 19000, reward: 'none'},
	{level: 20, experience: 20000, reward: 'none'},
];

const count_character_in_pull = 3;

// export type Character_Pull_Type = {
// 	name: string;
// 	model: number;
// };

const Character_Pull: CharacterStats[] = [
	{
		name: 'character_name_0 - Knight',
		model: require('../assets/character/character_00.jpg'),
		preview: require('../assets/character/character_00_preview.jpg'),
		stats:{
			level: 1,
			attack: 8,
			defense: 10,
			accuracy: 2,
			criticalRate: 5,
			criticalDamage: 10,
			evasion: 0,
			reduceCriticalDamage: 20,
			atribute: 'none',
			resistAtribute: [],
			activeEffects: [],
			itemsSkills: [],
			healPoints: { current: 100, max: 100 },
			expirience: 0,
			totalDamage: 0,
			death: false,
		}
		
	},
	{
		name: 'character_name_1 - Warrior',
		model: require('../assets/character/character_01.jpg'),
		preview: require('../assets/character/character_01_preview.jpg'),
		stats:{
			level: 1,
			attack: 10,
			defense: 8,
			accuracy: 4,
			criticalRate: 5,
			criticalDamage: 10,
			evasion: 4,
			reduceCriticalDamage: 40,
			atribute: 'fire',
			resistAtribute: [],
			itemsSkills: [],
			activeEffects: [],
			healPoints: { current: 120, max: 120 },
			expirience: 0,
			totalDamage: 0,
			death: false,
		}
	},
	{
		name: 'character_name_2 - Mage',
		model: require('../assets/character/character_02.jpg'),
		preview: require('../assets/character/character_02_preview.jpg'),
		stats:{
			level: 1,
			attack: 12,
			defense: 6,
			accuracy: 3,
			criticalRate: 10,
			criticalDamage: 10,
			evasion: 0,
			reduceCriticalDamage: 40,
			atribute: 'ice',
			resistAtribute: [],
			itemsSkills: [],
			activeEffects: [],
			healPoints: { current: 80, max: 80 },
			expirience: 0,
			totalDamage: 0,
			death: false,
		}
	},
];

export type Character_Type = {
	name: string;
	model: number;
	level: number;
};

export type CharacterInventoryType = {
	id: string;
	name: string;
	count: number;
};

const isValidInventoryItem = (item: unknown): item is CharacterInventoryType =>
	typeof item === 'object' && item !== null &&
	'id' in item && typeof item.id === 'string' && item.id.trim().length > 0 &&
	'name' in item && typeof item.name === 'string' && item.name.trim().length > 0 &&
	'count' in item && typeof item.count === 'number' &&
	Number.isSafeInteger(item.count) && item.count > 0;

export enum INVENTORY_ITEM_TYPE {
	WEAPON = 'weapon',
	ARMOR = 'armor',
	CONSUMBLES = 'consumables',
}

export enum INVENTORY_ITEM_ARMOR_SUBTYPE {
	HELMET = 'helmet',
	BODY = 'body',
	BOOTS = 'boots',
}

export enum INVENTORY_ITEM_ARMOR_TYPE {
	HEAVY = 'heavy',
	LIGHT = 'light',
	ROBE = 'robe',
}

export enum INVENTORY_ITEM_WEAPON_SUBTYPE {
	SWORD = 'sword',
	SPEAR = 'spear',
	BOW = 'bow',
	BLUNT = 'blunt',
	AXE = 'axe',
	STAFF = 'staff',
}

// export enum INVENTORY_ITEM_WEAPON_SUBTYPE {
// 	ONE_HAND = 'one_hand',
// 	DOUBLE_HANDS = 'double_hands',
// }

export enum INVENTORY_ITEM_CONSUMBLES_TYPE {
	POTION = 'potion',
	CURRENCY = 'currency',
	KEY = 'key',
	CRYSTAL = 'crystal',
}

export enum INVENTORY_ITEM_CONSUMBLES_SUBTYPE_POTIONS_BUFF {
	ATTACK_BUFF = 'attack_buff',
	DEFENSE_BUFF = 'defense_buff',
	EVASION_BUFF = 'evasion_buff',
}

export enum INVENTORY_ITEM_CONSUMBLES_SUBTYPE_KEYS {
	TREASURE = 'treasure',
	DOOR = 'door',
	DUNGEON = 'dungeon',
}
export enum INVENTORY_ITEM_CONSUMBLES_SUBTYPE_POTIONS {
	HEAL_RESTORE = 'heal_restore',
	BUFF_CHARACTER = 'buff_character',
	ESCAPE_CHARACTER = 'escape_character',
}
export enum INVENTORY_ITEM_CONSUMBLES_SUBTYPE_CURRENCY {
	GOLD = 'gold',
	FANG_MONSTERS = 'fang_monsters',
}

export enum INVENTORY_ITEM_CONSUMBLES_SUBTYPE_CRYSTAL {
	CHARACTER_UP = 'character_up',
	ITEM_UP = 'item_up',
}

export type CharacterStats = {
	name: string;
	model: number;
	preview: number;
	stats:{
		level: number;
		attack: number;
		defense: number;
		accuracy: number;
		criticalRate: number;
		criticalDamage: number;
		evasion: number;
		itemsSkills: string[];
		reduceCriticalDamage: number;
		atribute: string;
		resistAtribute: string[];
		expirience: number;
		healPoints: { current: number; max: number; };
		totalDamage: number;	
		activeEffects: {
			id: string;
			type: string;
			remainingTurns: number;
		}[];
		death: boolean;
	}
};

const cloneCharacterStats = (character: CharacterStats): CharacterStats => ({
	...character,
	stats: {
		...character.stats,
		itemsSkills: [...character.stats.itemsSkills],
		healPoints: {...character.stats.healPoints},
		activeEffects: character.stats.activeEffects.map(effect => ({...effect})),
	},
});

const CharacterEquipDefault = {
	weapon: {
		name: '',
		stats: {
			attack: 0,
			accuracy: 0,
			criticalRate: 0,
			criticalDamage: 0,
			atribute: '',
			itemSkill: '',
		},
	},
	armor: {
		body: {
			name: '',
			stats: {
				defense: 0,
				evasion: 0,
				reduceCriticalDamage: 0,
				resistAtribute: '',
				itemSkill: '',
			},
		},
		helmet: {
			name: '',
			stats: {
				defense: 0,
				evasion: 0,
				reduceCriticalDamage: 0,
				resistAtribute: '',
				itemSkill: '',
			},
		},
		boots: {
			name: '',
			stats: {
				defense: 0,
				evasion: 0,
				reduceCriticalDamage: 0,
				resistAtribute: '',
				itemSkill: '',
			},
		},
	},
};

export type CharacterEquip = {
	weapon: {
		id?: string;
		name: string;
		stats: {
			attack: number;
			accuracy: number;
			criticalRate: number;
			criticalDamage: number;
			atribute: string;
			itemSkill: string;
		};
	};
	armor: {
		body: {
			id?: string;
			name: string;
			stats: {
				defense: number;
				evasion: number;
				reduceCriticalDamage: number;
				resistAtribute: string;
				itemSkill: string;
			};
		};
		helmet: {
			id?: string;
			name: string;
			stats: {
				defense: number;
				evasion: number;
				reduceCriticalDamage: number;
				resistAtribute: string;
				itemSkill: string;
			};
		};
		boots: {
			id?: string;
			name: string;
			stats: {
				defense: number;
				evasion: number;
				reduceCriticalDamage: number;
				resistAtribute: string;
				itemSkill: string;
			};
		};
	};
};

const CharacterDefaultStats = {
	name: 'default_character',
	model: Character_Default,
	preview: Character_Default_Preview,
	stats: {
		level: 1,
		attack: 10,
		defense: 0,
		accuracy: 0,
		criticalRate: 0,
		criticalDamage: 0,
		evasion: 0,
		reduceCriticalDamage: 0,
		atribute: 'none',
		resistAtribute: [],
		itemsSkills: [],
		activeEffects: [],
		healPoints: { current: 100, max: 100 },
		expirience: 0,
		totalDamage: 0,
		death: false,
	},
};

export enum UPDATE_CHARACTER_STATS {
	NAME = 'name',
	MODEL = 'model',
	LEVEL = 'level',
	ATTACK = 'attack',
	DEFENSE = 'defense',
	ACCURACY = 'accuracy',
	EVASION = 'evasion',
	CRITICAL_RATE = 'criticalRate',
	CRITICAL_DAMAGE = 'criticalDamage',
	REDUCE_CRITICAL_DAMAGE = 'reduceCriticalDamage',
	ATRIBUTE = 'atribute',
	RESIST_ATRIBUTE = 'resistAtribute',
	ITEM_SKILL = 'itemSkill',
	HEAL_POINTS = 'healPoints',
	EXPIRIENCE = 'expirience',
	TOTAL_DAMAGE = 'totalDamage',
	DEATH = 'death',
	ALL = 'all',
}

export type UpdateItemStats = {
	attack?: number;
	defense?: number;
	accuracy?: number;
	criticalRate?: number;
	criticalDamage?: number;
	evasion?: number;
	reduceCriticalDamage?: number;
	resistAtribute?: string;
	atribute?: string;
	itemSkill?: string;
	healPoints?: { current: number; max: number; };
};

type CharacterUpdateValues = {
	[UPDATE_CHARACTER_STATS.NAME]: string;
	[UPDATE_CHARACTER_STATS.MODEL]: number;
	[UPDATE_CHARACTER_STATS.LEVEL]: number;
	[UPDATE_CHARACTER_STATS.ATTACK]: number;
	[UPDATE_CHARACTER_STATS.DEFENSE]: number;
	[UPDATE_CHARACTER_STATS.ACCURACY]: number;
	[UPDATE_CHARACTER_STATS.EVASION]: number;
	[UPDATE_CHARACTER_STATS.CRITICAL_RATE]: number;
	[UPDATE_CHARACTER_STATS.CRITICAL_DAMAGE]: number;
	[UPDATE_CHARACTER_STATS.REDUCE_CRITICAL_DAMAGE]: number;
	[UPDATE_CHARACTER_STATS.ATRIBUTE]: string;
	[UPDATE_CHARACTER_STATS.RESIST_ATRIBUTE]: string;
	[UPDATE_CHARACTER_STATS.ITEM_SKILL]: string;
	[UPDATE_CHARACTER_STATS.HEAL_POINTS]: number;
	[UPDATE_CHARACTER_STATS.EXPIRIENCE]: number;
	[UPDATE_CHARACTER_STATS.TOTAL_DAMAGE]: number;
	[UPDATE_CHARACTER_STATS.DEATH]: boolean;
	[UPDATE_CHARACTER_STATS.ALL]: CharacterStats;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
	typeof value === 'number' && Number.isFinite(value);

const isCharacterStats = (value: unknown): value is CharacterStats => {
	if (!isRecord(value) || typeof value.name !== 'string' ||
		!isFiniteNumber(value.model) || !isFiniteNumber(value.preview) ||
		!isRecord(value.stats)) return false;
	const stats = value.stats;
	const numericFields = ['level', 'attack', 'defense', 'accuracy', 'criticalRate',
		'criticalDamage', 'evasion', 'reduceCriticalDamage', 'expirience', 'totalDamage'];
	if (!numericFields.every(field => isFiniteNumber(stats[field])) ||
		typeof stats.atribute !== 'string' || typeof stats.death !== 'boolean' ||
		!Array.isArray(stats.resistAtribute) || !stats.resistAtribute.every(item => typeof item === 'string') ||
		!Array.isArray(stats.itemsSkills) || !stats.itemsSkills.every(item => typeof item === 'string') ||
		!Array.isArray(stats.activeEffects) ||
		!stats.activeEffects.every(effect => isRecord(effect) && typeof effect.id === 'string' &&
			typeof effect.type === 'string' && isFiniteNumber(effect.remainingTurns)) ||
		!isRecord(stats.healPoints)) return false;
	return isFiniteNumber(stats.healPoints.current) && isFiniteNumber(stats.healPoints.max) &&
		stats.healPoints.max >= 0 && stats.healPoints.current >= 0 &&
		stats.healPoints.current <= stats.healPoints.max;
};

type EquipItem = {id: string; name: string; stats: UpdateItemStats};

const equipmentStatKeys = [
	'attack',
	'defense',
	'accuracy',
	'criticalRate',
	'criticalDamage',
	'evasion',
	'reduceCriticalDamage',
] as const;

const isConfiguredEquipmentValue = (value: string | undefined): value is string =>
	typeof value === 'string' && value.trim() !== '' && value.trim().toLowerCase() !== 'none';

const normalizeEquipmentValues = (value: unknown): string[] => {
	const values = Array.isArray(value) ? value : [value];
	return values.filter(isConfiguredEquipmentValue);
};

const uniqueValues = (values: string[]): string[] =>
	values.filter((value, index) =>
		values.findIndex(candidate => candidate.toLowerCase() === value.toLowerCase()) === index
	);

const getEquippedValues = (characterEquip: CharacterEquip, key: 'itemSkill' | 'resistAtribute') => {
	const items = [
		characterEquip.weapon,
		characterEquip.armor.body,
		characterEquip.armor.helmet,
		characterEquip.armor.boots,
	];
	return items
		.map(item => key === 'itemSkill'
			? item.stats.itemSkill
			: 'resistAtribute' in item.stats ? item.stats.resistAtribute : undefined)
		.filter(isConfiguredEquipmentValue);
};

export interface CharacterStoreInterface {
	default_state: boolean;
	character_pull: CharacterStats[];
	characterStats: CharacterStats;
	characterInventory: CharacterInventoryType[];
	characterEquip: CharacterEquip;
	characterEquipUpdate: (
		updateEquipRequest: string,
		updateEquipItem: EquipItem,
		previousEquipItem?: EquipItem,
	) => void;
	characterInventoryUpdate: (item: CharacterInventoryType[]) => void;
	updateCharacterStats: <T extends UPDATE_CHARACTER_STATS>(
		updateRequest: T,
		updateValue: CharacterUpdateValues[T],
	) => void;
	setDefaultState: () => void;
	choose_character_pull: () => CharacterStats[];
}

export const useCharacterStore = create<CharacterStoreInterface>()(
	persist(
		(set, get) => ({
			default_state: true,
			character_pull: Character_Pull.map(cloneCharacterStats),
			characterStats: cloneCharacterStats(CharacterDefaultStats),
			characterInventory: [],
			characterEquip: CharacterEquipDefault,
			characterEquipUpdate: (updateEquipRequest, updateEquipItem, previousEquipItem) => {
				const state = get();
				if (typeof updateEquipItem?.id !== 'string' || !updateEquipItem.id.trim() ||
					typeof updateEquipItem.name !== 'string' || !updateEquipItem.name.trim() ||
					!updateEquipItem.stats || typeof updateEquipItem.stats !== 'object') {
					console.warn('Некорректный предмет экипировки');
					return;
				}
				const armorSlot = updateEquipRequest === INVENTORY_ITEM_ARMOR_SUBTYPE.HELMET ||
					updateEquipRequest === INVENTORY_ITEM_ARMOR_SUBTYPE.BODY ||
					updateEquipRequest === INVENTORY_ITEM_ARMOR_SUBTYPE.BOOTS
					? updateEquipRequest : undefined;
				if (updateEquipRequest !== INVENTORY_ITEM_TYPE.WEAPON && !armorSlot) {
					console.warn(`Неподдерживаемый запрос обновления: ${updateEquipRequest}`);
					return;
				}
				const equipped = armorSlot
					? state.characterEquip.armor[armorSlot]
					: state.characterEquip.weapon;
				const isEquipped = equipped.id
					? equipped.id === updateEquipItem.id
					: equipped.name !== '' && equipped.name === updateEquipItem.name;

				// Old saves contain the item's name but not its applied stats.
				const legacyItem = isEquipped ? updateEquipItem : previousEquipItem;
				if (equipped.name && !equipped.id && legacyItem?.name !== equipped.name) {
					console.warn(`Не найдены характеристики экипированного предмета: ${equipped.name}`);
					return;
				}
				const previousStats: UpdateItemStats | undefined = equipped.name
					? (equipped.id ? equipped.stats : legacyItem?.stats)
					: undefined;
				if (equipped.name && (!previousStats || typeof previousStats !== 'object')) {
					console.warn(`Не найдены характеристики экипированного предмета: ${equipped.name}`);
					return;
				}
				const nextStats = isEquipped ? undefined : updateEquipItem.stats;
				for (const key of equipmentStatKeys) {
					for (const value of [previousStats?.[key], nextStats?.[key]]) {
						if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value))) {
							console.warn(`Некорректная характеристика экипировки: ${key}`);
							return;
						}
					}
				}
				const stats = {...state.characterStats.stats};
				for (const key of equipmentStatKeys) {
					stats[key] += (nextStats?.[key] ?? 0) - (previousStats?.[key] ?? 0);
				}
				const characterEquip = armorSlot
					? {
						...state.characterEquip,
						armor: {
							...state.characterEquip.armor,
							[armorSlot]: isEquipped ? CharacterEquipDefault.armor[armorSlot] : {
								id: updateEquipItem.id,
								name: updateEquipItem.name,
								stats: {...CharacterEquipDefault.armor[armorSlot].stats, ...updateEquipItem.stats},
							},
						},
					}
					: {
						...state.characterEquip,
						weapon: isEquipped ? CharacterEquipDefault.weapon : {
							id: updateEquipItem.id,
							name: updateEquipItem.name,
							stats: {...CharacterEquipDefault.weapon.stats, ...updateEquipItem.stats},
						},
					};
				const previousEquipmentSkills = new Set(
					getEquippedValues(state.characterEquip, 'itemSkill').map(skill => skill.toLowerCase()),
				);
				const characterSkills = normalizeEquipmentValues(state.characterStats.stats.itemsSkills)
					.filter(skill => !previousEquipmentSkills.has(skill.toLowerCase()));
				stats.itemsSkills = uniqueValues([
					...characterSkills,
					...getEquippedValues(characterEquip, 'itemSkill'),
				]);
				const previousEquipmentResists = new Set(
					getEquippedValues(state.characterEquip, 'resistAtribute').map(attribute => attribute.toLowerCase()),
				);
				const characterResists = normalizeEquipmentValues(state.characterStats.stats.resistAtribute)
					.filter(attribute => !previousEquipmentResists.has(attribute.toLowerCase()));
				stats.resistAtribute = uniqueValues([
					...characterResists,
					...getEquippedValues(characterEquip, 'resistAtribute'),
				]);
				set({characterEquip, characterStats: {...state.characterStats, stats}});
			},
			characterInventoryUpdate: (items: CharacterInventoryType[]) => {
				if (!Array.isArray(items) || !items.every(isValidInventoryItem)) {
					console.warn('Некорректный список предметов инвентаря');
					return;
				}
				if (items.length === 0) return;

				set((state) => {
					const inventoryById = new Map<string, CharacterInventoryType>();
					const mergeItem = (item: CharacterInventoryType): boolean => {
						const existing = inventoryById.get(item.id);
						const count = (existing?.count ?? 0) + item.count;
						if (!Number.isSafeInteger(count)) return false;
						inventoryById.set(item.id, {...item, count});
						return true;
					};

					for (const item of state.characterInventory) {
						if (!isValidInventoryItem(item)) {
							console.warn('Пропущен некорректный предмет из сохранённого инвентаря');
							continue;
						}
						if (!mergeItem(item)) {
							console.warn(`Переполнение количества предмета: ${item.id}`);
							return state;
						}
					}

					for (const item of items) {
						if (!mergeItem(item)) {
							console.warn(`Переполнение количества предмета: ${item.id}`);
							return state;
						}
					}

					return {characterInventory: [...inventoryById.values()]};
				});
			},
			choose_character_pull: () => {
				if (count_character_in_pull > Character_Pull.length) {
					throw new Error(
						'Запрашиваемое количество элементов превышает размер исходного массива.',
					);
				}

				const arrayCopy = Character_Pull.map(cloneCharacterStats);

				// Fisher-Yates Shuffle (перемешивание за O(n))
				for (let i = arrayCopy.length - 1; i > 0; i--) {
					const j = Math.floor(Math.random() * (i + 1));
					[arrayCopy[i], arrayCopy[j]] = [arrayCopy[j], arrayCopy[i]];
				}

				return arrayCopy.slice(0, count_character_in_pull);
			},
			setDefaultState: () => {
				set({
					default_state: true,
					character_pull: Character_Pull.map(cloneCharacterStats),
					characterStats: cloneCharacterStats(CharacterDefaultStats),
					characterInventory: [],
					characterEquip: CharacterEquipDefault,
				});
			},
			updateCharacterStats: (updateRequest, updateValue) => {
				const invalidUpdate = () => {
					console.warn(`Некорректное значение характеристики: ${updateRequest}`);
				};
				if (updateRequest === UPDATE_CHARACTER_STATS.ALL) {
					if (!isCharacterStats(updateValue)) {
						invalidUpdate();
						return;
					}
					set({characterStats: cloneCharacterStats(updateValue)});
					return;
				}
				if (updateRequest === UPDATE_CHARACTER_STATS.NAME ||
					updateRequest === UPDATE_CHARACTER_STATS.ATRIBUTE ||
					updateRequest === UPDATE_CHARACTER_STATS.RESIST_ATRIBUTE ||
					updateRequest === UPDATE_CHARACTER_STATS.ITEM_SKILL) {
					if (typeof updateValue !== 'string') {
						invalidUpdate();
						return;
					}
				} else if (updateRequest === UPDATE_CHARACTER_STATS.DEATH) {
					if (typeof updateValue !== 'boolean') {
						invalidUpdate();
						return;
					}
				} else if (!isFiniteNumber(updateValue) ||
					(updateRequest === UPDATE_CHARACTER_STATS.LEVEL &&
						(!Number.isInteger(updateValue) || updateValue < 1 || updateValue > LEVELS.length)) ||
					(updateRequest === UPDATE_CHARACTER_STATS.EXPIRIENCE && updateValue < 0)) {
					invalidUpdate();
					return;
				}
				set((state) => {
					const updatedCharacter = cloneCharacterStats(state.characterStats);

					switch (updateRequest) {
						case UPDATE_CHARACTER_STATS.NAME:
							updatedCharacter.name = updateValue as string;
							break;
						case UPDATE_CHARACTER_STATS.MODEL:
							updatedCharacter.model = updateValue as number;
							break;
						case UPDATE_CHARACTER_STATS.LEVEL:
							updatedCharacter.stats.level = updateValue as number;
							break;
						case UPDATE_CHARACTER_STATS.ATTACK:
							updatedCharacter.stats.attack =
								(updatedCharacter.stats.attack || 0) + (updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.DEFENSE:
							updatedCharacter.stats.defense =
								(updatedCharacter.stats.defense || 0) + (updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.ACCURACY:
							updatedCharacter.stats.accuracy =
								(updatedCharacter.stats.accuracy || 0) + (updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.CRITICAL_RATE:
							updatedCharacter.stats.criticalRate =
								(updatedCharacter.stats.criticalRate || 0) + (updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.CRITICAL_DAMAGE:
							updatedCharacter.stats.criticalDamage =
								(updatedCharacter.stats.criticalDamage || 0) +
								(updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.EVASION:
							updatedCharacter.stats.evasion =
								(updatedCharacter.stats.evasion || 0) + (updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.REDUCE_CRITICAL_DAMAGE:
							updatedCharacter.stats.reduceCriticalDamage =
								(updatedCharacter.stats.reduceCriticalDamage || 0) +
								(updateValue as number);
							break;
						case UPDATE_CHARACTER_STATS.ITEM_SKILL:
							const element = updateValue as string;
							updatedCharacter.stats.itemsSkills =
								updatedCharacter.stats.itemsSkills.includes(element)
									? updatedCharacter.stats.itemsSkills.filter(
											(skill) => skill !== element,
									  ) // Remove item skill if already present
									: [...updatedCharacter.stats.itemsSkills, element]; // Add item skill if not present
							break;
						case UPDATE_CHARACTER_STATS.ATRIBUTE:
							updatedCharacter.stats.atribute = updateValue as string;
							break;
						case UPDATE_CHARACTER_STATS.RESIST_ATRIBUTE:
							updatedCharacter.stats.resistAtribute = normalizeEquipmentValues(updateValue);
							break;
						case UPDATE_CHARACTER_STATS.HEAL_POINTS:
							updatedCharacter.stats.healPoints =
								{
									current: Math.max(0, Math.min(
										updatedCharacter.stats.healPoints.max,
										updatedCharacter.stats.healPoints.current + (updateValue as number),
									)),
									max: updatedCharacter.stats.healPoints.max,
								};
							break;
						case UPDATE_CHARACTER_STATS.EXPIRIENCE:
							// Ensure you're adding experience properly and leveling up
							let incomeExp = updateValue as number;
							let currentLevel = updatedCharacter.stats.level;
							let currentExp = updatedCharacter.stats.expirience;

							const maxLevel = Math.max(...LEVELS.map((lvl) => lvl.level));
							while (incomeExp > 0 && currentLevel < maxLevel) {
								const foundLevel = LEVELS.find(
									(lvl) => lvl.level === currentLevel,
								);
								if (!foundLevel) break;

								const requiredExp = foundLevel.experience;

								if (currentExp + incomeExp >= requiredExp) {
									incomeExp -= requiredExp - currentExp;
									currentLevel += 1;
									currentExp = 0;
								} else {
									currentExp += incomeExp;
									incomeExp = 0;
								}
							}

							if (currentLevel === maxLevel) {
								const maxExp =
									LEVELS.find((lvl) => lvl.level === maxLevel)?.experience || 0;
								currentExp = Math.min(currentExp + incomeExp, maxExp);
							}

							updatedCharacter.stats.level = currentLevel;
							updatedCharacter.stats.expirience = currentExp;
							break;
						case UPDATE_CHARACTER_STATS.TOTAL_DAMAGE:
							updatedCharacter.stats.totalDamage = updateValue as number;
							break;
						case UPDATE_CHARACTER_STATS.DEATH:
							updatedCharacter.stats.death = updateValue as boolean;
							break;
						default:
							console.warn(`Unsupported update request: ${updateRequest}`);
					}

					if (equipmentStatKeys.some(key => !isFiniteNumber(updatedCharacter.stats[key]))) {
						invalidUpdate();
						return state;
					}
					return {characterStats: updatedCharacter};
				});
			},
		}),
		{
			name: 'character-storage',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
