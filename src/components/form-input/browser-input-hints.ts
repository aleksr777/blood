// Browser-provided suggestions must not be mixed with the application's saved choices.
export const browserInputHintsOff = {
  autoComplete: 'off',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
} as const;
