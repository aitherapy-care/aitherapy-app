// https://docs.expo.dev/guides/using-eslint/
module.exports = {
  extends: ['expo', 'prettier'],
  ignorePatterns: ['/dist/*'],
  plugins: ['simple-import-sort', 'prettier'],
  rules: {
    'react-hooks/exhaustive-deps': 'warn',
    'prettier/prettier': 'error',
    'simple-import-sort/imports': [
      'error',
      {
        groups: [
          ['^react', '^@?\\\\w'],
          ['^expo', '^@?\\\\w'],
          ['^convex', '^@?\\\\w'],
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
