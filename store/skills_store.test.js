jest.mock('@react-native-async-storage/async-storage', () =>
	require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SKILL_TYPE, useSkillsStore } from './skills_store';

const initialSkills = useSkillsStore.getInitialState().skills;

describe('skills store', () => {
	beforeEach(async () => {
		await AsyncStorage.clear();
		await useSkillsStore.persist.rehydrate();
		useSkillsStore.setState({ skills: initialSkills });
		await AsyncStorage.clear();
	});

	it('provides the five localized skills and finds them by id and name', () => {
		const expectedSkills = [
			['fireball', 'Огненный шар', 'fire', SKILL_TYPE.ATTACK, [15, 20, 25, 30, 35]],
			['heal', 'Лечение', 'holy', SKILL_TYPE.HEAL, [15, 20, 25, 30, 35]],
			['strong-strike', 'Сильный удар', 'physical', SKILL_TYPE.ATTACK, [18, 24, 30, 36, 42]],
			['poison', 'Яд', 'dark', SKILL_TYPE.DEBUFF, [3, 4, 5, 6, 7]],
			['earthquake', 'Землетрясение', 'earth', SKILL_TYPE.ATTACK, [20, 26, 32, 38, 44]],
		];

		expect(useSkillsStore.getState().skills).toHaveLength(expectedSkills.length);
		for (const [id, name, atribute, type, powerByLevel] of expectedSkills) {
			const skill = useSkillsStore.getState().getSkill({ id, name, actor: 'character' });
			expect(skill).toEqual(expect.objectContaining({ id, atribute, type, powerByLevel }));
			for (const language of ['en', 'lv', 'ru']) {
				expect(skill.name[language]).toBeTruthy();
				expect(skill.description[language]).toBeTruthy();
				expect(useSkillsStore.getState().getSkill({ id, name: skill.name[language], actor: 'enemy' })).toEqual(skill);
			}
		}
	});

	it('adds the skills when an older empty list is hydrated', async () => {
		await AsyncStorage.setItem('skills-storage', JSON.stringify({ state: { skills: [] }, version: 0 }));
		await useSkillsStore.persist.rehydrate();

		expect(useSkillsStore.getState().skills).toEqual(initialSkills);
	});

	it('adds level values to saved skills and upgrades the strong strike attribute', async () => {
		const legacySkills = initialSkills.map(({ powerByLevel, ...skill }) => ({
			...skill,
			atribute: skill.id === 'strong-strike' ? 'none' : skill.atribute,
			label: skill.id === 'fireball' ? 'saved-fireball' : skill.label,
		}));
		await AsyncStorage.setItem('skills-storage', JSON.stringify({ state: { skills: legacySkills }, version: 0 }));
		await useSkillsStore.persist.rehydrate();

		expect(useSkillsStore.getState().skills).toEqual([
			{ ...initialSkills[0], label: 'saved-fireball' },
			...initialSkills.slice(1),
		]);
	});

	it('preserves saved skills and avoids duplicates on hydration', async () => {
		const savedSkill = { ...initialSkills[0], label: 'saved-fireball', atribute: 'fire' };
		const customSkill = { ...initialSkills[1], id: 'custom-heal' };
		await AsyncStorage.setItem('skills-storage', JSON.stringify({
			state: { skills: [savedSkill, customSkill] },
			version: 0,
		}));
		await useSkillsStore.persist.rehydrate();

		const skills = useSkillsStore.getState().skills;
		expect(skills).toHaveLength(6);
		expect(skills.filter(skill => skill.id === savedSkill.id)).toEqual([savedSkill]);
		expect(skills).toContainEqual(customSkill);
	});

	it('preserves old custom skills without inventing level values', async () => {
		const { powerByLevel, ...customSkill } = { ...initialSkills[0], id: 'custom-skill' };
		await AsyncStorage.setItem('skills-storage', JSON.stringify({
			state: { skills: [customSkill] },
			version: 0,
		}));
		const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});

		await useSkillsStore.persist.rehydrate();

		expect(useSkillsStore.getState().skills).toContainEqual({ ...customSkill, powerByLevel: null });
		expect(warning).toHaveBeenCalledWith('Missing level values for persisted skill: custom-skill');
		warning.mockRestore();
	});

	it('reports unsupported saved attributes without overwriting storage', async () => {
		const savedState = JSON.stringify({
			state: { skills: [{ ...initialSkills[0], atribute: 'unknown' }] },
			version: 0,
		});
		await AsyncStorage.setItem('skills-storage', savedState);
		const error = jest.spyOn(console, 'error').mockImplementation(() => {});

		await useSkillsStore.persist.rehydrate();

		expect(error).toHaveBeenCalledWith('Failed to restore skills', expect.any(Error));
		expect(await AsyncStorage.getItem('skills-storage')).toBe(savedState);
		error.mockRestore();
	});

	it('reports invalid saved level values without overwriting storage', async () => {
		const savedState = JSON.stringify({
			state: { skills: [{ ...initialSkills[0], powerByLevel: [10, 20] }] },
			version: 0,
		});
		await AsyncStorage.setItem('skills-storage', savedState);
		const error = jest.spyOn(console, 'error').mockImplementation(() => {});

		await useSkillsStore.persist.rehydrate();

		expect(error).toHaveBeenCalledWith('Failed to restore skills', expect.any(Error));
		expect(await AsyncStorage.getItem('skills-storage')).toBe(savedState);
		error.mockRestore();
	});
});
