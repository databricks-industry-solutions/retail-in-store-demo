import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	ChartContainer,
	ChartTooltip,
} from '@/components/ui/chart'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import { useBrand } from '@/lib/brand-context'
import { cardTitleClass } from '@/lib/utils'
import { TrendingDown, TrendingUp, Users } from 'lucide-react'
import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

interface LoyaltyStat {
	date: string
	new_members_count: number
	customers_served: number
}

export type TimeFilter = '1D' | '1W' | '1M' | '1Y' | '5Y'

interface LoyaltyChartCardProps {
	stats?: LoyaltyStat[]
	activeFilter?: TimeFilter
	onFilterChange?: (filter: TimeFilter) => void
}

// Custom tooltip component that shows "Your Stats"
function CustomTooltip({
	active,
	payload,
	memberLabel,
}: {
	active?: boolean
	payload?: Array<{ payload: { date: string; customers_served: number; new_members_count: number } }>
	memberLabel?: string
}) {
	if (active && payload && payload.length) {
		const data = payload[0].payload
		return (
			<div className="bg-brand-primary text-brand-light rounded-lg p-3 shadow-lg">
				<p className="text-sm font-semibold mb-1">Your Stats</p>
				<p className="text-sm">
					Customers helped: {data.customers_served}
				</p>
				<p className="text-sm">{memberLabel ?? 'New Members'}: {data.new_members_count}</p>
			</div>
		)
	}
	return null
}

export function LoyaltyChartCard({
	stats = [],
	activeFilter = '1W',
	onFilterChange,
}: LoyaltyChartCardProps) {
	const { brand } = useBrand()
	const [sheetOpen, setSheetOpen] = useState(false)
	const filters: TimeFilter[] = ['1D', '1W', '1M', '1Y', '5Y']

	const totalCustomersServed = stats.reduce((sum, s) => sum + s.customers_served, 0)
	const totalNewMembers = stats.reduce((sum, s) => sum + s.new_members_count, 0)
	const conversionRate = totalCustomersServed > 0
		? ((totalNewMembers / totalCustomersServed) * 100).toFixed(1)
		: '0.0'

	const { primary, accent, bg } = brand.chartColors

	const chartConfig = {
		customers_served: {
			label: 'Customers helped',
			color: primary,
		},
		new_members_count: {
			label: brand.memberLabel,
			color: accent,
		},
	}

	const chartData = stats.map((stat) => ({
		date: new Date(stat.date).toLocaleDateString('en-US', {
			day: 'numeric',
			month: 'short',
		}),
		customers_served: stat.customers_served,
		new_members_count: stat.new_members_count,
	}))

	return (
		<Card className="h-full bg-white flex flex-col">
			<CardHeader className="pb-3 pt-6 px-6 flex-shrink-0">
				<div className="flex items-center justify-between">
					<CardTitle className={cardTitleClass}>
						Loyalty Members Gained
					</CardTitle>
					<Button
						variant="outline"
						size="sm"
						className="text-xs h-7 rounded-full bg-brand-accent/50 text-brand-primary border-0 hover:bg-brand-accent"
						onClick={() => setSheetOpen(true)}
					>
						View All
					</Button>
				</div>
			</CardHeader>
			<CardContent className="pb-5 px-6 flex-1 flex flex-col min-h-0">
				{/* Time Filter Tabs - evenly distributed */}
				<div className="flex justify-between w-full gap-2 mb-3 flex-shrink-0">
					{filters.map((filter) => (
						<button
							key={filter}
							onClick={() => onFilterChange?.(filter)}
							className={`
								flex-1 py-1.5 text-sm rounded-full
								${activeFilter === filter
									? 'bg-brand-accent text-brand-primary font-medium'
									: 'text-brand-primary/70 hover:bg-brand-accent/70'
								}
							`}
							style={activeFilter !== filter ? { backgroundColor: bg } : undefined}
						>
							{filter}
						</button>
					))}
				</div>

				{/* Chart with hover tooltip - fills remaining space */}
				{chartData.length > 0 ? (
					<div className="flex-1 min-h-0 flex flex-col overflow-hidden">
						{/* Main chart row: Y-axis + Chart */}
						<div className="flex-1 flex min-h-0 min-w-0">
							{/* Y-axis labels outside the colored area */}
							<div className="flex flex-col justify-between text-xs pr-2 py-2 flex-shrink-0" style={{ color: primary }}>
								<span>60</span>
								<span>40</span>
								<span>20</span>
								<span>0</span>
							</div>
							{/* Chart area with colored background */}
							<div className="flex-1 min-w-0 rounded-lg overflow-hidden" style={{ backgroundColor: bg }}>
								<ChartContainer config={chartConfig} className="h-full w-full">
									<AreaChart data={chartData} margin={{ top: 15, right: 15, bottom: 5, left: 15 }}>
										<defs>
											<linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
												<stop offset="5%" stopColor={primary} stopOpacity={0.15} />
												<stop offset="95%" stopColor={primary} stopOpacity={0} />
											</linearGradient>
											<linearGradient id="colorEmployee" x1="0" y1="0" x2="0" y2="1">
												<stop offset="5%" stopColor={accent} stopOpacity={0.3} />
												<stop offset="95%" stopColor={accent} stopOpacity={0} />
											</linearGradient>
										</defs>
										<CartesianGrid
											horizontal={true}
											vertical={false}
											stroke={accent}
											strokeOpacity={0.8}
										/>
										<XAxis
											dataKey="date"
											hide={true}
										/>
										<YAxis
											hide={true}
											domain={[0, 80]}
											ticks={[0, 20, 40, 60]}
										/>
										<ChartTooltip content={<CustomTooltip memberLabel={brand.memberLabel} />} />
										<Area
											type="monotone"
											dataKey="customers_served"
											stroke={primary}
											fillOpacity={1}
											fill="url(#colorTotal)"
											strokeWidth={2}
											dot={{ r: 4, fill: bg, stroke: primary, strokeWidth: 2 }}
											activeDot={{ r: 5, fill: primary, stroke: bg, strokeWidth: 2 }}
										/>
										<Area
											type="monotone"
											dataKey="new_members_count"
											stroke={accent}
											fillOpacity={1}
											fill="url(#colorEmployee)"
											strokeWidth={2}
											dot={{ r: 4, fill: bg, stroke: accent, strokeWidth: 2 }}
											activeDot={{ r: 5, fill: accent, stroke: bg, strokeWidth: 2 }}
										/>
									</AreaChart>
								</ChartContainer>
							</div>
						</div>
						{/* X-axis labels outside the colored area */}
						<div className="flex justify-between text-xs pt-2 pl-6" style={{ color: primary }}>
							{chartData.map((d, i) => (
								<span key={i}>{d.date}</span>
							))}
						</div>
					</div>
				) : (
					<div className="flex-1 flex items-center justify-center text-muted-foreground text-sm rounded-lg" style={{ backgroundColor: bg }}>
						No data available
					</div>
				)}
		</CardContent>

		{/* View All Sheet */}
		<Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
			<SheetContent className="w-[400px] sm:w-[480px] flex flex-col p-0">
				<SheetHeader className="px-6 pt-6 pb-4">
					<SheetTitle className="text-xl text-brand-dark">
						Loyalty Members Gained
					</SheetTitle>
					<SheetDescription>
						Showing {stats.length} day{stats.length !== 1 ? 's' : ''} of data
					</SheetDescription>
				</SheetHeader>

				{/* Summary Cards */}
				<div className="px-6 pb-4 grid grid-cols-3 gap-3">
					<div className="rounded-xl bg-brand-accent/30 p-3 text-center">
						<p className="text-2xl font-semibold text-brand-primary">{totalNewMembers}</p>
						<p className="text-[11px] text-brand-primary/70 mt-0.5">New Members</p>
					</div>
					<div className="rounded-xl bg-brand-accent/30 p-3 text-center">
						<p className="text-2xl font-semibold text-brand-primary">{totalCustomersServed}</p>
						<p className="text-[11px] text-brand-primary/70 mt-0.5">Customers Served</p>
					</div>
					<div className="rounded-xl bg-brand-accent/30 p-3 text-center">
						<p className="text-2xl font-semibold text-brand-primary">{conversionRate}%</p>
						<p className="text-[11px] text-brand-primary/70 mt-0.5">Conversion Rate</p>
					</div>
				</div>

				{/* Daily Breakdown */}
				<ScrollArea className="flex-1 px-6 pb-6">
					<div className="space-y-2">
						{[...stats].reverse().map((stat, idx) => {
							const prevStat = [...stats].reverse()[idx + 1]
							const membersDelta = prevStat
								? stat.new_members_count - prevStat.new_members_count
								: 0
							return (
								<div
									key={stat.date}
									className="flex items-center gap-3 rounded-xl border border-brand-accent/60 bg-white p-3"
								>
									<div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-accent/40 flex-shrink-0">
										<Users className="h-5 w-5 text-brand-primary" />
									</div>
									<div className="flex-1 min-w-0">
										<p className="text-sm font-medium text-brand-dark">
											{new Date(stat.date).toLocaleDateString('en-US', {
												weekday: 'short',
												day: 'numeric',
												month: 'short',
											})}
										</p>
										<p className="text-xs text-brand-dark/60">
											{stat.customers_served} customers &middot; {stat.new_members_count} new member{stat.new_members_count !== 1 ? 's' : ''}
										</p>
									</div>
									{membersDelta !== 0 && (
										<div className={`flex items-center gap-0.5 text-xs font-medium ${membersDelta > 0 ? 'text-green-600' : 'text-red-500'}`}>
											{membersDelta > 0 ? (
												<TrendingUp className="h-3.5 w-3.5" />
											) : (
												<TrendingDown className="h-3.5 w-3.5" />
											)}
											<span>{membersDelta > 0 ? '+' : ''}{membersDelta}</span>
										</div>
									)}
								</div>
							)
						})}
					</div>
				</ScrollArea>
			</SheetContent>
		</Sheet>
	</Card>
	)
}

export default LoyaltyChartCard
