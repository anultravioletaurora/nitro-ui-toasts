// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

// GitHub Pages serves the site from https://anultravioletaurora.github.io/nitro-ui-toasts/
export default defineConfig({
	site: 'https://anultravioletaurora.github.io',
	base: '/nitro-ui-toasts',
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'nitro-ui-toasts',
			description:
				'Native, themeable toasts for NitroUI apps, drawn in Swift and Kotlin.',
			logo: { src: './src/assets/mark.svg', alt: '' },
			favicon: '/favicon.svg',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/anultravioletaurora/nitro-ui-toasts' },
			],
			editLink: {
				baseUrl: 'https://github.com/anultravioletaurora/nitro-ui-toasts/edit/main/docs/',
			},
			customCss: [
				'@fontsource-variable/bricolage-grotesque/opsz.css',
				'@fontsource-variable/inter',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/theme.css',
			],
			components: {
				Banner: './src/components/Banner.astro',
				Hero: './src/components/Hero.astro',
				SiteTitle: './src/components/SiteTitle.astro',
			},
			expressiveCode: {
				themes: ['github-dark-default', 'github-light-default'],
				styleOverrides: {
					borderRadius: '1.1rem',
					codeFontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
					frames: { editorActiveTabIndicatorTopColor: 'var(--t-accent)' },
				},
			},
			sidebar: [
				{ label: 'Start here', items: [{ autogenerate: { directory: 'start-here' } }] },
				{ label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
				{ label: 'Project', items: [{ autogenerate: { directory: 'project' } }] },
			],
		}),
	],
})
