import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    // The data layer and its plain-language wording must stay usable without React.
    files: ['src/data/**/*.ts', 'src/config/**/*.ts', 'src/narrative/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['react*', 'zustand*', 'echarts*', '**/features/**', '**/app/**'] }],
    },
  },
)
