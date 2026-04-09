import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { cardTitleClass, cn } from '@/lib/utils'
import { ExternalLink } from 'lucide-react'
import { useState } from 'react'

interface HealthTheme {
	id: string
	name: string
	icon: string | null
	order_priority: number
	summary: string
	tips: string[]
	when_to_refer: string
	recommended_products: string[]
}

interface TopThemesCardProps {
	themes?: HealthTheme[]
	onThemeClick?: (themeId: string) => void
}

// Corner rounding classes for "cut rectangle" effect
// Only outer corners of the entire grid are rounded
const cornerClasses: Record<number, string> = {
	0: 'rounded-tl-lg', // Headache - top left
	1: 'rounded-tr-lg', // Fatigue - top right
	2: '',              // Muscle strain - no corners
	3: '',              // Skin rash - no corners
	4: 'rounded-bl-lg', // Poor sleep - bottom left
	5: 'rounded-br-lg', // Cramp - bottom right
}

// Column spans for 6-column grid layout
const colSpans: Record<number, string> = {
	0: 'col-span-4', // Headache - 2/3 width
	1: 'col-span-2', // Fatigue - 1/3 width
	2: 'col-span-4', // Muscle strain - 2/3 width
	3: 'col-span-2', // Skin rash - 1/3 width
	4: 'col-span-3', // Poor sleep - 1/2 width
	5: 'col-span-3', // Cramp - 1/2 width
}

export function TopThemesCard({
	themes = [],
	onThemeClick,
}: TopThemesCardProps) {
	const [selectedTheme, setSelectedTheme] = useState<HealthTheme | null>(null)

	// Sort themes by order_priority
	const sortedThemes = [...themes].sort((a, b) => a.order_priority - b.order_priority)

	const handleThemeClick = (theme: HealthTheme) => {
		setSelectedTheme(theme)
		onThemeClick?.(theme.id)
	}

	return (
		<>
			<Card className="bg-brand-primary text-brand-light h-full flex flex-col">
				<CardHeader className="pb-3 pt-5 px-5 flex-shrink-0">
					<CardTitle className={cardTitleClass}>Top Themes</CardTitle>
				</CardHeader>
				<CardContent className="p-5 pt-0 flex-1 flex flex-col min-h-0">
					<div className="grid grid-cols-6 grid-rows-3 gap-0.5 flex-1 overflow-hidden rounded-lg">
						{sortedThemes.map((theme, index) => (
							<button
								key={theme.id}
								onClick={() => handleThemeClick(theme)}
								className={cn(
									"text-center transition-all hover:brightness-90 bg-brand-accent text-brand-primary flex items-center justify-center cursor-pointer",
									colSpans[index] || 'col-span-2',
									cornerClasses[index] || ''
								)}
							>
								<span className={cn(
									"font-medium",
									index <= 3 ? "text-base" : "text-sm"
								)}>
									{theme.name}
								</span>
							</button>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Theme advice dialog */}
			<Dialog open={!!selectedTheme} onOpenChange={(open) => !open && setSelectedTheme(null)}>
				<DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
					{selectedTheme && (
						<>
							<DialogHeader>
								<DialogTitle className="flex items-center gap-2 text-xl text-brand-dark">
									<span>{selectedTheme.icon}</span>
									<span>{selectedTheme.name}</span>
								</DialogTitle>
							</DialogHeader>

							<div className="space-y-5 mt-2">
								{/* Summary */}
								<p className="text-sm text-brand-dark/80 leading-relaxed">
									{selectedTheme.summary}
								</p>

								{/* Advice tips */}
								<div>
									<h4 className="text-sm font-semibold text-brand-dark mb-2">Advice for customers</h4>
									<ul className="space-y-1.5">
										{selectedTheme.tips.map((tip) => (
											<li key={tip} className="text-sm text-brand-dark/80 flex gap-2">
												<span className="text-brand-mid mt-0.5 flex-shrink-0">•</span>
												<span>{tip}</span>
											</li>
										))}
									</ul>
								</div>

								{/* When to refer */}
								<div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
									<h4 className="text-sm font-semibold text-amber-800 mb-1">When to refer to a GP</h4>
									<p className="text-sm text-amber-700 leading-relaxed">
										{selectedTheme.when_to_refer}
									</p>
								</div>

								{/* Recommended products */}
								<div>
									<h4 className="text-sm font-semibold text-brand-dark mb-2">Recommended products</h4>
									<div className="flex flex-wrap gap-2">
										{selectedTheme.recommended_products.map((product) => (
											<span
												key={product}
												className="inline-flex items-center px-3 py-1 rounded-full bg-brand-accent/50 text-sm text-brand-primary font-medium"
											>
												{product}
											</span>
										))}
									</div>
								</div>

								{/* External link */}
								<a
									href="#"
									target="_blank"
									rel="noopener noreferrer"
									className="flex items-center gap-2 text-sm text-brand-info hover:underline mt-2"
								>
									<ExternalLink className="h-4 w-4 flex-shrink-0" />
									<span>Read more</span>
								</a>
							</div>
						</>
					)}
				</DialogContent>
			</Dialog>
		</>
	)
}

export default TopThemesCard
