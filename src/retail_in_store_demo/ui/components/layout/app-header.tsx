import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChatInput } from '@/components/ui/chat-input'
import { Textarea } from '@/components/ui/textarea'
import type { ChatMessage } from '@/components/genie/genie-chat-panel'
import { ApiError, type GenieQueryOut, useQueryGenie } from '@/lib/api'
import { Link } from '@tanstack/react-router'
import {
	AlertTriangle,
	Bell,
	Check,
	Info,
	Loader2,
	LogOut,
	MessageSquare,
	Settings,
	Sparkles,
	Star,
} from 'lucide-react'
import { useBrand, PRESETS, type PresetKey, type ThemeColors } from '@/lib/brand-context'
import { useGetThemePresets, useCreateThemePreset, useDeleteThemePreset, getThemePresetsKey } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'

const LazyGenieChatPanel = lazy(() =>
	import('@/components/genie/genie-chat-panel').then((m) => ({
		default: m.GenieChatPanel,
	})),
)

interface NotificationItem {
	id: string
	icon: string
	message: string
}

interface AppHeaderProps {
	employeeName?: string
	employeeAvatarUrl?: string | null
	notifications?: NotificationItem[]
}

function pickRandom<T>(items: T[], count: number): T[] {
	const shuffled = [...items].sort(() => Math.random() - 0.5)
	return shuffled.slice(0, count)
}

export function AppHeader({
	employeeName = 'Florian',
	employeeAvatarUrl,
	notifications = [],
}: AppHeaderProps) {
	const getGreeting = () => {
		const hour = new Date().getHours()
		if (hour < 12) return 'Good morning'
		if (hour < 18) return 'Good afternoon'
		return 'Good evening'
	}

	const alerts = useMemo(() => pickRandom(notifications, 2), [notifications])
	const [alertsOpen, setAlertsOpen] = useState(false)

	// Profile dropdown state
	const [feedbackOpen, setFeedbackOpen] = useState(false)
	const [feedbackText, setFeedbackText] = useState('')
	const [feedbackRating, setFeedbackRating] = useState(0)
	const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

	const [settingsOpen, setSettingsOpen] = useState(false)

	const [logoutState, setLogoutState] = useState<'idle' | 'signing-out' | 'signed-out'>('idle')

	// Genie chat state
	const [genieQuery, setGenieQuery] = useState('')
	const [geniePanelOpen, setGeniePanelOpen] = useState(false)
	const [genieMessages, setGenieMessages] = useState<ChatMessage[]>([])
	const [genieSetupMsg, setGenieSetupMsg] = useState<string | null>(null)
	const conversationIdRef = useRef<string | null>(null)

	const genieMutation = useQueryGenie({
		mutation: {
			onSuccess: (data) => {
				const out = data.data as GenieQueryOut
				if (out.conversation_id) {
					conversationIdRef.current = out.conversation_id
				}
				setGenieMessages((prev) => [
					...prev,
					{ role: 'assistant', content: out },
				])
				setGenieSetupMsg(null)
			},
			onError: (error) => {
				if (error instanceof ApiError && error.status === 424) {
					const detail =
						typeof error.body === 'object' &&
						error.body !== null &&
						'detail' in error.body
							? String((error.body as { detail: unknown }).detail)
							: "Add a Genie space as an App Resource with key 'genie-space' in the Databricks App settings."
					setGenieSetupMsg(detail)
					setGenieQuery('')
				} else {
					const errOut: GenieQueryOut = {
						status: 'ERROR',
						error: error.message || 'Failed to query Genie',
					}
					setGenieMessages((prev) => [
						...prev,
						{ role: 'assistant', content: errOut },
					])
				}
			},
		},
	})

	const sendGenieQuery = useCallback(
		(query: string) => {
			setGenieMessages((prev) => [...prev, { role: 'user', content: query }])
			setGeniePanelOpen(true)
			genieMutation.mutate({
				query,
				conversation_id: conversationIdRef.current,
			})
		},
		[genieMutation],
	)

	const handleGenieSend = useCallback(() => {
		const trimmed = genieQuery.trim()
		if (!trimmed) return
		setGenieQuery('')
		sendGenieQuery(trimmed)
	}, [genieQuery, sendGenieQuery])

	const startNewGenieConversation = useCallback(() => {
		conversationIdRef.current = null
		setGenieMessages([])
		setGenieSetupMsg(null)
	}, [])

	const handleFeedbackSubmit = useCallback(() => {
		setFeedbackSubmitted(true)
		setTimeout(() => {
			setFeedbackOpen(false)
			// Reset for next time
			setTimeout(() => {
				setFeedbackSubmitted(false)
				setFeedbackText('')
				setFeedbackRating(0)
			}, 300)
		}, 1500)
	}, [])

	const handleLogout = useCallback(() => {
		setLogoutState('signing-out')
		setTimeout(() => {
			setLogoutState('signed-out')
			setTimeout(() => {
				setLogoutState('idle')
			}, 1200)
		}, 1800)
	}, [])

	return (
		<>
		<header className="sticky top-0 z-50 bg-white border-b-4 border-brand-accent">
			<div className="h-[90px] flex items-center justify-between px-8 relative">
				{/* Logo */}
				<Link to="/" className="flex-shrink-0">
					<BrandLogo />
				</Link>

				{/* Global Chat Input - centered over Top Themes (middle column) */}
				<div className="absolute left-1/2 -translate-x-1/2 w-[28%] flex items-center gap-2">
					<div className="flex-1 relative">
						<ChatInput
							placeholder="Ask me Anything"
							className="h-9"
							value={genieQuery}
							onChange={(e) => {
								setGenieQuery(e.target.value)
								if (genieSetupMsg) setGenieSetupMsg(null)
							}}
							onSend={handleGenieSend}
							disabled={genieMutation.isPending && !geniePanelOpen}
						/>
						{genieSetupMsg && !geniePanelOpen && (
							<div className="absolute top-full left-0 right-0 mt-2 z-50">
								<div className="flex items-start gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg shadow-sm text-xs text-amber-800">
									<AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
									<span>{genieSetupMsg}</span>
								</div>
							</div>
						)}
					</div>
					{genieMessages.length > 0 && !geniePanelOpen && (
						<button
							type="button"
							onClick={() => setGeniePanelOpen(true)}
							className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-brand-accent bg-brand-surface/60 text-brand-primary hover:bg-brand-surface transition-colors cursor-pointer shrink-0"
							aria-label="Reopen Genie conversation"
						>
							<Sparkles className="h-4 w-4" />
							<span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-brand-primary rounded-full flex items-center justify-center text-[8px] font-bold text-white">
								{Math.ceil(genieMessages.length / 2)}
							</span>
						</button>
					)}
				</div>

				{/* Employee greeting */}
				<div className="flex items-center gap-5">
					<div className="relative">
						<button
							type="button"
							onClick={() => setAlertsOpen(!alertsOpen)}
							className="relative cursor-pointer hover:opacity-80 transition-opacity"
							aria-label="Toggle notifications"
						>
							<Bell className="h-5 w-5 text-brand-primary" />
							{alerts.length > 0 && (
								<span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white">
									{alerts.length}
								</span>
							)}
						</button>

						{/* Notifications dropdown */}
						{alertsOpen && (
							<>
								<div
									className="fixed inset-0 z-[59]"
									onClick={() => setAlertsOpen(false)}
								/>
								<div className="absolute right-0 top-full mt-3 z-[60] w-[360px] bg-white rounded-xl shadow-lg border border-brand-accent/50 overflow-hidden">
									<div className="px-4 py-3 border-b border-brand-accent/30 flex items-center justify-between">
										<h3 className="text-base font-semibold text-brand-dark">Notifications</h3>
										<span className="text-xs text-brand-mid/60">{alerts.length} new</span>
									</div>
									<div className="flex flex-col">
										{alerts.map((alert, i) => (
											<div
												key={i}
												className={`px-4 py-3 flex items-start gap-3 hover:bg-brand-surface/40 transition-colors ${
													i < alerts.length - 1 ? 'border-b border-brand-accent/20' : ''
												}`}
											>
												<div className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
													alert.icon === 'warning' ? 'bg-amber-50' : 'bg-brand-surface'
												}`}>
													{alert.icon === 'warning' ? (
														<AlertTriangle className="h-4 w-4 text-amber-500" />
													) : (
														<Info className="h-4 w-4 text-brand-mid" />
													)}
												</div>
												<div className="flex-1 min-w-0">
													<p className="text-sm text-brand-dark leading-snug">
														{alert.message}
													</p>
													<p className="text-xs text-brand-mid/50 mt-1">
														{alert.icon === 'warning' ? 'Action needed' : 'Info'} · Just now
													</p>
												</div>
											</div>
										))}
									</div>
								</div>
							</>
						)}
					</div>
					<span className="text-sm text-brand-dark">
						{getGreeting()}, {employeeName}
					</span>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<button className="cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-brand-accent">
								<Avatar className="h-9 w-9 border-2 border-brand-primary/20">
									<AvatarImage
										src={employeeAvatarUrl || undefined}
										alt={employeeName}
									/>
									<AvatarFallback className="bg-brand-accent text-brand-primary text-sm">
										{employeeName.charAt(0)}
									</AvatarFallback>
								</Avatar>
							</button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-56">
							<DropdownMenuLabel className="font-normal">
								<div className="flex flex-col gap-0.5">
									<p className="text-sm font-medium">{employeeName}</p>
									<p className="text-xs text-muted-foreground">Store Advisor</p>
								</div>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={() => setFeedbackOpen(true)} className="cursor-pointer">
								<MessageSquare className="mr-2 h-4 w-4" />
								Send Feedback
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setSettingsOpen(true)} className="cursor-pointer">
								<Settings className="mr-2 h-4 w-4" />
								Settings
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600">
								<LogOut className="mr-2 h-4 w-4" />
								Log Out
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</header>

		{/* Feedback Dialog */}
		<Dialog open={feedbackOpen} onOpenChange={(open) => {
			setFeedbackOpen(open)
			if (!open) {
				setTimeout(() => {
					setFeedbackSubmitted(false)
					setFeedbackText('')
					setFeedbackRating(0)
				}, 300)
			}
		}}>
			<DialogContent className="sm:max-w-md">
				{feedbackSubmitted ? (
					<div className="flex flex-col items-center justify-center py-8 gap-4">
						<div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
							<Check className="h-8 w-8 text-green-600" />
						</div>
						<div className="text-center">
							<p className="text-lg font-semibold text-brand-dark">Thank you!</p>
							<p className="text-sm text-muted-foreground mt-1">Your feedback helps us improve.</p>
						</div>
					</div>
				) : (
					<>
						<DialogHeader>
							<DialogTitle className="text-xl text-brand-dark">Send Feedback</DialogTitle>
						</DialogHeader>
						<div className="space-y-5 mt-2">
							{/* Star rating */}
							<div>
								<p className="text-sm font-medium text-brand-dark mb-2">How is your experience?</p>
								<div className="flex gap-1">
									{[1, 2, 3, 4, 5].map((star) => (
										<button
											key={star}
											type="button"
											onClick={() => setFeedbackRating(star)}
											className="cursor-pointer p-1 transition-colors hover:scale-110"
										>
											<Star
												className={`h-7 w-7 transition-colors ${
													star <= feedbackRating
														? 'text-yellow-400 fill-yellow-400'
														: 'text-gray-300'
												}`}
											/>
										</button>
									))}
								</div>
							</div>

							{/* Textarea */}
							<div>
								<p className="text-sm font-medium text-brand-dark mb-2">Tell us more (optional)</p>
								<Textarea
									value={feedbackText}
									onChange={(e) => setFeedbackText(e.target.value)}
									placeholder="What can we improve? What do you like?"
									className="resize-none h-24"
								/>
							</div>

							{/* Submit */}
							<Button
								onClick={handleFeedbackSubmit}
								disabled={feedbackRating === 0}
								className="w-full bg-brand-primary hover:bg-brand-primary/90 text-white cursor-pointer"
							>
								Submit Feedback
							</Button>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>

		{/* Settings Dialog */}
		<Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-xl text-brand-dark">Settings</DialogTitle>
				</DialogHeader>
				<div className="space-y-6 mt-2">
					<ThemeEditor />
				</div>
			</DialogContent>
		</Dialog>

		{/* Genie Chat Panel */}
		<Suspense fallback={null}>
			<LazyGenieChatPanel
				open={geniePanelOpen}
				onOpenChange={setGeniePanelOpen}
				messages={genieMessages}
				isPending={genieMutation.isPending}
				setupMessage={genieSetupMsg}
				onSend={sendGenieQuery}
				onNewChat={startNewGenieConversation}
			/>
		</Suspense>

		{/* Fake logout overlay */}
		{logoutState !== 'idle' && (
			<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
				<div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-5 shadow-2xl w-[300px]">
					{logoutState === 'signing-out' ? (
						<>
							<Loader2 className="h-12 w-12 text-brand-primary animate-spin" />
							<p className="text-base font-medium text-brand-dark">Signing out...</p>
						</>
					) : (
						<>
							<div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
								<Check className="h-8 w-8 text-green-600" />
							</div>
							<div className="text-center">
								<p className="text-lg font-semibold text-brand-dark">Signed out</p>
								<p className="text-sm text-muted-foreground mt-1">See you next time, {employeeName}!</p>
							</div>
						</>
					)}
				</div>
			</div>
		)}
		</>
	)
}

function BrandLogo() {
	const { brand } = useBrand()
	return (
		<img
			src={brand.logoSrc}
			alt={brand.name}
			className="h-11 w-auto"
		/>
	)
}

function ColorPicker({
	label,
	value,
	onChange,
}: {
	label: string
	value: string
	onChange: (hex: string) => void
}) {
	return (
		<div className="flex items-center justify-between">
			<span className="text-xs text-brand-dark">{label}</span>
			<div className="flex items-center gap-2">
				<span className="text-xs text-muted-foreground font-mono">{value}</span>
				<input
					type="color"
					value={value}
					onChange={(e) => onChange(e.target.value)}
					className="w-7 h-7 rounded border border-brand-accent cursor-pointer bg-transparent [&::-webkit-color-swatch-wrapper]:p-0.5 [&::-webkit-color-swatch]:rounded"
				/>
			</div>
		</div>
	)
}

function ThemeEditor() {
	const { theme, setTheme } = useBrand()
	const queryClient = useQueryClient()
	const { data: savedPresets } = useGetThemePresets({ query: { staleTime: 10_000 } })
	const createPreset = useCreateThemePreset({
		mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getThemePresetsKey() }) },
	})
	const deletePreset = useDeleteThemePreset({
		mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getThemePresetsKey() }) },
	})

	const update = useCallback(
		(patch: { name?: string; logoUrl?: string; colors?: Partial<ThemeColors> }) => {
			setTheme({
				name: patch.name ?? theme.name,
				logoUrl: patch.logoUrl ?? theme.logoUrl,
				colors: { ...theme.colors, ...patch.colors },
			})
		},
		[theme, setTheme],
	)

	const loadPreset = useCallback(
		(key: PresetKey) => setTheme({ ...PRESETS[key] }),
		[setTheme],
	)

	const loadSavedPreset = useCallback(
		(preset: { name: string; logo_url: string; color_primary: string; color_dark: string; color_accent: string; color_info: string; color_background: string }) => {
			setTheme({
				name: preset.name,
				logoUrl: preset.logo_url,
				colors: {
					primary: preset.color_primary,
					dark: preset.color_dark,
					accent: preset.color_accent,
					info: preset.color_info,
					background: preset.color_background,
				},
			})
		},
		[setTheme],
	)

	const handleSavePreset = useCallback(() => {
		createPreset.mutate({
			name: theme.name,
			logo_url: theme.logoUrl,
			color_primary: theme.colors.primary,
			color_dark: theme.colors.dark,
			color_accent: theme.colors.accent,
			color_info: theme.colors.info,
			color_background: theme.colors.background,
		})
	}, [theme, createPreset])

	const presets = savedPresets?.data ?? []

	return (
		<div className="space-y-4">
			<div>
				<p className="text-sm font-medium text-brand-dark">Store theme</p>
				<p className="text-xs text-muted-foreground mb-2">Customize branding for demos</p>
				<div className="flex flex-wrap gap-2">
					{(Object.keys(PRESETS) as PresetKey[]).map((key) => (
						<button
							key={key}
							type="button"
							onClick={() => loadPreset(key)}
							className="px-3 py-1 text-xs rounded-md border border-brand-accent cursor-pointer transition-colors bg-white text-brand-dark hover:bg-brand-surface"
						>
							{key === 'warm-brown' ? 'Warm Brown' : 'Forest Green'}
						</button>
					))}
					{presets.map((p) => (
						<span key={p.id} className="inline-flex items-center gap-1">
							<button
								type="button"
								onClick={() => loadSavedPreset(p)}
								className="px-3 py-1 text-xs rounded-md border border-brand-primary/40 cursor-pointer transition-colors bg-brand-primary/10 text-brand-dark hover:bg-brand-primary/20"
							>
								{p.name}
							</button>
							<button
								type="button"
								onClick={() => deletePreset.mutate({ params: { preset_id: p.id } })}
								className="text-xs text-muted-foreground hover:text-red-500 cursor-pointer px-0.5"
								title="Delete preset"
							>
								&times;
							</button>
						</span>
					))}
					<button
						type="button"
						onClick={handleSavePreset}
						disabled={createPreset.isPending}
						className="px-3 py-1 text-xs rounded-md border border-dashed border-brand-accent cursor-pointer transition-colors bg-white text-muted-foreground hover:text-brand-dark hover:bg-brand-surface"
						title="Save current theme as preset"
					>
						+ Save
					</button>
				</div>
			</div>

			<div className="space-y-2">
				<div>
					<label className="text-xs text-brand-dark">Store name</label>
					<input
						type="text"
						value={theme.name}
						onChange={(e) => update({ name: e.target.value })}
						className="w-full mt-1 px-2 py-1 text-sm border border-brand-accent rounded-md focus:outline-none focus:ring-1 focus:ring-brand-primary"
					/>
				</div>
				<div>
					<label className="text-xs text-brand-dark">Logo</label>
					<div className="flex items-center gap-2 mt-1">
						{theme.logoUrl && (
							<img
								src={theme.logoUrl}
								alt="Logo preview"
								className="h-8 w-auto max-w-[80px] object-contain rounded border border-brand-accent bg-white p-0.5"
							/>
						)}
						<label className="px-3 py-1 text-xs rounded-md border border-brand-accent cursor-pointer transition-colors bg-white text-brand-dark hover:bg-brand-surface">
							Upload
							<input
								type="file"
								accept="image/svg+xml,image/png,image/jpeg,image/webp"
								className="hidden"
								onChange={(e) => {
									const file = e.target.files?.[0]
									if (!file) return
									const reader = new FileReader()
									reader.onload = () => {
										if (typeof reader.result === 'string') {
											update({ logoUrl: reader.result })
										}
									}
									reader.readAsDataURL(file)
								}}
							/>
						</label>
					</div>
				</div>
			</div>

			<div className="space-y-2">
				<p className="text-xs font-medium text-brand-dark">Colors</p>
				<ColorPicker label="Primary" value={theme.colors.primary} onChange={(v) => update({ colors: { primary: v } })} />
				<ColorPicker label="Dark" value={theme.colors.dark} onChange={(v) => update({ colors: { dark: v } })} />
				<ColorPicker label="Accent" value={theme.colors.accent} onChange={(v) => update({ colors: { accent: v } })} />
				<ColorPicker label="Info" value={theme.colors.info} onChange={(v) => update({ colors: { info: v } })} />
				<ColorPicker label="Background" value={theme.colors.background} onChange={(v) => update({ colors: { background: v } })} />
			</div>
		</div>
	)
}

export function AppHeaderSkeleton() {
	return (
		<header className="sticky top-0 z-50 bg-white border-b-4 border-brand-accent">
			<div className="h-[90px] flex items-center justify-between px-8 relative">
				<div className="h-11 w-24 bg-brand-primary/20 rounded animate-pulse" />
				<div className="absolute left-1/2 -translate-x-1/2 w-[28%]">
					<div className="h-9 bg-brand-surface rounded-lg animate-pulse" />
				</div>
				<div className="flex items-center gap-3">
					<div className="h-9 w-9 bg-brand-primary/20 rounded-full animate-pulse" />
				</div>
			</div>
		</header>
	)
}

export default AppHeader
