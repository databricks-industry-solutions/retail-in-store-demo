import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react'
import { useGetTheme, useUpdateTheme } from './api'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ThemeColors {
	primary: string
	dark: string
	accent: string
	info: string
	background: string
}

export interface ThemeConfig {
	name: string
	logoUrl: string
	colors: ThemeColors
}

interface ChartColors {
	primary: string
	accent: string
	bg: string
}

export interface BrandConfig {
	name: string
	logoSrc: string
	logoWhiteSrc: string
	faviconSrc: string
	pageTitle: string
	storeUrl: string | null
	folderUrl: string | null
	loyaltyTierName: string
	newsletterName: string
	memberLabel: string
	chartColors: ChartColors
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

export type PresetKey = 'warm-brown' | 'forest-green'

export const PRESETS: Record<PresetKey, ThemeConfig> = {
	'warm-brown': {
		name: 'Store',
		logoUrl: '/pharmacy_logo.svg',
		colors: {
			primary: '#a36943',
			dark: '#4A3728',
			accent: '#e5bea5',
			info: '#4A6B8A',
			background: '#FAF7F2',
		},
	},
	'forest-green': {
		name: 'Pharmacy',
		logoUrl: '/pharmacy_logo_green.svg',
		colors: {
			primary: '#2D6A4F',
			dark: '#1B4332',
			accent: '#95D5B2',
			info: '#2D6A4F',
			background: '#F0F7F4',
		},
	},
}

const DEFAULT_THEME = PRESETS['warm-brown']

// ---------------------------------------------------------------------------
// Color utilities
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
	const h = hex.replace('#', '')
	return [
		parseInt(h.substring(0, 2), 16),
		parseInt(h.substring(2, 4), 16),
		parseInt(h.substring(4, 6), 16),
	]
}

function rgbToHex(r: number, g: number, b: number): string {
	return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

function blendColors(a: string, b: string, t = 0.5): string {
	const [r1, g1, b1] = hexToRgb(a)
	const [r2, g2, b2] = hexToRgb(b)
	return rgbToHex(
		r1 + (r2 - r1) * t,
		g1 + (g2 - g1) * t,
		b1 + (b2 - b1) * t,
	)
}

function lightenColor(hex: string, amount = 0.03): string {
	const [r, g, b] = hexToRgb(hex)
	return rgbToHex(
		Math.min(255, r + (255 - r) * amount),
		Math.min(255, g + (255 - g) * amount),
		Math.min(255, b + (255 - b) * amount),
	)
}

// ---------------------------------------------------------------------------
// Apply theme to DOM
// ---------------------------------------------------------------------------

function applyThemeColors(colors: ThemeColors) {
	const root = document.documentElement.style
	root.setProperty('--brand-primary', colors.primary)
	root.setProperty('--brand-dark', colors.dark)
	root.setProperty('--brand-accent', colors.accent)
	root.setProperty('--brand-info', colors.info)
	root.setProperty('--brand-surface', colors.background)
	root.setProperty('--brand-mid', blendColors(colors.primary, colors.accent))
	root.setProperty('--brand-subtle', colors.dark)
	root.setProperty('--brand-light', lightenColor(colors.background))
}

function themeToBrandConfig(theme: ThemeConfig): BrandConfig {
	return {
		name: theme.name,
		logoSrc: theme.logoUrl,
		logoWhiteSrc: theme.logoUrl,
		faviconSrc: theme.logoUrl || '/pharmacy_favicon.svg',
		pageTitle: `${theme.name} | Store Advisor`,
		storeUrl: null,
		folderUrl: null,
		loyaltyTierName: 'Premium',
		newsletterName: `${theme.name} Newsletter`,
		memberLabel: 'New Premium Members',
		chartColors: {
			primary: theme.colors.primary,
			accent: theme.colors.accent,
			bg: lightenColor(theme.colors.accent, 0.4),
		},
	}
}

// ---------------------------------------------------------------------------
// localStorage cache (prevents flash before API responds)
// ---------------------------------------------------------------------------

const CACHE_KEY = 'app-theme'

function getCachedTheme(): ThemeConfig | null {
	if (typeof window === 'undefined') return null
	try {
		const stored = localStorage.getItem(CACHE_KEY)
		if (stored) return JSON.parse(stored) as ThemeConfig
	} catch { /* ignore */ }
	return null
}

function setCachedTheme(theme: ThemeConfig) {
	localStorage.setItem(CACHE_KEY, JSON.stringify(theme))
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface BrandContextValue {
	brand: BrandConfig
	theme: ThemeConfig
	setTheme: (theme: ThemeConfig) => void
	mapLoyaltyTier: (tier: string) => string
}

const BrandContext = createContext<BrandContextValue | null>(null)

export function BrandProvider({ children }: { children: ReactNode }) {
	const initial = getCachedTheme() ?? DEFAULT_THEME
	const [theme, setThemeState] = useState<ThemeConfig>(initial)
	const saveTimer = useRef<ReturnType<typeof setTimeout>>(null)

	// Fetch server-side theme on mount
	const { data: serverTheme } = useGetTheme({
		query: { staleTime: 60_000 },
	})

	// Apply server theme when it arrives (overrides cache if different)
	useEffect(() => {
		if (!serverTheme?.data) return
		const t = serverTheme.data
		const fromServer: ThemeConfig = {
			name: t.name,
			logoUrl: t.logo_url,
			colors: {
				primary: t.color_primary,
				dark: t.color_dark,
				accent: t.color_accent,
				info: t.color_info,
				background: t.color_background,
			},
		}
		setThemeState(fromServer)
		applyThemeColors(fromServer.colors)
		setCachedTheme(fromServer)
	}, [serverTheme])

	// Apply theme colors whenever theme changes
	useEffect(() => {
		applyThemeColors(theme.colors)
		const brand = themeToBrandConfig(theme)
		document.title = brand.pageTitle
		const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
		if (favicon) favicon.href = brand.faviconSrc
	}, [theme])

	// Debounced save to server
	const updateMutation = useUpdateTheme()

	const setTheme = useCallback(
		(newTheme: ThemeConfig) => {
			setThemeState(newTheme)
			applyThemeColors(newTheme.colors)
			setCachedTheme(newTheme)

			// Debounce the API save (500ms)
			if (saveTimer.current) clearTimeout(saveTimer.current)
			saveTimer.current = setTimeout(() => {
				updateMutation.mutate({
					name: newTheme.name,
					logo_url: newTheme.logoUrl,
					color_primary: newTheme.colors.primary,
					color_dark: newTheme.colors.dark,
					color_accent: newTheme.colors.accent,
					color_info: newTheme.colors.info,
					color_background: newTheme.colors.background,
				})
			}, 500)
		},
		[updateMutation],
	)

	const brand = useMemo(() => themeToBrandConfig(theme), [theme])

	const mapLoyaltyTier = useCallback(
		(tier: string) => {
			if (tier === 'Premium') return brand.loyaltyTierName
			return tier
		},
		[brand.loyaltyTierName],
	)

	const value = useMemo<BrandContextValue>(
		() => ({ brand, theme, setTheme, mapLoyaltyTier }),
		[brand, theme, setTheme, mapLoyaltyTier],
	)

	return (
		<BrandContext.Provider value={value}>
			{children}
		</BrandContext.Provider>
	)
}

export function useBrand(): BrandContextValue {
	const ctx = useContext(BrandContext)
	if (!ctx) {
		throw new Error('useBrand must be used within a BrandProvider')
	}
	return ctx
}
