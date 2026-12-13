import { defineConfig, includeIgnoreFile } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import path from 'node:path';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

// Oxlint covers JavaScript and TypeScript. This config exists only for the
// Svelte-specific rules Oxlint does not implement (`button-has-type`,
// `no-navigation-without-resolve`, template a11y). Keeping `projectService`
// off removes type-aware parsing, which was 41s on its own.
export default defineConfig(
	includeIgnoreFile(gitignorePath),
	...svelte.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		}
	},
	{
		files: ['src/lib/components/ui/**'],
		rules: {
			// Generated shadcn-svelte components accept arbitrary href values
			// (internal routes and external URLs), so `resolve()` is not applicable.
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		// Oxlint owns plain TypeScript. ESLint only exists here for Svelte rules,
		// so editors should not try to parse .ts files with it.
		ignores: ['**/*.ts']
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser,
				extraFileExtensions: ['.svelte']
			}
		},
		rules: {
			'svelte/button-has-type': 'error'
		}
	}
);
