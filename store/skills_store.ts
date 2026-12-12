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
	PHYSICAL = 'physical',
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
	// HEAL restores health; DEBUFF deals damage per tick; ATTACK deals damage. Null means unconfigured.
	powerByLevel: [number, number, number, number, number] | null;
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

const isSkillMetadata = (value: unknown): value is Omit<SkillType, 'powerByLevel'> =>
	typeof value === 'object' && value !== null &&
	'id' in value && typeof value.id === 'string' &&
	'label' in value && typeof value.label === 'string' &&
	'name' in value && isLocalizedText(value.name) &&
	'description' in value && isLocalizedText(value.description) &&
	'atribute' in value && Object.values(SKILL_ATTRIBUTE).some(attribute => attribute === value.atribute) &&
	'type' in value && (value.type === SKILL_TYPE.ATTACK ||
		value.type === SKILL_TYPE.DEBUFF || value.type === SKILL_TYPE.HEAL);

const isSkill = (value: unknown): value is SkillType =>
	isSkillMetadata(value) && 'powerByLevel' in value &&
	(value.powerByLevel === null ||
		(Array.isArray(value.powerByLevel) && value.powerByLevel.length === 5 &&
			value.powerByLevel.every(power => typeof power === 'number' && Number.isFinite(power) && power >= 0)));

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
		powerByLevel: [15, 20, 25, 30, 35],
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
		powerByLevel: [15, 20, 25, 30, 35],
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
		atribute: SKILL_ATTRIBUTE.PHYSICAL,
		type: SKILL_TYPE.ATTACK,
		powerByLevel: [18, 24, 30, 36, 42],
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
		powerByLevel: [3, 4, 5, 6, 7],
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
		powerByLevel: [20, 26, 32, 38, 44],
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
					!Array.isArray(persistedState.skills)) {
					throw new Error('Invalid persisted skills');
				}
				const savedSkills: SkillType[] = persistedState.skills.map((skill: unknown) => {
					if (!isSkillMetadata(skill)) throw new Error('Invalid persisted skill');
					const initialSkill = initialSkills.find(initial => initial.id === skill.id);
					if (!('powerByLevel' in skill)) {
						if (!initialSkill) console.warn(`Missing level values for persisted skill: ${skill.id}`);
						return {
							...skill,
							atribute: skill.id === 'strong-strike' && skill.atribute === SKILL_ATTRIBUTE.NONE
								? SKILL_ATTRIBUTE.PHYSICAL : skill.atribute,
							powerByLevel: initialSkill ? initialSkill.powerByLevel : null,
						};
					}
					if (!isSkill(skill)) throw new Error(`Invalid level values for persisted skill: ${skill.id}`);
					return skill;
				});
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
