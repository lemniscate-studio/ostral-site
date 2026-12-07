// FE-02 : dans les blocs, tailles de texte et espacements passent uniquement par les tokens.
const tokensOnly = ['/^var\\(--/', '0', 'auto', 'inherit'];

export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'import-notation': 'string',
    'value-keyword-case': ['lower', { ignoreProperties: ['/^--font-/'] }],
    // Blocs CUBE nommés en BEM : bloc__element--modificateur.
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Classe attendue en BEM : bloc__element--modificateur' },
    ],
    // ponytail: la cascade CUBE (couches + exceptions) ordonne déjà les règles ; cette règle ne sait pas lire les @layer.
    'no-descending-specificity': null,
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
