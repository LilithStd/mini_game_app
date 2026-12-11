jest.mock('@react-native-async-storage/async-storage', () =>
	require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SKILL_TYPE, useSkillsStore } from './skills_store';

const initialSkills = useSkillsStore.getInitialState().skills;

describe('skills store', () => {
	beforeEach(async () => {
		await useSkillsStore.persist.rehydrate();
		useSkillsStore.setState({ skills: initialSkills });
		await AsyncStorage.clear();
	});

	it('provides the five localized skills and finds them by id and name', () => {
		const expectedSkills = [
			['fireball', 'Огненный шар', 'fire', SKILL_TYPE.ATTACK],
			['heal', 'Лечение', 'holy', SKILL_TYPE.HEAL],
			['strong-strike', 'Сильный удар', 'none', SKILL_TYPE.ATTACK],
			['poison', 'Яд', 'dark', SKILL_TYPE.DEBUFF],
			['earthquake', 'Землетрясение', 'earth', SKILL_TYPE.ATTACK],
		];

		expect(useSkillsStore.getState().skills).toHaveLength(expectedSkills.length);
		for (const [id, name, atribute, type] of expectedSkills) {
			const skill = useSkillsStore.getState().getSkill({ id, name, actor: 'character' });
			expect(skill).toEqual(expect.objectContaining({ id, atribute, type }));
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
});
