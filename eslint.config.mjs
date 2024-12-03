import simpleImportSort from 'eslint-plugin-simple-import-sort';
import babelParser from '@babel/eslint-parser';

export default [
  {
    languageOptions: {
      parser: babelParser,
    },
    files: ['app/**/*.{js,ts,jsx,tsx}'],
    plugins: {
      'simple-import-sort': simpleImportSort,
    },

    rules: {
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
  },
];
