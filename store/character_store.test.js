jest.mock('@react-native-async-storage/async-storage', () =>
	require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { INVENTORY_ITEM_ARMOR_SUBTYPE, INVENTORY_ITEM_TYPE, useCharacterStore } from './character_store';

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

	it('replaces all numeric bonuses without corrupting non-numeric stats', () => {
		const first = { id: 'a', name: 'A', stats: { attack: 25, accuracy: 3, atribute: 'fire', itemSkill: 'slash' } };
		const second = { id: 'b', name: 'B', stats: { attack: 28, accuracy: 4, atribute: 'dark', itemSkill: 'strike' } };

		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, first);
		useCharacterStore.getState().characterEquipUpdate(INVENTORY_ITEM_TYPE.WEAPON, second);

		expect(useCharacterStore.getState().characterStats.stats).toEqual(expect.objectContaining({
			attack: 38, accuracy: 4, atribute: 'none', itemsSkills: [],
		}));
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
