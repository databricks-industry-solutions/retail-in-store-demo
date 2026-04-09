import { ProductDetailDialog } from '@/components/product-detail-dialog'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cardTitleClass } from '@/lib/utils'
import { Camera, X } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * Magnifying glass icon with filled lens (cream background inside).
 */
function FilledSearchIcon({ className = '' }: { className?: string }) {
	return (
		<svg
			className={className}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			{/* Filled circle (lens) with cream color */}
			<circle cx="10" cy="10" r="6" className="fill-brand-surface" />
			{/* Outer ring of magnifying glass */}
			<circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
			{/* Handle - shorter */}
			<line x1="14.5" y1="14.5" x2="18" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		</svg>
	)
}

interface Product {
	id: string
	name: string
	price: number
	image_url: string | null
	category: string
	brand_name: string | null
	description: string | null
}

interface ProductLookupCardProps {
	recentProducts?: Product[]
	searchResults?: Product[]
	onSearch?: (query: string) => void
	isLoading?: boolean
}

export function ProductLookupCard({
	recentProducts = [],
	searchResults = [],
	onSearch,
	isLoading = false,
}: ProductLookupCardProps) {
	const [query, setQuery] = useState('')
	const [isDropdownOpen, setIsDropdownOpen] = useState(false)
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
	const [isTyping, setIsTyping] = useState(false)
	const [dialogProduct, setDialogProduct] = useState<Product | null>(null)
	const [dialogOpen, setDialogOpen] = useState(false)

	const handleProductClick = (product: Product) => {
		setDialogProduct(product)
		setDialogOpen(true)
	}

	// Trigger search when query changes while typing
	useEffect(() => {
		if (!isDropdownOpen || !isTyping) return
		const timer = setTimeout(() => {
			onSearch?.(query)
		}, 300)
		return () => clearTimeout(timer)
	}, [query, onSearch, isDropdownOpen, isTyping])

	const handleFocus = () => {
		setIsDropdownOpen(true)
		setIsTyping(false)
		// Always show all products when opening dropdown (empty query = all products)
		onSearch?.('')
	}

	const handleBlur = (e: React.FocusEvent) => {
		const relatedTarget = e.relatedTarget as HTMLElement
		if (!relatedTarget?.closest('.product-search-container')) {
			setIsDropdownOpen(false)
		}
	}

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Escape') {
			setIsDropdownOpen(false)
		}
	}

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = e.target.value
		setQuery(newValue)
		setIsTyping(true)
		// Clear selected product when user types something different
		if (selectedProduct && newValue !== selectedProduct.name) {
			setSelectedProduct(null)
		}
		// Trigger search immediately when typing
		onSearch?.(newValue)
	}

	const handleProductSelect = (product: Product) => {
		setQuery(product.name)
		setSelectedProduct(product)
		setIsDropdownOpen(false)
	}

	const handleClear = () => {
		setQuery('')
		setSelectedProduct(null)
		setIsDropdownOpen(false)
	}

	// Show max 2 products in Recent section
	const productsToShow = recentProducts.slice(0, 2)

	return (
		<Card className="h-full bg-white flex flex-col">
			<CardHeader className="pb-3 pt-5 px-5 flex-shrink-0">
				<CardTitle className={cardTitleClass}>Product Look Up</CardTitle>
			</CardHeader>
			<CardContent className="px-5 pb-5 pt-0 flex-1 flex flex-col min-h-0 product-search-container">
				<div className="relative flex-shrink-0 z-10">
					<div className="flex gap-2">
						<div className="relative flex-1 flex items-center">
							{/* Filled magnifying glass icon on left */}
							<FilledSearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 text-brand-accent" />
							<Input
								type="text"
								placeholder="Search by name..."
								value={query}
								onChange={handleInputChange}
								onFocus={handleFocus}
								onBlur={handleBlur}
								onKeyDown={handleKeyDown}
								className="pl-12 pr-10 border-brand-accent text-brand-dark placeholder:text-brand-mid/60 rounded-lg"
							/>
							{query && (
								<button
									onClick={handleClear}
									className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-brand-mid hover:text-brand-primary transition-colors"
								>
									<X className="h-5 w-5" />
								</button>
							)}
						</div>
						<button
							className="p-2.5 rounded-lg bg-brand-accent hover:bg-brand-mid/30 transition-colors"
							disabled
							title="Barcode scanner (coming soon)"
						>
							<Camera className="h-5 w-5 text-brand-primary" />
						</button>
					</div>

					{/* Search Dropdown - absolutely positioned to overlay content */}
					{isDropdownOpen ? (
						<div className="absolute left-0 right-12 mt-2 bg-white border border-brand-accent rounded-lg shadow-lg overflow-hidden min-h-[40px]">
							<ScrollArea className="h-[120px]">
								{searchResults.length > 0 ? (
									searchResults.map((product) => (
										<button
											key={product.id}
											onClick={() => handleProductSelect(product)}
											className="w-full text-left px-3 py-2 text-sm text-brand-dark hover:bg-brand-accent/30 transition-colors truncate"
										>
											{product.name}
										</button>
									))
								) : isLoading ? (
									<div className="text-sm text-muted-foreground text-center py-2">
										Loading...
									</div>
								) : (
									<div className="text-sm text-muted-foreground text-center py-2">
										No products found
									</div>
								)}
							</ScrollArea>
						</div>
					) : null}
				</div>

			{/* Selected Product - shown when a product is selected (stays visible during dropdown) */}
			{selectedProduct ? (
				<div className="flex-1 flex flex-col mt-3 min-h-0">
					<button
						type="button"
						onClick={() => handleProductClick(selectedProduct)}
						className="flex-1 flex items-center gap-5 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer text-left"
					>
						<div className="w-[38%] flex items-center justify-center flex-shrink-0">
							<div className="w-[60%] aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
								{selectedProduct.image_url ? (
									<img
										src={selectedProduct.image_url}
										alt={selectedProduct.name}
										className="w-full h-full object-cover"
									/>
								) : (
									<span className="text-3xl">💊</span>
								)}
							</div>
						</div>
						<div className="flex-1 min-w-0 flex flex-col justify-center">
							<p className="text-lg font-medium text-brand-dark leading-snug">
								{selectedProduct.name}
							</p>
							{selectedProduct.brand_name && (
								<p className="text-sm text-muted-foreground mt-1">
									{selectedProduct.brand_name}
								</p>
							)}
							<p className="text-xl text-brand-mid font-semibold mt-3">
								€{selectedProduct.price.toFixed(2)}
							</p>
						</div>
					</button>
				</div>
			) : null}

				{/* Recent Products - shown when no product is selected (stays visible during dropdown) */}
				{!selectedProduct && productsToShow.length > 0 ? (
					<div className="flex-1 flex flex-col mt-3 min-h-0">
						<p className="text-sm text-muted-foreground mb-2 flex-shrink-0">Recent</p>
						<div className="flex-1 flex flex-col">
							{productsToShow.map((product, index) => (
							<div key={product.id} className="flex-1 flex flex-col justify-center">
								<button
									type="button"
									onClick={() => handleProductClick(product)}
									className="flex items-center gap-5 hover:bg-muted/30 transition-colors cursor-pointer rounded-lg py-2 w-full text-left"
								>
									<div className="w-[30%] flex items-center justify-center flex-shrink-0">
										<div className="w-[70%] aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
											{product.image_url ? (
												<img
													src={product.image_url}
													alt={product.name}
													className="w-full h-full object-cover"
												/>
											) : (
												<span className="text-2xl">💊</span>
											)}
										</div>
									</div>
									<div className="flex-1 min-w-0 flex flex-col justify-center">
										<p className="text-base font-medium text-brand-dark leading-snug">
											{product.name}
										</p>
										<p className="text-lg text-brand-mid font-semibold mt-2">
											€{product.price.toFixed(2)}
										</p>
									</div>
								</button>
									{index < productsToShow.length - 1 && (
										<div className="border-b border-brand-accent/50 my-1" />
									)}
								</div>
							))}
						</div>
					</div>
				) : null}
			</CardContent>

			<ProductDetailDialog
				product={dialogProduct}
				open={dialogOpen}
				onOpenChange={setDialogOpen}
			/>
		</Card>
	)
}

export default ProductLookupCard
