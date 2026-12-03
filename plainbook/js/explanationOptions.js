// Choices for AI code explanations, used by Settings and the explanation panel.
// Audience values mirror EXPLANATION_AUDIENCES in ai_common.py.

export const EXPLANATION_AUDIENCES = [
    { value: 'everyone', label: 'Everyone',
      hint: 'Plain language, with no code or jargon. For readers who do not program.' },
    { value: 'domain', label: 'Subject experts',
      hint: 'For readers who know the field, such as data science, but not Python.' },
    { value: 'programmer', label: 'Programmers',
      hint: 'Names the functions and variables used, and points out edge cases.' },
];

export const EXPLANATION_LEVELS = [
    { value: 1, label: 'Brief' },
    { value: 2, label: 'Normal' },
    { value: 3, label: 'Detailed' },
    { value: 4, label: 'Step by step' },
];

export const DEFAULT_EXPLANATION_AUDIENCE = 'everyone';
export const DEFAULT_EXPLANATION_LEVEL = 1;

export const audienceLabel = (value) =>
    (EXPLANATION_AUDIENCES.find(a => a.value === value) || {}).label || null;

export const levelLabel = (value) =>
    (EXPLANATION_LEVELS.find(l => l.value === Number(value)) || {}).label || null;
