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
import { ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'

interface Purchase {
	id: string
	product_id: string
	product_name: string
	product_image_url: string | null
	quantity: number
	price_paid: string
	is_favorite: boolean
	purchased_at: string
}

interface PurchaseHistoryListProps {
	purchases?: Purchase[]
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
}

function formatDate(dateString: string): string {
	const date = new Date(dateString)
	const now = new Date()
	const diffMs = now.getTime() - date.getTime()
	const diffHours = diffMs / (1000 * 60 * 60)

	if (diffHours < 24) {
		return `Today, ${date.toLocaleTimeString('en-US', {
			hour: 'numeric',
			minute: '2-digit',
			hour12: true,
		})}`
	}

	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		hour12: true,
	})
}

function purchasesToSheetItems(purchases: Purchase[]): ProductListItem[] {
	return purchases.map((p) => ({
		id: p.id,
		productId: p.product_id,
		name: p.product_name,
		imageUrl: p.product_image_url,
		price: p.price_paid,
		subtitle: formatDate(p.purchased_at),
		isFavorite: p.is_favorite,
	}))
}

export function PurchaseHistoryList({
	purchases = [],
	onAddToBasket,
}: PurchaseHistoryListProps) {
	const [sheetOpen, setSheetOpen] = useState(false)
	const detail = useProductDetail()

	// Show only first 3 purchases
	const displayedPurchases = purchases.slice(0, 3)

	return (
		<>
			<Card className="h-full flex flex-col">
				<CardHeader className="pb-3 pt-5 px-6 flex-shrink-0">
					<div className="flex items-center justify-between">
						<CardTitle className={cardTitleClass}>Purchase History</CardTitle>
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
				<CardContent className="pb-5 px-6 flex-1 flex flex-col justify-between">
					{displayedPurchases.length === 0 ? (
						<p className="text-sm text-muted-foreground text-center py-8">
							No purchase history
						</p>
					) : (
						<div className="flex flex-col flex-1">
							{displayedPurchases.map((purchase, index) => (
								<div
									key={purchase.id}
									className="flex-1 flex flex-col"
									draggable
									onDragStart={(e) => {
										e.dataTransfer.setData(BASKET_DND_TYPE, JSON.stringify({
											productId: purchase.product_id,
											name: purchase.product_name,
											imageUrl: purchase.product_image_url,
											price: Number(purchase.price_paid),
											type: 'product' as const,
										}))
									}}
								>
									<div className="flex items-center gap-4 py-3 flex-1 rounded-lg hover:bg-muted/30 transition-colors text-left w-full cursor-grab active:cursor-grabbing">
										{/* Product image (clickable) */}
										<button
											type="button"
											onClick={() => detail.showProduct(purchase.product_id)}
											className="w-[30%] flex items-center justify-center cursor-pointer"
										>
											<div className="w-[70%] aspect-square rounded bg-muted flex items-center justify-center overflow-hidden">
												{purchase.product_image_url ? (
													<img
														src={purchase.product_image_url}
														alt={purchase.product_name}
														className="w-full h-full object-contain"
													/>
												) : (
													<span className="text-2xl">💊</span>
												)}
											</div>
										</button>
										{/* Product info (clickable) */}
										<button
											type="button"
											onClick={() => detail.showProduct(purchase.product_id)}
											className="flex-1 min-w-0 text-left cursor-pointer"
										>
											<p className="text-base font-medium">
												{purchase.product_name}
											</p>
											<p className="text-base text-brand-mid font-semibold">
												&euro;{purchase.price_paid}
											</p>
											<p className="text-sm text-brand-mid/70 italic">
												{formatDate(purchase.purchased_at)}
											</p>
										</button>
										{purchase.is_favorite && (
											<Star className="h-5 w-5 text-yellow-500 fill-yellow-500 flex-shrink-0" />
										)}
										{/* Add to basket */}
										{onAddToBasket && (
											<button
												type="button"
												onClick={() => onAddToBasket({
													productId: purchase.product_id,
													name: purchase.product_name,
													imageUrl: purchase.product_image_url,
													price: Number(purchase.price_paid),
													type: 'product',
												})}
												className="w-8 h-8 rounded-full bg-brand-accent/50 hover:bg-brand-accent flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
												title="Add to basket"
											>
												<ShoppingCart className="h-3.5 w-3.5 text-brand-primary" />
											</button>
										)}
									</div>
									{/* Divider between items (not after last) */}
									{index < displayedPurchases.length - 1 && (
										<div className="border-b border-brand-accent/50" />
									)}
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			<ProductListSheet
				open={sheetOpen}
				onOpenChange={setSheetOpen}
				title="Purchase History"
				items={purchasesToSheetItems(purchases)}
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

export default PurchaseHistoryList
