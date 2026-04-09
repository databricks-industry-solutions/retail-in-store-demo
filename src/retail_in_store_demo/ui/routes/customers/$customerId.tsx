import { CustomerInsightsCard } from '@/components/customer/customer-insights-card'
import { CustomerProfileCard } from '@/components/customer/customer-profile-card'
import { PurchaseHistoryList } from '@/components/customer/purchase-history-list'
import { WishlistCard } from '@/components/customer/wishlist-card'
import { ErrorBoundary } from '@/components/error-boundary'
import { AppHeader, AppHeaderSkeleton } from '@/components/layout/app-header'
import {
	useGetCurrentEmployeeSuspense,
	useGetCustomerActivitiesSuspense,
	useGetCustomerBrandsSuspense,
	useGetCustomerPurchasesSuspense,
	useGetCustomerRecommendationsSuspense,
	useGetCustomerSuspense,
	useGetCustomerWishlistSuspense,
	useGetHealthThemesSuspense,
	useGetNotificationsSuspense,
	useUpdateCustomerNotes,
} from '@/lib/api'
import type { BasketItem } from '@/lib/basket'
import { selector } from '@/lib/selector'
import { MODULE_GAP, MODULE_PADDING } from '@/lib/utils'
import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Suspense, useCallback, useState } from 'react'

export const Route = createFileRoute('/customers/$customerId')({
	component: () => <CustomerDetailPage />,
})

function CustomerDetailPage() {
	const { customerId } = Route.useParams()

	return (
		<div className="h-screen bg-brand-surface flex flex-col overflow-hidden">
			<ErrorBoundary>
				<Suspense fallback={<AppHeaderSkeleton />}>
					<CustomerHeader />
				</Suspense>
			</ErrorBoundary>

			<main className={`flex-1 w-full ${MODULE_PADDING} overflow-hidden`}>
				<ErrorBoundary>
					<Suspense fallback={<CustomerDetailSkeleton />}>
						<CustomerDetail customerId={customerId} />
					</Suspense>
				</ErrorBoundary>
			</main>
		</div>
	)
}

function CustomerHeader() {
	const { data: employee } = useGetCurrentEmployeeSuspense(selector())
	const { data: notifications } = useGetNotificationsSuspense(selector())

	return (
		<AppHeader
			employeeName={employee.first_name}
			employeeAvatarUrl={employee.avatar_url}
			notifications={notifications}
		/>
	)
}

interface CustomerDetailProps {
	customerId: string
}

function CustomerDetail({ customerId }: CustomerDetailProps) {
	const queryClient = useQueryClient()
	const { data: customer } = useGetCustomerSuspense({
		params: { customer_id: customerId },
	})
	const { data: purchases } = useGetCustomerPurchasesSuspense({
		params: { customer_id: customerId },
	})
	const { data: wishlist } = useGetCustomerWishlistSuspense({
		params: { customer_id: customerId },
	})
	const { data: activities } = useGetCustomerActivitiesSuspense({
		params: { customer_id: customerId },
	})
	const { data: recommendations } = useGetCustomerRecommendationsSuspense({
		params: { customer_id: customerId },
	})
	const { data: brands } = useGetCustomerBrandsSuspense({
		params: { customer_id: customerId },
	})
	const { data: themes } = useGetHealthThemesSuspense(selector())

	const updateNotesMutation = useUpdateCustomerNotes({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['/api/customers/{customer_id}', { customer_id: customerId }],
				})
			},
		},
	})

	const handleSaveNotes = (notes: string) => {
		updateNotesMutation.mutate({
			params: { customer_id: customerId },
			data: { notes },
		})
	}

	// Basket state
	const [basketItems, setBasketItems] = useState<BasketItem[]>([])

	const addToBasket = useCallback((item: Omit<BasketItem, 'quantity'>) => {
		setBasketItems((prev) => {
			const existing = prev.find((b) => b.productId === item.productId)
			if (existing) {
				return prev.map((b) =>
					b.productId === item.productId
						? { ...b, quantity: b.quantity + 1 }
						: b,
				)
			}
			return [...prev, { ...item, quantity: 1 }]
		})
	}, [])

	const updateBasketQuantity = useCallback((productId: string, quantity: number) => {
		if (quantity <= 0) {
			setBasketItems((prev) => prev.filter((b) => b.productId !== productId))
		} else {
			setBasketItems((prev) =>
				prev.map((b) => (b.productId === productId ? { ...b, quantity } : b)),
			)
		}
	}, [])

	const removeFromBasket = useCallback((productId: string) => {
		setBasketItems((prev) => prev.filter((b) => b.productId !== productId))
	}, [])

	const clearBasket = useCallback(() => {
		setBasketItems([])
	}, [])

	return (
		<div className={`grid grid-cols-12 ${MODULE_GAP} h-full`}>
			{/* Left Column - Consolidated Profile Card */}
			<div className="col-span-12 lg:col-span-4 h-full">
				<CustomerProfileCard
					firstName={customer.data.first_name}
					lastName={customer.data.last_name}
					city={customer.data.city}
					phoneNumber={customer.data.phone_number}
					avatarUrl={customer.data.avatar_url}
					loyaltyTier={customer.data.loyalty_tier}
					loyaltyPoints={customer.data.loyalty_points}
					sentimentScore={customer.data.sentiment_score}
					recommendations={recommendations.data}
					notes={customer.data.notes}
					onSaveNotes={handleSaveNotes}
					isSavingNotes={updateNotesMutation.isPending}
					basketItems={basketItems}
					onAddToBasket={addToBasket}
					onUpdateBasketQuantity={updateBasketQuantity}
					onRemoveFromBasket={removeFromBasket}
					onClearBasket={clearBasket}
				/>
			</div>

			{/* Center Column - Golden ratio: 62% Purchase History, 38% Wishlist */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP} h-full overflow-hidden`}>
				<div className="flex-[1.618] min-h-0 overflow-hidden">
					<PurchaseHistoryList
						purchases={purchases.data}
						onAddToBasket={addToBasket}
					/>
				</div>
				<div className="flex-[1] min-h-0 overflow-hidden">
					<WishlistCard
						items={wishlist.data}
						onAddToBasket={addToBasket}
					/>
				</div>
			</div>

			{/* Right Column - Unified Insights Card */}
			<div className="col-span-12 lg:col-span-4 h-full">
				<CustomerInsightsCard
					activities={activities.data}
					themes={themes}
					brands={brands.data}
					recommendations={recommendations.data}
					onAddToBasket={addToBasket}
				/>
			</div>
		</div>
	)
}

function CustomerDetailSkeleton() {
	return (
		<div className={`grid grid-cols-12 ${MODULE_GAP} h-full`}>
			{/* Left Column */}
			<div className={`col-span-12 lg:col-span-4 space-y-3`}>
				<div className="h-24 bg-brand-primary/20 rounded-lg animate-pulse" />
				<div className="h-20 bg-white rounded-lg animate-pulse" />
				<div className="h-28 bg-white rounded-lg animate-pulse" />
				<div className="h-24 bg-white rounded-lg animate-pulse" />
			</div>

			{/* Center Column */}
			<div className="col-span-12 lg:col-span-4 space-y-3">
				<div className="h-48 bg-white rounded-lg animate-pulse" />
				<div className="h-32 bg-white rounded-lg animate-pulse" />
			</div>

			{/* Right Column */}
			<div className="col-span-12 lg:col-span-4 space-y-3">
				<div className="h-16 bg-white rounded-lg animate-pulse" />
				<div className="h-32 bg-white rounded-lg animate-pulse" />
				<div className="h-24 bg-white rounded-lg animate-pulse" />
				<div className="h-20 bg-white rounded-lg animate-pulse" />
				<div className="h-24 bg-white rounded-lg animate-pulse" />
			</div>
		</div>
	)
}
