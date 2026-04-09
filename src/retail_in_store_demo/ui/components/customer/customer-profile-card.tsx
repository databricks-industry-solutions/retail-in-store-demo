import { BasketSheet } from '@/components/customer/basket-sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import type { BasketItem } from '@/lib/basket'
import { BASKET_DND_TYPE, parseDragData } from '@/lib/basket'
import {
	Angry,
	Frown,
	Laugh,
	Meh,
	Pencil,
	ShoppingBasket,
	Smile,
	Zap,
} from 'lucide-react'
import { useBrand } from '@/lib/brand-context'
import { useEffect, useState } from 'react'

interface ProductRecommendation {
	id: string
	product_id: string
	product_name: string
	product_image_url: string | null
	product_price: string
	reason: string
	priority: number
}

interface CustomerProfileCardProps {
	firstName: string
	lastName: string
	city: string
	phoneNumber?: string | null
	avatarUrl?: string | null
	loyaltyTier: string
	loyaltyPoints: number
	sentimentScore: number
	recommendations?: ProductRecommendation[]
	notes?: string | null
	onSaveNotes?: (notes: string) => void
	isSavingNotes?: boolean
	basketItems?: BasketItem[]
	onAddToBasket?: (item: Omit<BasketItem, 'quantity'>) => void
	onUpdateBasketQuantity?: (productId: string, quantity: number) => void
	onRemoveFromBasket?: (productId: string) => void
	onClearBasket?: () => void
}

const SENTIMENT_ICONS = [
	{ score: 1, Icon: Angry, label: 'Very Unhappy', color: 'text-red-400' },
	{ score: 2, Icon: Frown, label: 'Unhappy', color: 'text-red-300' },
	{ score: 3, Icon: Meh, label: 'Neutral', color: 'text-yellow-400' },
	{ score: 4, Icon: Smile, label: 'Happy', color: 'text-green-300' },
	{ score: 5, Icon: Laugh, label: 'Very Happy', color: 'text-green-500' },
]

export function CustomerProfileCard({
	firstName,
	lastName,
	city,
	phoneNumber,
	avatarUrl,
	loyaltyTier,
	loyaltyPoints,
	sentimentScore,
	recommendations = [],
	notes = '',
	onSaveNotes,
	isSavingNotes = false,
	basketItems = [],
	onAddToBasket,
	onUpdateBasketQuantity,
	onRemoveFromBasket,
	onClearBasket,
}: CustomerProfileCardProps) {
	const { brand, mapLoyaltyTier } = useBrand()
	const fullName = `${firstName} ${lastName}`
	const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`
	const [noteValue, setNoteValue] = useState(notes || '')
	const [basketSheetOpen, setBasketSheetOpen] = useState(false)
	const [isDragOver, setIsDragOver] = useState(false)

	// Calculate loyalty progress (assuming max is 1000 for demo)
	const loyaltyProgress = Math.min((loyaltyPoints / 1000) * 100, 100)

	// Basket stats
	const basketTotal = basketItems.reduce((sum, b) => sum + b.price * b.quantity, 0)
	const basketCount = basketItems.reduce((sum, b) => sum + b.quantity, 0)

	useEffect(() => {
		setNoteValue(notes || '')
	}, [notes])

	const handleBlur = () => {
		if (noteValue !== notes) {
			onSaveNotes?.(noteValue)
		}
	}

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault()
		e.dataTransfer.dropEffect = 'copy'
		setIsDragOver(true)
	}

	const handleDragLeave = () => {
		setIsDragOver(false)
	}

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault()
		setIsDragOver(false)
		const raw = e.dataTransfer.getData(BASKET_DND_TYPE)
		if (!raw) return
		const item = parseDragData(raw)
		if (item) {
			onAddToBasket?.(item)
		}
	}

	return (
		<>
		<Card className="bg-brand-primary text-brand-light h-full flex flex-col">
			<CardContent className="p-6 flex flex-col h-full gap-4">
				{/* Profile Header */}
				<div className="flex items-center gap-3">
					<Avatar className="h-14 w-14 border-2 border-white">
						<AvatarImage src={avatarUrl || undefined} alt={fullName} />
						<AvatarFallback className="bg-brand-accent text-brand-primary text-lg font-semibold">
							{initials}
						</AvatarFallback>
					</Avatar>
					<div>
						<h2 className="text-xl font-bold">{fullName}</h2>
						<p className="text-white/80 text-sm">
							{city}{phoneNumber ? ` | ${phoneNumber}` : ''}
						</p>
					</div>
				</div>

				{/* Loyalty Status */}
				<div>
					<div className="flex items-center justify-between mb-1">
						<span className="font-medium">{mapLoyaltyTier(loyaltyTier)}</span>
						<span className="font-bold">{loyaltyPoints.toLocaleString()} points</span>
					</div>
					<Progress
						value={loyaltyProgress}
						className="h-2 bg-white/20 [&>div]:bg-brand-accent"
					/>
				</div>

				{/* Customer Sentiment */}
				<div>
					<h3 className="text-lg font-normal mb-2">Customer Sentiment</h3>
					<div className="flex items-center gap-2 w-[60%]">
						{SENTIMENT_ICONS.map(({ score, Icon, label, color }) => (
							<div
								key={score}
								className={`
									flex items-center justify-center w-10 h-10 rounded-full transition-all flex-shrink-0
									${score === sentimentScore
										? 'ring-2 ring-brand-accent'
										: 'bg-white/10'
									}
								`}
								title={label}
							>
								<Icon className={`h-5 w-5 ${color}`} />
							</div>
						))}
					</div>
				</div>

				<hr className="border-t border-brand-mid my-1" />

				{/* Advisor Top Tips */}
				<div className="flex-shrink-0 flex flex-col">
					<h3 className="text-lg font-normal flex items-center gap-2 mb-2">
						<Zap className="h-5 w-5" />
						Advisor Top Tips
					</h3>
					<div className="space-y-2 flex-shrink-0">
						{/* Product Recommendations */}
						{recommendations.slice(0, 1).map((rec) => (
							<div
								key={rec.id}
								draggable
								onDragStart={(e) => {
									e.dataTransfer.setData(BASKET_DND_TYPE, JSON.stringify({
										productId: rec.product_id,
										name: rec.product_name,
										imageUrl: rec.product_image_url,
										price: Number(rec.product_price),
										type: 'tip',
									}))
								}}
								className="flex items-center gap-3 bg-brand-accent/20 rounded-lg p-3 min-h-[73px] cursor-grab active:cursor-grabbing"
							>
								<div className="w-12 h-12 rounded bg-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
									{rec.product_image_url ? (
										<img
											src={rec.product_image_url}
											alt={rec.product_name}
											className="w-full h-full object-cover"
										/>
									) : (
										<span className="text-xl">💊</span>
									)}
								</div>
								<div className="flex-1 min-w-0">
									<p className="text-sm font-medium truncate">
										{rec.reason}
									</p>
								</div>
								<Button 
									variant="outline" 
									size="sm" 
									className="bg-white text-brand-primary border-0 hover:bg-brand-surface text-xs flex-shrink-0 cursor-pointer"
									onClick={() => onAddToBasket?.({
										productId: rec.product_id,
										name: rec.product_name,
										imageUrl: rec.product_image_url,
										price: Number(rec.product_price),
										type: 'tip',
									})}
								>
									Add to Basket
								</Button>
							</div>
						))}
						
						{/* Newsletter Recommendation - Hardcoded */}
						<div className="flex items-center gap-3 bg-brand-accent/20 rounded-lg p-3 min-h-[73px]">
							<div className="w-12 h-12 rounded-full bg-brand-accent flex items-center justify-center overflow-hidden flex-shrink-0">
								<Avatar className="h-12 w-12">
									<AvatarFallback className="bg-brand-accent text-brand-primary text-sm font-semibold">
										📧
									</AvatarFallback>
								</Avatar>
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-sm font-medium">{brand.newsletterName}</p>
								<p className="text-xs text-white/70">Opt-in for 10% off</p>
							</div>
							<Button 
								variant="outline" 
								size="sm" 
								className="bg-white text-brand-primary border-0 hover:bg-brand-surface text-xs flex-shrink-0 cursor-pointer"
								onClick={() => onAddToBasket?.({
									productId: 'newsletter',
									name: `${brand.newsletterName} (10% off)`,
									imageUrl: null,
									price: 0,
									type: 'tip',
								})}
							>
								Add to Basket
							</Button>
						</div>
					</div>
				</div>

				{/* Quick Note - fills remaining space */}
				<div className="flex-1 min-h-0 flex flex-col relative">
					<div className="absolute left-3 top-3 z-10 pointer-events-none text-brand-primary/50">
						<Pencil className="h-4 w-4" />
					</div>
					<Textarea
						placeholder="Add a quick note..."
						value={noteValue}
						onChange={(e) => setNoteValue(e.target.value)}
						onBlur={handleBlur}
						className="min-h-[80px] h-full resize-none bg-white text-brand-primary border-0 placeholder:text-brand-primary/50 pl-10"
						disabled={isSavingNotes}
					/>
					{isSavingNotes && (
						<p className="text-xs text-white/60 mt-1">Saving...</p>
					)}
				</div>

				{/* Basket bar */}
				<div
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
					onClick={() => basketCount > 0 && setBasketSheetOpen(true)}
					className={`flex-shrink-0 flex items-center justify-between rounded-lg py-4 px-4 transition-all ${
						isDragOver
							? 'border-2 border-solid border-white bg-white/15 scale-[1.02]'
							: basketCount > 0
								? 'border-2 border-solid border-white/60 cursor-pointer hover:bg-white/10'
								: 'border-2 border-dashed border-white/50'
					}`}
				>
					{basketCount > 0 ? (
						<>
							{/* Product thumbnail stack */}
							<div className="flex items-center gap-3">
								<div className="flex -space-x-2">
									{basketItems.slice(0, 4).map((item, i) => (
										<div
											key={item.productId}
											className="w-8 h-8 rounded-full bg-white border-2 border-brand-primary/20 flex items-center justify-center overflow-hidden flex-shrink-0"
											style={{ zIndex: 4 - i }}
										>
											{item.imageUrl ? (
												<img
													src={item.imageUrl}
													alt={item.name}
													className="w-full h-full object-cover"
												/>
											) : (
												<ShoppingBasket className="h-3 w-3 text-brand-primary" />
											)}
										</div>
									))}
									{basketItems.length > 4 && (
										<div className="w-8 h-8 rounded-full bg-brand-accent border-2 border-brand-primary/20 flex items-center justify-center text-xs font-bold text-brand-primary flex-shrink-0">
											+{basketItems.length - 4}
										</div>
									)}
								</div>
								<span className="text-sm font-medium">
									{basketCount} {basketCount === 1 ? 'item' : 'items'}
								</span>
							</div>
							<span className="font-bold text-lg">
								&euro;{basketTotal.toFixed(2)}
							</span>
						</>
					) : (
						<>
							<div className="flex items-center gap-2">
								<ShoppingBasket className="h-5 w-5" />
								<span>{isDragOver ? 'Drop here!' : 'Drag to Basket'}</span>
							</div>
							<span>Total</span>
						</>
					)}
				</div>
			</CardContent>
		</Card>

		<BasketSheet
			open={basketSheetOpen}
			onOpenChange={setBasketSheetOpen}
			items={basketItems}
			loyaltyTier={loyaltyTier}
			onUpdateQuantity={onUpdateBasketQuantity ?? (() => {})}
			onRemove={onRemoveFromBasket ?? (() => {})}
			onClearBasket={onClearBasket ?? (() => {})}
		/>
		</>
	)
}

export default CustomerProfileCard
