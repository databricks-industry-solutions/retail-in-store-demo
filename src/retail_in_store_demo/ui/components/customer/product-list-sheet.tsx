import { ScrollArea } from '@/components/ui/scroll-area'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import type { BasketItem } from '@/lib/basket'
import { BASKET_DND_TYPE } from '@/lib/basket'
import { ShoppingCart, Star } from 'lucide-react'

export interface ProductListItem {
	id: string
	productId?: string
	name: string
	imageUrl: string | null
	price: string
	subtitle?: string
	isFavorite?: boolean
}

interface ProductListSheetProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	title: string
	items: ProductListItem[]
	onItemClick?: (productId: string) => void
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
}

export function ProductListSheet({
	open,
	onOpenChange,
	title,
	items,
	onItemClick,
	onAddToBasket,
}: ProductListSheetProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				side="right"
				className="w-full sm:max-w-lg p-0 flex flex-col bg-brand-surface"
			>
				<SheetHeader className="px-6 pt-6 pb-4 border-b border-brand-accent bg-white flex-shrink-0">
					<SheetTitle className="text-xl font-normal text-brand-dark">
						{title}
					</SheetTitle>
					<SheetDescription className="text-sm text-brand-mid/70">
						{items.length} {items.length === 1 ? 'item' : 'items'}
					</SheetDescription>
				</SheetHeader>

				<ScrollArea className="flex-1">
					<div className="p-6">
						{items.length === 0 ? (
							<p className="text-sm text-muted-foreground text-center py-12">
								No items to display
							</p>
						) : (
							<div className="grid grid-cols-2 gap-4">
								{items.map((item) => (
									<ProductCard
										key={item.id}
										item={item}
										onClick={
											onItemClick && item.productId
												? () => onItemClick(item.productId!)
												: undefined
										}
										onAddToBasket={onAddToBasket}
									/>
								))}
							</div>
						)}
					</div>
				</ScrollArea>
			</SheetContent>
		</Sheet>
	)
}

function ProductCard({
	item,
	onClick,
	onAddToBasket,
}: {
	item: ProductListItem
	onClick?: () => void
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
}) {
	const handleAddToBasket = (e: React.MouseEvent) => {
		e.stopPropagation()
		if (onAddToBasket && item.productId) {
			onAddToBasket({
				productId: item.productId,
				name: item.name,
				imageUrl: item.imageUrl,
				price: Number(item.price),
				type: 'product',
			})
		}
	}

	const handleDragStart = (e: React.DragEvent) => {
		if (item.productId) {
			e.dataTransfer.setData(
				BASKET_DND_TYPE,
				JSON.stringify({
					productId: item.productId,
					name: item.name,
					imageUrl: item.imageUrl,
					price: Number(item.price),
					type: 'product',
				}),
			)
		}
	}

	return (
		<div
			draggable={!!item.productId}
			onDragStart={handleDragStart}
			onClick={onClick}
			className={`relative bg-white rounded-xl p-4 flex flex-col items-center text-center shadow-sm border border-brand-accent/30 hover:shadow-md transition-shadow ${
				onClick ? 'cursor-pointer' : ''
			} ${item.productId ? 'cursor-grab active:cursor-grabbing' : ''}`}
		>
			{/* Add to basket button */}
			{onAddToBasket && item.productId && (
				<button
					type="button"
					onClick={handleAddToBasket}
					className="absolute top-2 right-2 w-7 h-7 rounded-full bg-brand-accent/60 hover:bg-brand-accent flex items-center justify-center transition-colors cursor-pointer z-10"
					title="Add to basket"
				>
					<ShoppingCart className="h-3.5 w-3.5 text-brand-primary" />
				</button>
			)}

			{/* Product image */}
			<div className="w-24 h-24 rounded-lg bg-muted flex items-center justify-center overflow-hidden mb-3">
				{item.imageUrl ? (
					<img
						src={item.imageUrl}
						alt={item.name}
						className="w-full h-full object-contain"
					/>
				) : (
					<span className="text-2xl">💊</span>
				)}
			</div>

			{/* Product name */}
			<p className="text-sm font-medium text-brand-dark line-clamp-2 mb-1 min-h-[2.5rem]">
				{item.name}
			</p>

			{/* Price + favorite */}
			<div className="flex items-center gap-1.5">
				<p className="text-sm font-semibold text-brand-mid">
					&euro;{item.price}
				</p>
				{item.isFavorite && (
					<Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
				)}
			</div>

			{/* Subtitle/metadata */}
			{item.subtitle && (
				<p className="text-xs text-brand-mid/60 mt-1 italic line-clamp-2">
					{item.subtitle}
				</p>
			)}
		</div>
	)
}

export default ProductListSheet
