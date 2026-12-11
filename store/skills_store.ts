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
	atribute: string;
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

export const useSkillsStore = create<SkillsStoreInterface>()(
	persist(
		(_set, get) => ({
			skills: [],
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
		},
	),
);
