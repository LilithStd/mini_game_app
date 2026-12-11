import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SkillLocalizedText = {
	en: string;
	lv: string;
	ru: string;
};

export enum SKILL_TYPE {
	ATTACK = 'attack',
	DEBUFF = 'debuff',
	HEAL = 'heal',
}

export enum SKILL_ATTRIBUTE {
	NONE = 'none',
	FIRE = 'fire',
	HOLY = 'holy',
	DARK = 'dark',
	EARTH = 'earth',
}

export enum SKILL_ACTOR {
	ENEMY = 'enemy',
	CHARACTER = 'character',
}

export type SkillType = {
	id: string;
	label: string;
	name: SkillLocalizedText;
	description: SkillLocalizedText;
	atribute: SKILL_ATTRIBUTE;
	type: SKILL_TYPE;
};

export type SkillRequest = {
	id: string;
	name: string;
	actor: SKILL_ACTOR | `${SKILL_ACTOR}`;
};

export interface SkillsStoreInterface {
	skills: SkillType[];
	getSkill: (request: SkillRequest) => SkillType | undefined;
}

const isNonEmptyString = (value: unknown): value is string =>
	typeof value === 'string' && value.trim().length > 0;

const isSkillActor = (value: unknown): value is SKILL_ACTOR =>
	value === SKILL_ACTOR.ENEMY || value === SKILL_ACTOR.CHARACTER;

const isLocalizedText = (value: unknown): value is SkillLocalizedText =>
	typeof value === 'object' && value !== null &&
	'en' in value && typeof value.en === 'string' &&
	'lv' in value && typeof value.lv === 'string' &&
	'ru' in value && typeof value.ru === 'string';

const isSkill = (value: unknown): value is SkillType =>
	typeof value === 'object' && value !== null &&
	'id' in value && typeof value.id === 'string' &&
	'label' in value && typeof value.label === 'string' &&
	'name' in value && isLocalizedText(value.name) &&
	'description' in value && isLocalizedText(value.description) &&
	'atribute' in value && Object.values(SKILL_ATTRIBUTE).some(attribute => attribute === value.atribute) &&
	'type' in value && (value.type === SKILL_TYPE.ATTACK ||
		value.type === SKILL_TYPE.DEBUFF || value.type === SKILL_TYPE.HEAL);

const initialSkills: SkillType[] = [
	{
		id: 'fireball',
		label: 'fireball',
		name: { en: 'Fireball', lv: 'Ugunsbumba', ru: 'Огненный шар' },
		description: {
			en: 'Attacks an enemy with a ball of fire.',
			lv: 'Uzbrūk ienaidniekam ar ugunsbumbu.',
			ru: 'Атакует врага огненным шаром.',
		},
		atribute: SKILL_ATTRIBUTE.FIRE,
		type: SKILL_TYPE.ATTACK,
	},
	{
		id: 'heal',
		label: 'heal',
		name: { en: 'Heal', lv: 'Dziedināšana', ru: 'Лечение' },
		description: {
			en: 'Restores health.',
			lv: 'Atjauno veselību.',
			ru: 'Восстанавливает здоровье.',
		},
		atribute: SKILL_ATTRIBUTE.HOLY,
		type: SKILL_TYPE.HEAL,
	},
	{
		id: 'strong-strike',
		label: 'strong-strike',
		name: { en: 'Strong Strike', lv: 'Spēcīgs sitiens', ru: 'Сильный удар' },
		description: {
			en: 'Strikes an enemy with a powerful attack.',
			lv: 'Spēcīgi uzbrūk ienaidniekam.',
			ru: 'Наносит врагу сильный удар.',
		},
		atribute: SKILL_ATTRIBUTE.NONE,
		type: SKILL_TYPE.ATTACK,
	},
	{
		id: 'poison',
		label: 'poison',
		name: { en: 'Poison', lv: 'Inde', ru: 'Яд' },
		description: {
			en: 'Poisons an enemy.',
			lv: 'Saindē ienaidnieku.',
			ru: 'Отравляет врага.',
		},
		atribute: SKILL_ATTRIBUTE.DARK,
		type: SKILL_TYPE.DEBUFF,
	},
	{
		id: 'earthquake',
		label: 'earthquake',
		name: { en: 'Earthquake', lv: 'Zemestrīce', ru: 'Землетрясение' },
		description: {
			en: 'Attacks with the force of an earthquake.',
			lv: 'Uzbrūk ar zemestrīces spēku.',
			ru: 'Атакует силой землетрясения.',
		},
		atribute: SKILL_ATTRIBUTE.EARTH,
		type: SKILL_TYPE.ATTACK,
	},
];

export const useSkillsStore = create<SkillsStoreInterface>()(
	persist(
		(_set, get) => ({
			skills: initialSkills,
			getSkill: (request) => {
				if (!request || typeof request !== 'object') return undefined;
				const { id, name, actor } = request;
				if (!isNonEmptyString(id) || !isNonEmptyString(name) || !isSkillActor(actor)) return undefined;

				const requestedName = name.trim().toLowerCase();
				return get().skills.find(skill =>
					skill.id === id.trim() &&
					[skill.label, skill.name.en, skill.name.lv, skill.name.ru]
						.some(value => isNonEmptyString(value) && value.trim().toLowerCase() === requestedName)
				);
			},
		}),
		{
			name: 'skills-storage',
			storage: createJSONStorage(() => AsyncStorage),
			partialize: (state) => ({ skills: state.skills }),
			onRehydrateStorage: () => (_state, error) => {
				if (error) console.error('Failed to restore skills', error);
			},
			merge: (persistedState, currentState) => {
				if (persistedState == null) return currentState;
				if (typeof persistedState !== 'object' || !('skills' in persistedState) ||
					!Array.isArray(persistedState.skills) ||
					!persistedState.skills.every(isSkill)) {
					throw new Error('Invalid persisted skills');
				}
				const savedSkills: SkillType[] = persistedState.skills;
				return {
					...currentState,
					skills: [
						...savedSkills,
						...currentState.skills.filter(skill => !savedSkills.some(saved => saved.id === skill.id)),
					],
				};
			},
		},
	),
);
