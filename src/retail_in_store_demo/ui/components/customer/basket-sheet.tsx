import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import type { BasketItem } from '@/lib/basket'
import { Check, Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react'
import { useCallback, useState } from 'react'

interface BasketSheetProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	items: BasketItem[]
	loyaltyTier: string
	onUpdateQuantity: (productId: string, quantity: number) => void
	onRemove: (productId: string) => void
	onClearBasket: () => void
}

function getDiscountPercent(tier: string): number {
	switch (tier.toLowerCase()) {
		case 'gold':
			return 10
		case 'silver':
			return 5
		case 'platinum':
			return 15
		default:
			return 0
	}
}

export function BasketSheet({
	open,
	onOpenChange,
	items,
	loyaltyTier,
	onUpdateQuantity,
	onRemove,
	onClearBasket,
}: BasketSheetProps) {
	const [checkoutState, setCheckoutState] = useState<'idle' | 'processing' | 'done'>('idle')

	const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
	const discountPercent = getDiscountPercent(loyaltyTier)
	const discountAmount = subtotal * (discountPercent / 100)
	const total = subtotal - discountAmount
	const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

	const handleCheckout = useCallback(() => {
		setCheckoutState('processing')
		setTimeout(() => {
			setCheckoutState('done')
			setTimeout(() => {
				onClearBasket()
				setCheckoutState('idle')
				onOpenChange(false)
			}, 1500)
		}, 1200)
	}, [onClearBasket, onOpenChange])

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				side="right"
				className="w-full sm:max-w-lg p-0 flex flex-col bg-brand-surface"
			>
				<SheetHeader className="px-6 pt-6 pb-4 border-b border-brand-accent bg-white flex-shrink-0">
					<SheetTitle className="text-xl font-normal text-brand-dark flex items-center gap-2">
						<ShoppingBasket className="h-5 w-5" />
						Basket
					</SheetTitle>
					<SheetDescription className="text-sm text-brand-mid/70">
						{totalItems} {totalItems === 1 ? 'item' : 'items'}
					</SheetDescription>
				</SheetHeader>

				{checkoutState !== 'idle' ? (
					<div className="flex-1 flex items-center justify-center">
						<div className="flex flex-col items-center gap-4">
							{checkoutState === 'processing' ? (
								<>
									<div className="w-16 h-16 rounded-full bg-brand-accent/30 flex items-center justify-center animate-pulse">
										<ShoppingBasket className="h-8 w-8 text-brand-primary" />
									</div>
									<p className="text-base font-medium text-brand-dark">Processing order...</p>
								</>
							) : (
								<>
									<div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
										<Check className="h-8 w-8 text-green-600" />
									</div>
									<div className="text-center">
										<p className="text-lg font-semibold text-brand-dark">Order placed!</p>
										<p className="text-sm text-muted-foreground mt-1">Ready for pickup at the counter.</p>
									</div>
								</>
							)}
						</div>
					</div>
				) : items.length === 0 ? (
					<div className="flex-1 flex items-center justify-center">
						<div className="text-center">
							<ShoppingBasket className="h-12 w-12 text-brand-mid/30 mx-auto mb-3" />
							<p className="text-sm text-muted-foreground">Basket is empty</p>
							<p className="text-xs text-muted-foreground mt-1">Add products from the customer page</p>
						</div>
					</div>
				) : (
					<>
						<ScrollArea className="flex-1">
							<div className="p-4 space-y-3">
								{items.map((item) => (
									<div
										key={item.productId}
										className="bg-white rounded-xl p-4 shadow-sm border border-brand-accent/30 flex gap-3"
									>
										{/* Product image */}
										<div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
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

										{/* Product info */}
										<div className="flex-1 min-w-0">
											<p className="text-sm font-medium text-brand-dark truncate">{item.name}</p>
											<p className="text-sm text-brand-mid font-semibold mt-0.5">
												&euro;{item.price.toFixed(2)}
											</p>

											{/* Quantity controls */}
											<div className="flex items-center gap-2 mt-2">
												<button
													onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
													className="w-7 h-7 rounded-full border border-brand-accent flex items-center justify-center hover:bg-brand-surface transition-colors cursor-pointer"
												>
													<Minus className="h-3 w-3 text-brand-primary" />
												</button>
												<span className="text-sm font-medium text-brand-dark w-6 text-center">
													{item.quantity}
												</span>
												<button
													onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
													className="w-7 h-7 rounded-full border border-brand-accent flex items-center justify-center hover:bg-brand-surface transition-colors cursor-pointer"
												>
													<Plus className="h-3 w-3 text-brand-primary" />
												</button>
											</div>
										</div>

										{/* Line total + remove */}
										<div className="flex flex-col items-end justify-between flex-shrink-0">
											<p className="text-sm font-semibold text-brand-dark">
												&euro;{(item.price * item.quantity).toFixed(2)}
											</p>
											<button
												onClick={() => onRemove(item.productId)}
												className="text-red-400 hover:text-red-600 transition-colors cursor-pointer p-1"
												title="Remove"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										</div>
									</div>
								))}
							</div>
						</ScrollArea>

						{/* Summary footer */}
						<div className="border-t border-brand-accent bg-white px-6 py-4 space-y-2 flex-shrink-0">
							<div className="flex justify-between text-sm text-brand-dark">
								<span>Subtotal</span>
								<span>&euro;{subtotal.toFixed(2)}</span>
							</div>
							{discountPercent > 0 && (
								<div className="flex justify-between text-sm text-green-600">
									<span>{loyaltyTier} loyalty discount ({discountPercent}%)</span>
									<span>-&euro;{discountAmount.toFixed(2)}</span>
								</div>
							)}
							<div className="border-t border-brand-accent pt-2 flex justify-between text-base font-semibold text-brand-dark">
								<span>Total</span>
								<span>&euro;{total.toFixed(2)}</span>
							</div>
							<Button
								onClick={handleCheckout}
								className="w-full mt-3 bg-brand-primary hover:bg-brand-primary/90 text-white cursor-pointer"
							>
								Checkout
							</Button>
						</div>
					</>
				)}
			</SheetContent>
		</Sheet>
	)
}

export default BasketSheet
