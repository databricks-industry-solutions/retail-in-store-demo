import { AdvisoryRankCard } from '@/components/employee/advisory-rank-card'
import { CurrentFolderCard } from '@/components/employee/current-folder-card'
import { FindCustomerCard } from '@/components/employee/find-customer-card'
import { LoyaltyChartCard, TimeFilter } from '@/components/employee/loyalty-chart-card'
import { ProductLookupCard } from '@/components/employee/product-lookup-card'
import { TopThemesCard } from '@/components/employee/top-themes-card'
import { AppHeader, AppHeaderSkeleton } from '@/components/layout/app-header'
import {
	CustomerSearchOut,
	getEmployeeLoyaltyStats,
	ProductOut,
	searchCustomers,
	searchProducts,
	useGetCurrentEmployeeSuspense,
	useGetCurrentFolderSuspense,
	useGetEmployeeLoyaltyStatsSuspense,
	useGetEmployeeTrainingProgressSuspense,
	useGetHealthThemesSuspense,
	useGetNotificationsSuspense,
	useGetRecentProductsSuspense,
} from '@/lib/api'
import { DEMO_EMPLOYEE_ID } from '@/lib/constants'
import { selector } from '@/lib/selector'
import { MODULE_GAP, MODULE_PADDING } from '@/lib/utils'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Suspense, useState, useEffect } from 'react'
import { ErrorBoundary } from '@/components/error-boundary'

export const Route = createFileRoute('/')({
	component: () => <Index />,
})

function Index() {
	return (
		<div className="h-screen bg-brand-surface flex flex-col overflow-hidden">
			<ErrorBoundary>
				<Suspense fallback={<AppHeaderSkeleton />}>
					<EmployeeHeader />
				</Suspense>
			</ErrorBoundary>

			<main className="flex-1 w-full min-h-0 overflow-auto">
				<div className={`${MODULE_PADDING} h-full min-h-fit`}>
					<ErrorBoundary>
						<Suspense fallback={<DashboardSkeleton />}>
							<EmployeeDashboard />
						</Suspense>
					</ErrorBoundary>
				</div>
			</main>
		</div>
	)
}

function EmployeeHeader() {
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

// Map time filters to days
const filterToDays: Record<TimeFilter, number> = {
	'1D': 1,
	'1W': 7,
	'1M': 30,
	'1Y': 365,
	'5Y': 1825,
}

function EmployeeDashboard() {
	const navigate = useNavigate()

	// ALL API calls start in parallel - no waterfall!
	// Using hardcoded employee ID so we don't have to wait for employee data first
	const { data: employee } = useGetCurrentEmployeeSuspense(selector())
	const { data: themes } = useGetHealthThemesSuspense(selector())
	const { data: trainingProgressData } = useGetEmployeeTrainingProgressSuspense({
		params: { employee_id: DEMO_EMPLOYEE_ID },
	})
	const { data: loyaltyStatsData } = useGetEmployeeLoyaltyStatsSuspense({
		params: { employee_id: DEMO_EMPLOYEE_ID, days: 7 },
	})
	const { data: recentProducts } = useGetRecentProductsSuspense(selector())
	const { data: currentFolder } = useGetCurrentFolderSuspense(selector())

	// Extract data from hooks that don't use selector
	const trainingProgress = trainingProgressData.data
	const initialLoyaltyStats = loyaltyStatsData.data

	// State for filter and loyalty data
	const [activeFilter, setActiveFilter] = useState<TimeFilter>('1W')
	const [loyaltyStats, setLoyaltyStats] = useState(initialLoyaltyStats)

	// Fetch new loyalty stats when filter changes
	useEffect(() => {
		const days = filterToDays[activeFilter]
		getEmployeeLoyaltyStats({ employee_id: DEMO_EMPLOYEE_ID, days })
			.then((result) => {
				setLoyaltyStats(result.data)
			})
	}, [activeFilter])

	const handleFilterChange = (filter: TimeFilter) => {
		setActiveFilter(filter)
	}

	const [customerSearchResults, setCustomerSearchResults] = useState<CustomerSearchOut[]>([])
	const [productSearchResults, setProductSearchResults] = useState<ProductOut[]>([])
	const [isSearchingCustomers, setIsSearchingCustomers] = useState(false)
	const [isSearchingProducts, setIsSearchingProducts] = useState(false)

	const handleCustomerSearch = async (name: string, postcode: string) => {
		setIsSearchingCustomers(true)
		try {
			// Search with filters, or return all customers if no filters
			const result = await searchCustomers({ 
				name: name || undefined, 
				postcode: postcode || undefined 
			})
			setCustomerSearchResults(result.data)
		} finally {
			setIsSearchingCustomers(false)
		}
	}

	const handleProductSearch = async (query: string) => {
		setIsSearchingProducts(true)
		try {
			// Search with query, or return all products if no query
			const result = await searchProducts({ q: query || undefined })
			setProductSearchResults(result.data)
		} finally {
			setIsSearchingProducts(false)
		}
	}

	const handleCustomerSelect = (customerId: string) => {
		navigate({ to: `/customers/${customerId}` as '/' })
	}

	return (
		<div className={`grid grid-cols-12 ${MODULE_GAP} min-h-full`}>
			{/* Left Column - Golden ratio: 38% top, 62% bottom */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-[38]">
					<FindCustomerCard
						searchResults={customerSearchResults}
						onSearch={handleCustomerSearch}
						onCustomerSelect={handleCustomerSelect}
						isLoading={isSearchingCustomers}
					/>
				</div>
				<div className="flex-[62]">
					<ProductLookupCard
						recentProducts={recentProducts.map((p: ProductOut) => ({
							...p,
							price: parseFloat(p.price),
							brand_name: p.brand_name ?? null,
						}))}
						searchResults={productSearchResults.map((p: ProductOut) => ({
							...p,
							price: parseFloat(p.price),
							brand_name: p.brand_name ?? null,
						}))}
						onSearch={handleProductSearch}
						isLoading={isSearchingProducts}
					/>
				</div>
			</div>

			{/* Center Column - Golden ratio: 38% top, 62% bottom */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-[38]">
					<TopThemesCard themes={themes} />
				</div>
				<div className="flex-[62]">
					<LoyaltyChartCard
						stats={loyaltyStats}
						activeFilter={activeFilter}
						onFilterChange={handleFilterChange}
					/>
				</div>
			</div>

			{/* Right Column - AdvisoryRank fills most space, CurrentFolder at bottom */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-1 min-h-0">
					<AdvisoryRankCard
						rankLevel={employee.rank_level}
						points={employee.points}
						badgesCount={employee.badges_count}
						trainingProgress={trainingProgress}
					/>
				</div>
				<CurrentFolderCard folder={currentFolder} />
			</div>
		</div>
	)
}

function DashboardSkeleton() {
	return (
		<div className={`grid grid-cols-12 ${MODULE_GAP} min-h-full`}>
			{/* Left Column - Golden ratio */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-[38] bg-brand-primary/20 rounded-lg animate-pulse" />
				<div className="flex-[62] bg-white rounded-lg animate-pulse" />
			</div>

			{/* Center Column - Golden ratio */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-[38] bg-brand-primary/20 rounded-lg animate-pulse" />
				<div className="flex-[62] bg-white rounded-lg animate-pulse" />
			</div>

			{/* Right Column */}
			<div className={`col-span-12 lg:col-span-4 flex flex-col ${MODULE_GAP}`}>
				<div className="flex-1 bg-white rounded-lg animate-pulse" />
				<div className="flex-shrink-0 h-24 bg-brand-info/20 rounded-lg animate-pulse" />
			</div>
		</div>
	)
}
