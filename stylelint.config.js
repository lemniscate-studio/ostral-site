// FE-02 : dans les blocs, tailles de texte et espacements passent uniquement par les tokens.
const tokensOnly = ['/^var\\(--/', '0', 'auto', 'inherit'];

export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'import-notation': 'string',
    'value-keyword-case': ['lower', { ignoreProperties: ['/^--font-/'] }],
  },
  overrides: [
    {
      files: ['src/styles/blocks/**/*.css'],
      rules: {
        'declaration-property-value-allowed-list': {
          'font-size': tokensOnly,
          '/^(gap|row-gap|column-gap)$/': tokensOnly,
          '/^padding/': tokensOnly,
          '/^margin/': tokensOnly,
          '/^(color|background-color|border-color)$/': [
            '/^var\\(--color-/',
            'transparent',
            'currentColor',
            'inherit',
          ],
        },
      },
    },
  ],
};
