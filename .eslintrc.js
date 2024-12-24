import babelParser from '@babel/eslint-parser';

// https://docs.expo.dev/guides/using-eslint/
module.exports = {
  extends: ['expo', 'prettier'],
  files: ['**/*.ts', '**/*.tsx'],
  languageOptions: {
    parser: babelParser,
  },
  ignorePatterns: ['/dist/*'],
  plugins: ['simple-import-sort', 'prettier'],
  rules: {
    'prettier/prettier': 'error',
    'simple-import-sort/imports': [
      'error',
      {
        groups: [
          ['^react', '^@?\\\\w'],
          ['^expo', '^@?\\\\w'],
          ['^@?\\w'],
          ['^@ait-types?(/.*|$)'],
          ['^@lib?(/.*|$)'],
          ['^@providers?(/.*|$)'],
          ['^@store?(/.*|$)'],
          ['^@hooks?(/.*|$)'],
          ['^@containers?(/.*|$)'],
          ['^@components?(/.*|$)'],
          ['^@config?(/.*|$)'],
          ['^@assets?(/.*|$)'],
          ['^@public?(/.*|$)'],
          ['^./(styles?|validationSchema|config|utils)$'],
          ['^\\\\./(?=.*/)(?!/?$)', '^\\\\.(?!/?$)', '^\\\\./?$'],
          ['^.+\\\\.s?css$'],
        ],
      },
    ],

    'simple-import-sort/exports': 'error',
  },
};
