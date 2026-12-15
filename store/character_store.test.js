jest.mock('@react-native-async-storage/async-storage', () =>
	require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('../assets/character/character_00.jpg', () => 1);
jest.mock('../assets/character/character_01.jpg', () => 2);
jest.mock('../assets/character/character_02.jpg', () => 3);
jest.mock('../assets/character/character_00_preview.jpg', () => 4);
jest.mock('../assets/character/character_01_preview.jpg', () => 5);
jest.mock('../assets/character/character_02_preview.jpg', () => 6);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { INVENTORY_ITEM_ARMOR_SUBTYPE, INVENTORY_ITEM_TYPE, UPDATE_CHARACTER_STATS, useCharacterStore } from './character_store';

describe('character equipment', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.clear();
	});

	it.each([
		[INVENTORY_ITEM_TYPE.WEAPON, 'attack'],
		[INVENTORY_ITEM_ARMOR_SUBTYPE.HELMET, 'defense'],
		[INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, 'defense'],
		[INVENTORY_ITEM_ARMOR_SUBTYPE.BOOTS, 'defense'],
	])('replaces and removes bonuses in the %s slot', (slot, stat) => {
		const previousCharacter = useCharacterStore.getState().characterStats;
		const base = previousCharacter.stats[stat];
		const first = { id: 'a', name: 'A', stats: { [stat]: 25 } };
		const second = { id: 'b', name: 'B', stats: { [stat]: 28 } };

		useCharacterStore.getState().characterEquipUpdate(slot, first);
		expect(useCharacterStore.getState().characterStats.stats[stat]).toBe(base + 25);
		useCharacterStore.getState().characterEquipUpdate(slot, second);
		expect(useCharacterStore.getState().characterStats.stats[stat]).toBe(base + 28);
		useCharacterStore.getState().characterEquipUpdate(slot, { ...second, stats: { [stat]: 99 } });
		expect(useCharacterStore.getState().characterStats.stats[stat]).toBe(base);
		expect(previousCharacter.stats[stat]).toBe(base);
	});

	it('keeps bonuses in other slots when equipment changes', () => {
		const helmet = { id: 'helmet', name: 'Helmet', stats: { defense: 5 } };
		const body = { id: 'body', name: 'Body', stats: { defense: 12 } };
		const replacement = { id: 'new-body', name: 'New body', stats: { defense: 20 } };

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.HELMET, helmet);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, body);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, replacement);

		expect(useCharacterStore.getState().characterStats.stats.defense).toBe(25);
		expect(useCharacterStore.getState().characterEquip.armor.helmet.name).toBe('Helmet');
	});

	it('replaces numeric bonuses while keeping weapon-only values on the equipment', () => {
		const first = { id: 'a', name: 'A', stats: { attack: 25, accuracy: 3, atribute: 'fire', itemSkill: 'slash' } };
		const second = { id: 'b', name: 'B', stats: { attack: 28, accuracy: 4, atribute: 'dark', itemSkill: 'strike' } };

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, first);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, second);

		expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
			attack: 38, accuracy: 4, atribute: 'none', itemsSkills: ['strike'],
		}));
		expect(useCharacterStore.getState().characterEquip.weapon.stats).toEqual(expect.objectContaining({
			atribute: 'dark', itemSkill: 'strike',
		}));
	});

	it('combines armor resistances and removes only values no longer provided by equipped armor', () => {
		const body = { id: 'body', name: 'Body', stats: { resistAtribute: 'Fire', itemSkill: 'Guard' } };
		const helmet = { id: 'helmet', name: 'Helmet', stats: { resistAtribute: 'Earth', itemSkill: 'Guard' } };
		const boots = { id: 'boots', name: 'Boots', stats: { resistAtribute: 'fire', itemSkill: 'Step' } };

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, body);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.HELMET, helmet);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BOOTS, boots);
		expect(useCharacterStore.getState().characterStats.stats.resistAtribute).toEqual(['Fire', 'Earth']);
		expect(useCharacterStore.getState().characterStats.stats.itemsSkills).toEqual(['Guard', 'Step']);

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, body);
		expect(useCharacterStore.getState().characterStats.stats.resistAtribute).toEqual(['Earth', 'fire']);
		expect(useCharacterStore.getState().characterStats.stats.itemsSkills).toEqual(['Guard', 'Step']);
	});

	it('preserves character resistances and skills when equipment is removed', () => {
		const { characterStats } = useCharacterStore.getState();
		useCharacterStore.setState({
			characterStats: {
				...characterStats,
				stats: {
					...characterStats.stats,
					resistAtribute: ['Holy'],
					itemsSkills: ['Innate Skill'],
				},
			},
		});
		const armor = { id: 'armor', name: 'Armor', stats: { resistAtribute: 'Fire', itemSkill: 'Armor Skill' } };
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, armor);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_ARMOR_SUBTYPE.BODY, armor);

		expect(useCharacterStore.getState().characterStats.stats.resistAtribute).toEqual(['Holy']);
		expect(useCharacterStore.getState().characterStats.stats.itemsSkills).toEqual(['Innate Skill']);
	});

	it('distinguishes equipped items with the same name by id', () => {
		const first = { id: 'a', name: 'Sword', stats: { attack: 25 } };
		const second = { id: 'b', name: 'Sword', stats: { attack: 28 } };

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, first);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, second);

		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(38);
		expect(useCharacterStore.getState().characterEquip.weapon.id).toBe('b');
	});

	it('restores applied bonuses from storage before replacing equipment', async () => {
		const first = { id: 'a', name: 'A', stats: { attack: 25 } };
		const second = { id: 'b', name: 'B', stats: { attack: 28 } };
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, first);
		const savedState = await AsyncStorage.getItem('character-storage');

		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.setItem('character-storage', savedState);
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, second);

		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(38);
	});

	it('uses the catalog item to replace equipment from an old save', () => {
		const first = { id: 'a', name: 'A', stats: { attack: 25 } };
		const second = { id: 'b', name: 'B', stats: { attack: 28 } };
		const { characterStats, characterEquip } = useCharacterStore.getState();
		useCharacterStore.setState({
			characterStats: { ...characterStats, stats: { ...characterStats.stats, attack: 35 } },
			characterEquip: {
				...characterEquip,
				weapon: { ...characterEquip.weapon, name: first.name },
			},
		});

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, second, first);

		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(38);
		expect(useCharacterStore.getState().characterEquip.weapon.id).toBe('b');
	});

	it('unequips a legacy item using the selected item stats', () => {
		const item = { id: 'a', name: 'A', stats: { attack: 25 } };
		const { characterStats, characterEquip } = useCharacterStore.getState();
		useCharacterStore.setState({
			characterStats: { ...characterStats, stats: { ...characterStats.stats, attack: 35 } },
			characterEquip: { ...characterEquip, weapon: { ...characterEquip.weapon, name: item.name } },
		});

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, item);

		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(10);
		expect(useCharacterStore.getState().characterEquip.weapon.name).toBe('');
	});

	it('does not replace legacy equipment when its previous stats are unavailable', () => {
		const { characterEquip } = useCharacterStore.getState();
		useCharacterStore.setState({
			characterEquip: { ...characterEquip, weapon: { ...characterEquip.weapon, name: 'Unknown' } },
		});
		const before = useCharacterStore.getState();
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, {
			id: 'b', name: 'B', stats: { attack: 28 },
		});

		expect(useCharacterStore.getState()).toBe(before);
		expect(warning).toHaveBeenCalledWith('Не найдены характеристики экипированного предмета: Unknown');
		warning.mockRestore();
	});

});

describe('character state immutability', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.clear();
	});

	it('returns independent character pull objects and nested stats', () => {
		const { character_pull, choose_character_pull } = useCharacterStore.getState();
		const baseline = character_pull.map(character => character.stats.attack);
		const chosen = choose_character_pull();
		chosen[0].stats.attack += 100;
		chosen[0].stats.healPoints.current = 0;
		chosen[0].stats.activeEffects.push({ id: 'temporary', type: 'buff', remainingTurns: 1 });

		expect(useCharacterStore.getState().character_pull.map(character => character.stats.attack)).toEqual(baseline);
		expect(useCharacterStore.getState().character_pull.find(character => character.name === chosen[0].name).stats.healPoints.current).toBeGreaterThan(0);
		expect(useCharacterStore.getState().character_pull.find(character => character.name === chosen[0].name).stats.activeEffects).toHaveLength(0);
	});

	it('copies chosen character stats before applying subsequent updates', () => {
		const chosen = useCharacterStore.getState().choose_character_pull()[0];
		const originalAttack = chosen.stats.attack;
		useCharacterStore.getState().updateCharacterStats('all', chosen);
		useCharacterStore.getState().updateCharacterStats('attack', 5);

		expect(chosen.stats.attack).toBe(originalAttack);
		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(originalAttack + 5);
	});

	it('recreates nested default stats after resetting', () => {
		const store = useCharacterStore.getState();
		store.updateCharacterStats('attack', 25);
		store.updateCharacterStats('healPoints', 20);
		store.setDefaultState();
		store.updateCharacterStats('attack', 1);
		store.setDefaultState();

		expect(useCharacterStore.getState().characterStats.stats.attack).toBe(10);
		expect(useCharacterStore.getState().characterStats.stats.healPoints).toEqual({ current: 100, max: 100 });
	});
});

describe('character inventory updates', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.clear();
	});

	it('merges by item id and preserves items with identical names', () => {
		const updateInventory = useCharacterStore.getState().characterInventoryUpdate;
		updateInventory([
			{ id: 'potion-small', name: 'Potion', count: 2 },
			{ id: 'potion-large', name: 'Potion', count: 1 },
		]);
		updateInventory([{ id: 'potion-small', name: 'Small Potion', count: 3 }]);

		expect(useCharacterStore.getState().characterInventory).toEqual([
			{ id: 'potion-small', name: 'Small Potion', count: 5 },
			{ id: 'potion-large', name: 'Potion', count: 1 },
		]);
	});

	it('rejects invalid batches atomically and does not add empty placeholders', () => {
		const updateInventory = useCharacterStore.getState().characterInventoryUpdate;
		updateInventory([{ id: 'known', name: 'Known Item', count: 2 }]);
		const before = useCharacterStore.getState().characterInventory;
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});

		updateInventory([
			{ id: 'valid', name: 'Valid Item', count: 1 },
			{ id: '', name: 'Placeholder', count: 0 },
		]);
		updateInventory([{ id: 'fractional', name: 'Fractional Item', count: 0.5 }]);

		expect(useCharacterStore.getState().characterInventory).toBe(before);
		expect(warning).toHaveBeenCalledTimes(2);
		warning.mockRestore();
	});

	it('does not mutate existing inventory item objects when quantities increase', () => {
		const updateInventory = useCharacterStore.getState().characterInventoryUpdate;
		updateInventory([{ id: 'potion', name: 'Potion', count: 2 }]);
		const previousInventory = useCharacterStore.getState().characterInventory;
		updateInventory([{ id: 'potion', name: 'Potion', count: 3 }]);

		expect(previousInventory[0].count).toBe(2);
		expect(useCharacterStore.getState().characterInventory[0].count).toBe(5);
	});
});

describe('character experience', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.clear();
	});

	it.each(Array.from({ length: 19 }, (_, index) => [index + 1]))(
		'advances from level %i only after reaching its required experience',
		(level) => {
			const { updateCharacterStats } = useCharacterStore.getState();
			updateCharacterStats(UPDATE_CHARACTER_STATS.LEVEL, level);
			updateCharacterStats(UPDATE_CHARACTER_STATS.EXPIRIENCE, level * 1000 - 1);
			expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
				level, expirience: level * 1000 - 1,
			}));

			updateCharacterStats(UPDATE_CHARACTER_STATS.EXPIRIENCE, 1);
			expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
				level: level + 1, expirience: 0,
			}));
		},
	);

	it('carries remaining experience across multiple level transitions', () => {
		useCharacterStore.getState().updateCharacterStats(UPDATE_CHARACTER_STATS.EXPIRIENCE, 6500);

		expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
			level: 4, expirience: 500,
		}));
	});

	it('caps level at 20 and experience at 20000', () => {
		const { updateCharacterStats } = useCharacterStore.getState();
		updateCharacterStats(UPDATE_CHARACTER_STATS.LEVEL, 19);
		updateCharacterStats(UPDATE_CHARACTER_STATS.EXPIRIENCE, 50000);

		expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
			level: 20, expirience: 20000,
		}));
	});
});

describe('character stat updates', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useCharacterStore.persist.rehydrate();
		useCharacterStore.getState().setDefaultState();
		await AsyncStorage.clear();
	});

	it('clamps health to zero and the maximum while keeping the death flag unchanged', () => {
		const { updateCharacterStats } = useCharacterStore.getState();
		updateCharacterStats(UPDATE_CHARACTER_STATS.HEAL_POINTS, -150);
		expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
			healPoints: { current: 0, max: 100 }, death: false,
		}));

		updateCharacterStats(UPDATE_CHARACTER_STATS.HEAL_POINTS, 40);
		expect(useCharacterStore.getState().characterStats.stats.healPoints.current).toBe(40);
		updateCharacterStats(UPDATE_CHARACTER_STATS.HEAL_POINTS, 100);
		expect(useCharacterStore.getState().characterStats.stats.healPoints).toEqual({ current: 100, max: 100 });
	});

	it('accepts valid string and boolean updates', () => {
		const { updateCharacterStats } = useCharacterStore.getState();
		updateCharacterStats(UPDATE_CHARACTER_STATS.NAME, 'Knight');
		updateCharacterStats(UPDATE_CHARACTER_STATS.DEATH, true);

		expect(useCharacterStore.getState().characterStats).toEqual(expect.objectContaining({
			name: 'Knight', stats: expect.objectContaining({ death: true }),
		}));
	});

	it('rejects numeric updates that overflow', () => {
		const { updateCharacterStats } = useCharacterStore.getState();
		updateCharacterStats(UPDATE_CHARACTER_STATS.ATTACK, Number.MAX_VALUE);
		const before = useCharacterStore.getState().characterStats;
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});

		updateCharacterStats(UPDATE_CHARACTER_STATS.ATTACK, Number.MAX_VALUE);

		expect(useCharacterStore.getState().characterStats).toBe(before);
		expect(warning).toHaveBeenCalledWith('Некорректное значение характеристики: attack');
		warning.mockRestore();
	});

	it.each([
		[UPDATE_CHARACTER_STATS.ATTACK, '5'],
		[UPDATE_CHARACTER_STATS.HEAL_POINTS, NaN],
		[UPDATE_CHARACTER_STATS.HEAL_POINTS, Infinity],
		[UPDATE_CHARACTER_STATS.NAME, 123],
		[UPDATE_CHARACTER_STATS.DEATH, 'false'],
		[UPDATE_CHARACTER_STATS.LEVEL, 21],
		[UPDATE_CHARACTER_STATS.EXPIRIENCE, -1],
		[UPDATE_CHARACTER_STATS.ALL, { name: 'Incomplete' }],
	])('rejects invalid values for %s without changing state', (request, value) => {
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
		const before = useCharacterStore.getState().characterStats;

		useCharacterStore.getState().updateCharacterStats(request, value);

		expect(useCharacterStore.getState().characterStats).toBe(before);
		expect(warning).toHaveBeenCalledWith(`Некорректное значение характеристики: ${request}`);
		warning.mockRestore();
	});
});
