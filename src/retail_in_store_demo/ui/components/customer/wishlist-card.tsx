import {
	ProductListSheet,
	type ProductListItem,
} from '@/components/customer/product-list-sheet'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	ProductDetailDialog,
	ProductDetailLoading,
	useProductDetail,
} from '@/components/product-detail-dialog'
import type { BasketItem } from '@/lib/basket'
import { BASKET_DND_TYPE } from '@/lib/basket'
import { cardTitleClass } from '@/lib/utils'
import { ShoppingCart } from 'lucide-react'
import { Fragment, useState } from 'react'

interface WishlistItem {
	id: string
	product_id: string
	product_name: string
	product_image_url: string | null
	product_price: string
	created_at: string
}

interface WishlistCardProps {
	items?: WishlistItem[]
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
}

function formatDate(dateString: string): string {
	const date = new Date(dateString)
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	})
}

function wishlistToSheetItems(items: WishlistItem[]): ProductListItem[] {
	return items.map((item) => ({
		id: item.id,
		productId: item.product_id,
		name: item.product_name,
		imageUrl: item.product_image_url,
		price: item.product_price,
		subtitle: `Added ${formatDate(item.created_at)}`,
	}))
}

export function WishlistCard({ items = [], onAddToBasket }: WishlistCardProps) {
	const [sheetOpen, setSheetOpen] = useState(false)
	const detail = useProductDetail()

	// Show only first 2 items
	const displayedItems = items.slice(0, 2)

	return (
		<>
			<Card className="h-full flex flex-col">
				<CardHeader className="pb-3 pt-5 px-6 flex-shrink-0">
					<div className="flex items-center justify-between">
						<CardTitle className={cardTitleClass}>Wishlist</CardTitle>
						<Button
							variant="outline"
							size="sm"
							className="text-xs h-7 rounded-full bg-brand-accent/50 text-brand-primary border-0 hover:bg-brand-accent"
							onClick={() => setSheetOpen(true)}
						>
							View All
						</Button>
					</div>
					{/* Divider under title */}
					<div className="border-b border-brand-accent mt-3" />
				</CardHeader>
				<CardContent className="pb-5 px-6 flex-1 flex flex-col">
					{displayedItems.length === 0 ? (
						<p className="text-sm text-muted-foreground text-center py-4">
							No wishlist items
						</p>
					) : (
						<div className="flex flex-1 items-center">
							{displayedItems.map((item, index) => (
								<Fragment key={item.id}>
									<div
										className="flex-1 flex flex-col items-center text-center py-2 rounded-lg hover:bg-muted/30 transition-colors relative cursor-grab active:cursor-grabbing"
										draggable
										onDragStart={(e) => {
											e.dataTransfer.setData(BASKET_DND_TYPE, JSON.stringify({
												productId: item.product_id,
												name: item.product_name,
												imageUrl: item.product_image_url,
												price: Number(item.product_price),
												type: 'product' as const,
											}))
										}}
									>
										{/* Add to basket */}
										{onAddToBasket && (
											<button
												type="button"
												onClick={(e) => {
													e.stopPropagation()
													onAddToBasket({
														productId: item.product_id,
														name: item.product_name,
														imageUrl: item.product_image_url,
														price: Number(item.product_price),
														type: 'product',
													})
												}}
												className="absolute top-1 right-1 w-7 h-7 rounded-full bg-brand-accent/50 hover:bg-brand-accent flex items-center justify-center transition-colors cursor-pointer z-10"
												title="Add to basket"
											>
												<ShoppingCart className="h-3.5 w-3.5 text-brand-primary" />
											</button>
										)}
										<button
											type="button"
											onClick={() => detail.showProduct(item.product_id)}
											className="flex flex-col items-center cursor-pointer"
										>
											{/* Product image */}
											<div className="w-24 h-24 rounded bg-muted flex items-center justify-center overflow-hidden mb-4">
												{item.product_image_url ? (
													<img
														src={item.product_image_url}
														alt={item.product_name}
														className="w-full h-full object-contain"
													/>
												) : (
													<span className="text-2xl">💊</span>
												)}
											</div>
											{/* Product name */}
											<p className="text-sm font-medium px-2">
												{item.product_name}
											</p>
											{/* Product price */}
											<p className="text-sm text-brand-mid font-semibold mt-1">
												&euro;{item.product_price}
											</p>
										</button>
									</div>
									{/* Vertical divider between items (not after last) */}
									{index < displayedItems.length - 1 && (
										<div className="w-px bg-brand-accent/50 self-stretch" />
									)}
								</Fragment>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			<ProductListSheet
				open={sheetOpen}
				onOpenChange={setSheetOpen}
				title="Wishlist"
				items={wishlistToSheetItems(items)}
				onItemClick={detail.showProduct}
				onAddToBasket={onAddToBasket}
			/>

			<ProductDetailLoading loading={detail.loading} />
			<ProductDetailDialog
				product={detail.product}
				open={detail.open}
				onOpenChange={detail.setOpen}
			/>
		</>
	)
}

export default WishlistCard
