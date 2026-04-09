import { ActivityTimeline } from '@/components/customer/activity-timeline'
import {
	ProductListSheet,
	type ProductListItem,
} from '@/components/customer/product-list-sheet'
import {
	ProductDetailDialog,
	ProductDetailLoading,
	useProductDetail,
} from '@/components/product-detail-dialog'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
} from '@/components/ui/card'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SearchInput } from '@/components/ui/search-input'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import { getThemeArticles } from '@/lib/api'
import type { BasketItem } from '@/lib/basket'
import { BASKET_DND_TYPE } from '@/lib/basket'
import { ChevronDown, ChevronRight, ExternalLink, ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'

interface Activity {
	id: string
	activity_type: string
	created_at: string
}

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

interface AdviceArticle {
	id: string
	theme_id: string
	title: string
	content: string
}

interface Brand {
	id: string
	name: string
	logo_url: string | null
}

interface ProductRecommendation {
	id: string
	product_id: string
	product_name: string
	product_image_url: string | null
	product_price: string
	reason: string
	priority: number
}

interface CustomerInsightsCardProps {
	activities?: Activity[]
	themes?: HealthTheme[]
	brands?: Brand[]
	recommendations?: ProductRecommendation[]
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
}

export function CustomerInsightsCard({
	activities = [],
	themes = [],
	brands = [],
	recommendations = [],
	onAddToBasket,
}: CustomerInsightsCardProps) {
	const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null)
	const [articles, setArticles] = useState<AdviceArticle[]>([])
	const [isDropdownOpen, setIsDropdownOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState('')
	const [productsSheetOpen, setProductsSheetOpen] = useState(false)
	const [brandsSheetOpen, setBrandsSheetOpen] = useState(false)
	const [adviceSheetOpen, setAdviceSheetOpen] = useState(false)
	const [selectedArticle, setSelectedArticle] = useState<AdviceArticle | null>(null)
	const detail = useProductDetail()

	const selectedTheme = themes.find((t) => t.id === selectedThemeId)

	const filteredThemes = searchQuery
		? themes.filter((theme) =>
				theme.name.toLowerCase().includes(searchQuery.toLowerCase())
		  )
		: themes

	const productsSheetItems: ProductListItem[] = recommendations.map(
		(rec, index) => ({
			id: rec.id,
			productId: rec.product_id,
			name: rec.product_name,
			imageUrl: rec.product_image_url,
			price: rec.product_price,
			subtitle: rec.reason,
			isFavorite: index === 0,
		}),
	)

	const handleThemeSelect = async (themeId: string) => {
		setSelectedThemeId(themeId)
		setIsDropdownOpen(false)
		setSearchQuery('')
		try {
			const result = await getThemeArticles({ theme_id: themeId })
			setArticles(result.data)
		} catch {
			setArticles([])
		}
	}

	return (
	<>
		<Card className="h-full flex flex-col">
			<CardContent className="p-6 flex flex-col h-full gap-5">
				{/* Activity Section */}
				<ActivityTimeline activities={activities} />

				{/* Wellbeing Advisor Options - Dropdown */}
				<div>
					<h3 className="text-lg font-semibold mb-2">Wellbeing Advisor Options</h3>
					<div className="relative">
						<div
							className="relative cursor-pointer"
							onClick={() => setIsDropdownOpen(!isDropdownOpen)}
						>
							<SearchInput
								placeholder={selectedTheme ? selectedTheme.name : 'Search health topics...'}
								value={isDropdownOpen ? searchQuery : ''}
								onChange={(e) => setSearchQuery(e.target.value)}
								readOnly={!isDropdownOpen}
								className="pr-10 cursor-pointer"
							/>
							<ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-mid transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
						</div>

						{/* Backdrop to close dropdown on outside click */}
						{isDropdownOpen && (
							<div
								className="fixed inset-0 z-[9]"
								onClick={() => setIsDropdownOpen(false)}
							/>
						)}

						{/* Dropdown */}
						{isDropdownOpen && (
							<div
								className="absolute z-10 w-full mt-1 bg-white border border-brand-accent rounded-lg shadow-lg max-h-[150px] overflow-y-auto"
								onClick={(e) => e.stopPropagation()}
							>
								{filteredThemes.map((theme) => {
									const isSelected = theme.id === selectedThemeId
									return (
										<button
											key={theme.id}
											onClick={() => handleThemeSelect(theme.id)}
											className={`
												w-full flex items-center justify-between px-3 py-2 text-sm
												hover:bg-brand-accent/30 transition-colors
												${isSelected ? 'bg-brand-primary/5' : ''}
											`}
										>
											<span className="flex items-center gap-2 text-brand-dark">
												{theme.icon && <span>{theme.icon}</span>}
												{theme.name}
											</span>
											<div
												className={`
													w-4 h-4 rounded-full border-2 flex items-center justify-center
													${isSelected ? 'border-brand-primary' : 'border-muted-foreground/30'}
												`}
											>
												{isSelected && (
													<div className="w-2 h-2 rounded-full bg-brand-primary" />
												)}
											</div>
										</button>
									)
								})}
								{filteredThemes.length === 0 && (
									<p className="text-sm text-muted-foreground text-center py-3">
										No themes found
									</p>
								)}
							</div>
						)}
					</div>
				</div>

				<div className="border-b border-brand-accent" />

				{/* Advice Section */}
				<div>
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-lg font-normal">
							Advice ({articles.length})
						</h3>
						<Button
							variant="outline"
							size="sm"
							className="text-xs h-6 rounded-full bg-brand-accent/50 text-brand-primary border-0 hover:bg-brand-accent"
							onClick={() => articles.length > 0 && setAdviceSheetOpen(true)}
							disabled={articles.length === 0}
						>
							View All
						</Button>
					</div>
					<ScrollArea className="h-[120px]">
						{articles.length === 0 ? (
							<p className="text-sm text-muted-foreground text-center py-2">
								Select a health topic to see advice
							</p>
						) : (
							articles.map((article) => (
								<button
									key={article.id}
									onClick={() => setSelectedArticle(article)}
									className="w-full text-left flex items-center gap-2 py-2 px-1 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
								>
									<ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
									<span className="text-sm">{article.title}</span>
								</button>
							))
						)}
					</ScrollArea>
				</div>

				<div className="border-b border-brand-accent" />

				{/* Brands Section */}
				<div className="flex flex-col">
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-lg font-normal">
							Brands ({brands.length})
						</h3>
						<Button
							variant="outline"
							size="sm"
							className="text-xs h-6 rounded-full bg-brand-accent/50 text-brand-primary border-0 hover:bg-brand-accent"
							onClick={() => setBrandsSheetOpen(true)}
						>
							View All
						</Button>
					</div>
					{brands.length === 0 ? (
						<p className="text-sm text-muted-foreground text-center py-2">
							No brand preferences yet
						</p>
					) : (
						<div className="grid grid-cols-3 gap-3">
							{brands.slice(0, 3).map((brand) => (
								<div
									key={brand.id}
									className="rounded-lg border border-brand-accent/50 bg-white flex items-center justify-center p-3"
									title={brand.name}
								>
									{brand.logo_url ? (
										<img
											src={brand.logo_url}
											alt={brand.name}
											className="h-10 w-auto max-w-full object-contain"
										/>
									) : (
										<span className="text-base font-bold text-muted-foreground">
											{brand.name}
										</span>
									)}
								</div>
							))}
						</div>
					)}
				</div>

				<div className="border-b border-brand-accent" />

			{/* Products Section */}
			<div className="flex flex-col">
				<div className="flex items-center justify-between mb-2">
					<h3 className="text-lg font-normal">
						Products ({recommendations.length})
					</h3>
					<Button
						variant="outline"
						size="sm"
						className="text-xs h-6 rounded-full bg-brand-accent/50 text-brand-primary border-0 hover:bg-brand-accent"
						onClick={() => setProductsSheetOpen(true)}
					>
						View All
					</Button>
				</div>
					{recommendations.length === 0 ? (
						<p className="text-sm text-muted-foreground text-center py-2">
							No product recommendations
						</p>
					) : (
						<div className="flex flex-col flex-1">
							{recommendations.slice(0, 1).map((rec, index) => (
								<div
									key={rec.id}
									className="flex-1 flex flex-col cursor-grab active:cursor-grabbing"
									draggable
									onDragStart={(e) => {
										e.dataTransfer.setData(BASKET_DND_TYPE, JSON.stringify({
											productId: rec.product_id,
											name: rec.product_name,
											imageUrl: rec.product_image_url,
											price: Number(rec.product_price),
											type: 'product' as const,
										}))
									}}
								>
									<div className="flex items-center gap-4 py-3 flex-1 rounded-lg hover:bg-muted/30 transition-colors text-left w-full">
										<button
											type="button"
											onClick={() => detail.showProduct(rec.product_id)}
											className="w-[30%] flex items-center justify-center cursor-pointer"
										>
											<div className="w-[70%] aspect-square rounded bg-muted flex items-center justify-center overflow-hidden">
												{rec.product_image_url ? (
													<img
														src={rec.product_image_url}
														alt={rec.product_name}
														className="w-full h-full object-contain"
													/>
												) : (
													<span className="text-2xl">💊</span>
												)}
											</div>
										</button>
										<button
											type="button"
											onClick={() => detail.showProduct(rec.product_id)}
											className="flex-1 min-w-0 text-left cursor-pointer"
										>
											<p className="text-base font-medium">
												{rec.product_name}
											</p>
											<p className="text-base text-brand-mid font-semibold">
												&euro;{rec.product_price}
											</p>
										</button>
										{index === 0 && (
											<Star className="h-5 w-5 text-yellow-500 fill-yellow-500 flex-shrink-0" />
										)}
										{onAddToBasket && (
											<button
												type="button"
												onClick={() => onAddToBasket({
													productId: rec.product_id,
													name: rec.product_name,
													imageUrl: rec.product_image_url,
													price: Number(rec.product_price),
													type: 'product',
												})}
												className="w-8 h-8 rounded-full bg-brand-accent/50 hover:bg-brand-accent flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
												title="Add to basket"
											>
												<ShoppingCart className="h-3.5 w-3.5 text-brand-primary" />
											</button>
										)}
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</CardContent>
		</Card>

		{/* Brands Sheet */}
		<Sheet open={brandsSheetOpen} onOpenChange={setBrandsSheetOpen}>
			<SheetContent
				side="right"
				className="w-full sm:max-w-lg p-0 flex flex-col bg-brand-surface"
			>
				<SheetHeader className="px-6 pt-6 pb-4 border-b border-brand-accent bg-white flex-shrink-0">
					<SheetTitle className="text-xl font-normal text-brand-dark">
						Preferred Brands
					</SheetTitle>
					<SheetDescription className="text-sm text-brand-mid/70">
						{brands.length} {brands.length === 1 ? 'brand' : 'brands'}
					</SheetDescription>
				</SheetHeader>

				<ScrollArea className="flex-1">
					<div className="p-6">
						{brands.length === 0 ? (
							<p className="text-sm text-muted-foreground text-center py-12">
								No brand preferences yet
							</p>
						) : (
							<div className="grid grid-cols-2 gap-4">
								{brands.map((brand) => (
									<div
										key={brand.id}
										className="bg-white rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-sm border border-brand-accent/30 min-h-[120px]"
									>
										{brand.logo_url ? (
											<img
												src={brand.logo_url}
												alt={brand.name}
												className="h-12 w-auto max-w-full object-contain mb-2"
											/>
										) : (
											<span className="text-xl font-bold text-muted-foreground mb-2">
												{brand.name}
											</span>
										)}
										<p className="text-xs text-brand-mid/70 mt-1">
											{brand.name}
										</p>
									</div>
								))}
							</div>
						)}
					</div>
				</ScrollArea>
			</SheetContent>
		</Sheet>

		<ProductListSheet
			open={productsSheetOpen}
			onOpenChange={setProductsSheetOpen}
			title="Product Recommendations"
			items={productsSheetItems}
			onItemClick={detail.showProduct}
			onAddToBasket={onAddToBasket}
		/>

		<ProductDetailLoading loading={detail.loading} />
		<ProductDetailDialog
			product={detail.product}
			open={detail.open}
			onOpenChange={detail.setOpen}
		/>

		{/* Advice View All Sheet */}
		<Sheet open={adviceSheetOpen} onOpenChange={setAdviceSheetOpen}>
			<SheetContent className="w-[400px] sm:w-[480px] flex flex-col p-0">
				<SheetHeader className="px-6 pt-6 pb-2">
					<SheetTitle className="text-xl text-brand-dark">
						{selectedTheme?.icon} {selectedTheme?.name ?? 'Advice'}
					</SheetTitle>
					<SheetDescription>
						{articles.length} article{articles.length !== 1 ? 's' : ''} available
					</SheetDescription>
				</SheetHeader>
				<ScrollArea className="flex-1 px-6 pb-6">
					<div className="space-y-2">
						{articles.map((article) => (
							<button
								key={article.id}
								onClick={() => {
									setAdviceSheetOpen(false)
									setSelectedArticle(article)
								}}
								className="w-full text-left rounded-xl border border-brand-accent/60 bg-white hover:bg-brand-accent/20 p-4 transition-colors cursor-pointer"
							>
								<div className="flex items-start gap-3">
									<ChevronRight className="h-5 w-5 text-brand-mid flex-shrink-0 mt-0.5" />
									<div className="flex-1 min-w-0 space-y-1">
										<p className="font-medium text-sm text-brand-dark">
											{article.title}
										</p>
										<p className="text-xs text-brand-dark/60 line-clamp-2">
											{article.content}
										</p>
										{selectedTheme && (
											<div className="flex flex-wrap gap-1 mt-1.5">
												{selectedTheme.recommended_products.slice(0, 2).map((p) => (
													<span
														key={p}
														className="inline-flex items-center px-2 py-0.5 rounded-full bg-brand-accent/40 text-[10px] text-brand-primary"
													>
														{p}
													</span>
												))}
											</div>
										)}
									</div>
								</div>
							</button>
						))}
					</div>
					{articles.length > 0 && (
						<a
							href="#"
							target="_blank"
							rel="noopener noreferrer"
							className="flex items-center gap-2 text-sm text-brand-info hover:underline mt-4"
						>
							<ExternalLink className="h-4 w-4 flex-shrink-0" />
							<span>Browse more</span>
						</a>
					)}
				</ScrollArea>
			</SheetContent>
		</Sheet>

		{/* Advice article detail dialog */}
		<Dialog open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
			<DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
				{selectedArticle && (
					<>
						<DialogHeader>
							<DialogTitle className="text-xl text-brand-dark">
								{selectedArticle.title}
							</DialogTitle>
							{selectedTheme && (
								<p className="text-sm text-brand-mid/70">
									{selectedTheme.icon} {selectedTheme.name}
								</p>
							)}
						</DialogHeader>

						<div className="space-y-5 mt-2">
							{/* Article content */}
							<p className="text-sm text-brand-dark/80 leading-relaxed">
								{selectedArticle.content}
							</p>

							{selectedTheme && (
								<>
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
								</>
							)}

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

export default CustomerInsightsCard
