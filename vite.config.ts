/// <reference types="vite-plus/test" />

import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig, lazyPlugins } from 'vite-plus';

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'));

// Extract dependencies for externalization
const peerDeps = Object.keys(packageJson.peerDependencies || {});
const deps = Object.keys(packageJson.dependencies || {});

// https://vitejs.dev/config/
export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    'plugins': ['oxc', 'typescript', 'unicorn', 'import'],
    'categories': {
      'correctness': 'warn',
    },
    'options': {
      'reportUnusedDisableDirectives': 'warn',
      'typeAware': true,
      'typeCheck': true,
    },
    'env': {
      'builtin': true,
    },
    'ignorePatterns': ['dist', '.git', '.yarn', '.yarnrc', '.npmrc', 'coverage', 'storybook-static', '.storybook'],
    'overrides': [
      {
        'files': ['**/*.{ts,tsx}', '**/*.{js,jsx}'],
        'rules': {
          'constructor-super': 'error',
          'for-direction': 'error',
          'getter-return': 'error',
          'no-async-promise-executor': 'error',
          'no-case-declarations': 'error',
          'no-class-assign': 'error',
          'no-compare-neg-zero': 'error',
          'no-cond-assign': 'error',
          'no-const-assign': 'error',
          'no-constant-binary-expression': 'error',
          'no-constant-condition': 'error',
          'no-control-regex': 'error',
          'no-debugger': 'warn',
          'no-delete-var': 'error',
          'no-dupe-class-members': 'error',
          'no-dupe-else-if': 'error',
          'no-dupe-keys': 'error',
          'no-duplicate-case': 'error',
          'no-empty': 'error',
          'no-empty-character-class': 'error',
          'no-empty-pattern': 'error',
          'no-empty-static-block': 'error',
          'no-ex-assign': 'error',
          'no-extra-boolean-cast': 'error',
          'no-fallthrough': 'error',
          'no-func-assign': 'error',
          'no-global-assign': 'error',
          'no-import-assign': 'error',
          'no-invalid-regexp': 'error',
          'no-irregular-whitespace': 'error',
          'no-loss-of-precision': 'error',
          'no-misleading-character-class': 'error',
          'no-new-native-nonconstructor': 'error',
          'no-nonoctal-decimal-escape': 'error',
          'no-obj-calls': 'error',
          'no-prototype-builtins': 'error',
          'no-redeclare': 'error',
          'no-regex-spaces': 'error',
          'no-self-assign': 'error',
          'no-setter-return': 'error',
          'no-shadow-restricted-names': 'error',
          'no-sparse-arrays': 'error',
          'no-this-before-super': 'error',
          'no-undef': 'error',
          'no-unexpected-multiline': 'off',
          'no-unreachable': 'error',
          'no-unsafe-finally': 'error',
          'no-unsafe-negation': 'error',
          'no-unsafe-optional-chaining': 'error',
          'no-unused-labels': 'error',
          'no-unused-private-class-members': 'error',
          'no-unused-vars': [
            'warn',
            {
              'argsIgnorePattern': '^_',
              'varsIgnorePattern': '^_',
              'caughtErrorsIgnorePattern': '^_',
            },
          ],
          'no-useless-backreference': 'error',
          'no-useless-catch': 'error',
          'no-useless-escape': 'error',
          'no-with': 'error',
          'require-yield': 'error',
          'use-isnan': 'error',
          'valid-typeof': 'error',
          'no-array-constructor': 'error',
          'no-unused-expressions': [
            'error',
            {
              'allowTaggedTemplates': true,
            },
          ],
          'typescript/ban-ts-comment': 'error',
          'typescript/no-duplicate-enum-values': 'error',
          'typescript/no-empty-object-type': 'error',
          'typescript/no-explicit-any': 'error',
          'typescript/no-extra-non-null-assertion': 'error',
          'typescript/no-misused-new': 'error',
          'typescript/no-namespace': 'error',
          'typescript/no-non-null-asserted-optional-chain': 'error',
          'typescript/no-require-imports': 'error',
          'typescript/no-this-alias': 'error',
          'typescript/no-unnecessary-type-constraint': 'error',
          'typescript/no-unsafe-declaration-merging': 'error',
          'typescript/no-unsafe-function-type': 'error',
          'typescript/no-wrapper-object-types': 'error',
          'typescript/prefer-as-const': 'error',
          'typescript/prefer-namespace-keyword': 'error',
          'typescript/triple-slash-reference': 'error',
          'react/only-export-components': [
            'error',
            {
              'allowConstantExport': true,
              'allowCompoundComponents': true,
            },
          ],
          'curly': ['error', 'all'],
          'unicorn/empty-brace-spaces': 'off',
          'unicorn/no-nested-ternary': 'off',
          'unicorn/number-literal-case': 'off',
          'project/newline-before-return': 'warn',
          'project/no-restricted-syntax': [
            'error',
            {
              selector: 'MemberExpression[object.name="React"][property.name!=/^[a-z]/]',
              message: 'Import components directly from react.',
            },
            {
              selector: 'TSQualifiedName[left.name="React"]',
              message: 'Import types directly from react.',
            },
          ],
          'sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
          'no-console': [
            'warn',
            {
              'allow': [
                'info',
                'warn',
                'dir',
                'timeLog',
                'assert',
                'clear',
                'count',
                'countReset',
                'group',
                'groupEnd',
                'table',
                'dirxml',
                'error',
                'groupCollapsed',
                'Console',
                'profile',
                'profileEnd',
                'timeStamp',
                'context',
              ],
            },
          ],
          'no-warning-comments': 'warn',
          'object-shorthand': 'error',
          'no-param-reassign': 'off',
          'react/display-name': 'off',
          'react/self-closing-comp': [
            'error',
            {
              'component': true,
              'html': true,
            },
          ],
          'react/jsx-props-no-spreading': 'off',
          'react/jsx-curly-brace-presence': [
            'error',
            {
              'props': 'never',
              'children': 'never',
            },
          ],
          'jsx-a11y/click-events-have-key-events': 'off',
          'jsx-a11y/no-noninteractive-element-to-interactive-role': 'off',
          'jsx-a11y/anchor-is-valid': [
            'error',
            {
              'components': ['Link', 'RouterLink'],
              'aspects': ['invalidHref'],
            },
          ],
          'import/no-duplicates': 'error',
          'import/no-self-import': 'error',
          'import/no-cycle': [
            'error',
            {
              'ignoreExternal': true,
            },
          ],
          'no-use-before-define': [
            'error',
            {
              'functions': false,
            },
          ],
          'react/rules-of-hooks': 'error',
          'react/exhaustive-deps': 'warn',
          'react/static-components': 'error',
          'react/use-memo': 'error',
          'react/preserve-manual-memoization': 'error',
          'react/incompatible-library': 'warn',
          'react/immutability': 'error',
          'react/globals': 'error',
          'react/refs': 'error',
          'react/set-state-in-effect': 'error',
          'react/error-boundaries': 'error',
          'react/purity': 'error',
          'react/set-state-in-render': 'error',
          'react/unsupported-syntax': 'warn',
          'typescript/no-deprecated': 'warn',
          'typescript/no-misused-promises': 'off',
          'typescript/unbound-method': 'off',
          'typescript/no-unsafe-return': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'typescript/no-floating-promises': [
            'error',
            {
              'ignoreVoid': true,
            },
          ],
        },
        'plugins': ['react', 'jsx-a11y', 'import'],
        'env': {
          'es2026': true,
          'browser': true,
        },
      },
      {
        'files': ['**/*.stories.{ts,tsx,js,jsx,mjs,cjs}'],
        'rules': {
          'storybook/await-interactions': 'error',
          'storybook/context-in-play-function': 'error',
          'storybook/default-exports': 'off',
          'storybook/hierarchy-separator': 'error',
          'storybook/no-redundant-story-name': 'warn',
          'storybook/no-renderer-packages': 'error',
          'storybook/prefer-pascal-case': 'warn',
          'storybook/story-exports': 'error',
          'storybook/use-storybook-expect': 'error',
          'storybook/use-storybook-testing-library': 'error',
          'import/no-anonymous-default-export': 'off',
          'react/rules-of-hooks': 'off',
        },
        'plugins': ['react', 'import'],
        'jsPlugins': ['eslint-plugin-storybook'],
      },
    ],
    'jsPlugins': [
      './oxlint-plugin.mjs',
      {
        'name': 'vite-plus',
        'specifier': 'vite-plus/oxlint-plugin',
      },
    ],
    'rules': {
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
  },
  fmt: {
    singleQuote: true,
    bracketSpacing: true,
    arrowParens: 'always',
    printWidth: 140,
    quoteProps: 'preserve',
    trailingComma: 'all',
    sortPackageJson: false,
    sortImports: {
      customGroups: [{ groupName: 'react', elementNamePattern: ['react'] }],
      groups: ['react', ['builtin', 'external'], 'internal', ['parent', 'sibling', 'index'], 'unknown'],
      internalPattern: ['@/'],
      newlinesBetween: true,
      order: 'asc',
      ignoreCase: true,
    },
    overrides: [
      {
        files: ['*.jsx'],
        options: {
          printWidth: 120,
        },
      },
      {
        files: ['*.tsx'],
        options: {
          printWidth: 120,
        },
      },
    ],
    ignorePatterns: [],
  },
  plugins: lazyPlugins(() => [react(), babel({ presets: [reactCompilerPreset()] })]),

  pack: {
    entry: ['src/index.ts'],
    outDir: 'dist/src',
    fixedExtension: false,
    dts: { dtsOnly: true },
  },

  resolve: {
    alias: {
      src: resolve(import.meta.dirname, 'src'),
    },
  },

  build: {
    outDir: 'dist',
    target: 'es2023',
    cssMinify: true,
    sourcemap: false,
    cssCodeSplit: false,
    reportCompressedSize: false,

    lib: {
      entry: {
        main: resolve(import.meta.dirname, 'src/index.ts'),
      },
      name: 'kai-ui',
      formats: ['es'],
      fileName: () => 'index.js',
    },

    rolldownOptions: {
      external: [...peerDeps, ...deps, 'react/jsx-runtime', 'react/compiler-runtime'],

      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
        preserveModules: false,
        exports: 'named',

        comments: false,
        minify: {
          compress: {
            dropConsole: true,
            dropDebugger: true,
          },
          mangle: true,
          codegen: true,
        },
      },
    },
  },
});
