import { Button } from '@/components/ui/button'
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import type { GenieQueryOut } from '@/lib/api'
import { useSendGenieFeedback } from '@/lib/api'
import {
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Code2,
	Sparkles,
	TableIcon,
	ThumbsDown,
	ThumbsUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import Markdown from 'react-markdown'
import {
	Bar,
	BarChart,
	CartesianGrid,
	Line,
	LineChart,
	XAxis,
	YAxis,
} from 'recharts'

const PAGE_SIZE = 10

const CHART_PALETTE = [
	'var(--color-brand-primary)',
	'var(--color-brand-mid)',
	'var(--color-brand-accent)',
	'hsl(30 45% 40%)',
	'hsl(20 55% 55%)',
]

interface GenieMessageProps {
	data: GenieQueryOut
	onFollowUp?: (question: string) => void
}

type ChartType = 'bar' | 'line' | null

interface ChartSpec {
	type: ChartType
	labelCol: number
	valueCols: number[]
	chartData: Record<string, unknown>[]
	config: ChartConfig
}

const DATE_PATTERNS = [
	/^\d{4}-\d{2}-\d{2}/,
	/^\d{1,2}\/\d{1,2}\/\d{2,4}/,
	/^\d{4}$/,
	/^\d{4}-\d{2}$/,
]

function isDateLike(value: string): boolean {
	return DATE_PATTERNS.some((p) => p.test(value))
}

function isNumeric(value: string | null): boolean {
	if (!value) return false
	return !isNaN(Number(value)) && value.trim() !== ''
}

function formatDateLabel(raw: string): string {
	const d = new Date(raw)
	if (isNaN(d.getTime())) return raw

	if (/^\d{4}$/.test(raw)) return raw
	if (/^\d{4}-\d{2}$/.test(raw)) {
		return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
	}
	return d.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	})
}

function detectChart(
	columns: string[],
	rows: (string | null)[][],
): ChartSpec | null {
	if (columns.length < 2 || rows.length < 2 || rows.length > 50) return null

	const numericFlags = columns.map((_, ci) =>
		rows.every((r) => r[ci] === null || isNumeric(r[ci])),
	)

	const stringCols = columns
		.map((_, i) => i)
		.filter((i) => !numericFlags[i])
	const numCols = columns
		.map((_, i) => i)
		.filter((i) => numericFlags[i])

	if (stringCols.length !== 1 || numCols.length < 1) return null

	const labelCol = stringCols[0]
	const firstLabel = rows[0]?.[labelCol] ?? ''
	const isTime =
		isDateLike(firstLabel) ||
		/year|month|date|day|week|quarter|period/i.test(columns[labelCol])
	const chartType: ChartType = isTime ? 'line' : 'bar'

	const config: ChartConfig = {}
	numCols.forEach((ci, i) => {
		config[columns[ci]] = {
			label: columns[ci],
			color: CHART_PALETTE[i % CHART_PALETTE.length],
		}
	})

	const chartData = rows.map((row) => {
		const rawLabel = row[labelCol] ?? ''
		const entry: Record<string, unknown> = {
			label: isTime ? formatDateLabel(rawLabel) : rawLabel,
		}
		numCols.forEach((ci) => {
			entry[columns[ci]] = row[ci] !== null ? Number(row[ci]) : 0
		})
		return entry
	})

	return { type: chartType, labelCol, valueCols: numCols, chartData, config }
}

type FeedbackState = 'POSITIVE' | 'NEGATIVE' | null

export function GenieMessage({ data, onFollowUp }: GenieMessageProps) {
	const [sqlOpen, setSqlOpen] = useState(false)
	const [page, setPage] = useState(0)
	const [feedback, setFeedback] = useState<FeedbackState>(null)

	const feedbackMutation = useSendGenieFeedback()

	const hasTable = data.columns && data.rows && data.rows.length > 0
	const totalRows = data.rows?.length ?? 0
	const totalPages = Math.ceil(totalRows / PAGE_SIZE)
	const pagedRows = data.rows?.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

	const chart = useMemo(() => {
		if (!data.columns || !data.rows) return null
		return detectChart(data.columns, data.rows)
	}, [data.columns, data.rows])

	const canFeedback = data.conversation_id && data.message_id

	function handleFeedback(rating: 'POSITIVE' | 'NEGATIVE') {
		if (!data.conversation_id || !data.message_id) return
		const newRating = feedback === rating ? null : rating
		setFeedback(newRating)
		feedbackMutation.mutate({
			conversation_id: data.conversation_id,
			message_id: data.message_id,
			rating: newRating ?? 'NONE',
		})
	}

	return (
		<div className="space-y-3">
			{data.sql_description && (
				<p className="text-sm text-muted-foreground italic">
					{data.sql_description}
				</p>
			)}

			{data.text_response && (
				<div className="prose max-w-none text-sm text-brand-dark leading-relaxed [&_p]:my-1 [&_p]:text-sm [&_strong]:text-brand-dark [&_ul]:my-1 [&_ul]:text-sm [&_ol]:my-1 [&_ol]:text-sm [&_li]:text-sm">
					<Markdown>{data.text_response}</Markdown>
				</div>
			)}

			{hasTable && (
				<div className="rounded-lg border border-border overflow-hidden">
					<div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-b border-border">
						<TableIcon className="h-3.5 w-3.5 text-muted-foreground" />
						<span className="text-xs font-medium text-muted-foreground">
							{totalRows} row{totalRows !== 1 ? 's' : ''}
						</span>
					</div>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow className="bg-muted/20">
									{data.columns!.map((col) => (
										<TableHead
											key={col}
											className="text-xs font-semibold whitespace-nowrap"
										>
											{col}
										</TableHead>
									))}
								</TableRow>
							</TableHeader>
							<TableBody>
								{pagedRows!.map((row, ri) => (
									<TableRow key={ri}>
										{row.map((cell, ci) => (
											<TableCell
												key={ci}
												className="text-xs whitespace-nowrap max-w-[200px] truncate"
												title={cell ?? ''}
											>
												{cell ?? '—'}
											</TableCell>
										))}
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
					{totalPages > 1 && (
						<div className="flex items-center justify-between px-3 py-2 border-t border-border bg-muted/20">
							<span className="text-xs text-muted-foreground">
								Page {page + 1} of {totalPages}
							</span>
							<div className="flex gap-1">
								<Button
									variant="ghost"
									size="icon"
									className="h-6 w-6"
									disabled={page === 0}
									onClick={() => setPage((p) => p - 1)}
								>
									<ChevronLeft className="h-3.5 w-3.5" />
								</Button>
								<Button
									variant="ghost"
									size="icon"
									className="h-6 w-6"
									disabled={page >= totalPages - 1}
									onClick={() => setPage((p) => p + 1)}
								>
									<ChevronRight className="h-3.5 w-3.5" />
								</Button>
							</div>
						</div>
					)}
				</div>
			)}

			{chart && (
				<div className="rounded-lg border border-border overflow-hidden">
					<div className="px-3 py-2 bg-muted/30 border-b border-border">
						<span className="text-xs font-medium text-muted-foreground">
							{data.columns![chart.labelCol]} by{' '}
							{chart.valueCols.map((ci) => data.columns![ci]).join(', ')}
						</span>
					</div>
					<div className="p-3">
						<ChartContainer config={chart.config} className="h-[220px] w-full">
							{chart.type === 'bar' ? (
								<BarChart data={chart.chartData} accessibilityLayer>
									<CartesianGrid vertical={false} strokeDasharray="3 3" />
									<XAxis
										dataKey="label"
										tickLine={false}
										axisLine={false}
										fontSize={11}
										tickFormatter={(v: string) =>
											v.length > 14 ? `${v.slice(0, 14)}...` : v
										}
									/>
									<YAxis
										tickLine={false}
										axisLine={false}
										fontSize={11}
										width={45}
									/>
									<ChartTooltip content={<ChartTooltipContent />} />
									{chart.valueCols.map((ci) => (
										<Bar
											key={data.columns![ci]}
											dataKey={data.columns![ci]}
											fill={chart.config[data.columns![ci]].color}
											radius={[4, 4, 0, 0]}
										/>
									))}
								</BarChart>
							) : (
								<LineChart data={chart.chartData} accessibilityLayer>
									<CartesianGrid vertical={false} strokeDasharray="3 3" />
									<XAxis
										dataKey="label"
										tickLine={false}
										axisLine={false}
										fontSize={11}
										interval="preserveStartEnd"
									/>
									<YAxis
										tickLine={false}
										axisLine={false}
										fontSize={11}
										width={45}
										allowDecimals={false}
									/>
									<ChartTooltip content={<ChartTooltipContent />} />
									{chart.valueCols.map((ci) => (
										<Line
											key={data.columns![ci]}
											dataKey={data.columns![ci]}
											stroke={chart.config[data.columns![ci]].color}
											strokeWidth={2.5}
											dot={{ r: 4, fill: chart.config[data.columns![ci]].color }}
											activeDot={{ r: 6 }}
											type="monotone"
										/>
									))}
								</LineChart>
							)}
						</ChartContainer>
					</div>
				</div>
			)}

			{data.sql_query && (
				<Collapsible open={sqlOpen} onOpenChange={setSqlOpen}>
					<CollapsibleTrigger asChild>
						<button
							type="button"
							className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-brand-dark transition-colors cursor-pointer"
						>
							<Code2 className="h-3.5 w-3.5" />
							<span>{sqlOpen ? 'Hide' : 'Show'} SQL</span>
							<ChevronDown
								className={`h-3 w-3 transition-transform ${sqlOpen ? 'rotate-180' : ''}`}
							/>
						</button>
					</CollapsibleTrigger>
					<CollapsibleContent>
						<pre className="mt-2 rounded-lg bg-slate-900 p-3 overflow-x-auto">
							<code className="text-xs text-slate-100 font-mono whitespace-pre">
								{data.sql_query}
							</code>
						</pre>
					</CollapsibleContent>
				</Collapsible>
			)}

			{canFeedback && (
				<div className="flex items-center gap-1 pt-0.5">
					<span className="text-xs text-muted-foreground mr-1">
						Is this useful?
					</span>
					<button
						type="button"
						onClick={() => handleFeedback('POSITIVE')}
						className={`p-1 rounded transition-colors cursor-pointer ${
							feedback === 'POSITIVE'
								? 'text-brand-primary bg-brand-surface'
								: 'text-muted-foreground hover:text-brand-primary hover:bg-brand-surface/50'
						}`}
						aria-label="Thumbs up"
					>
						<ThumbsUp className="h-3.5 w-3.5" />
					</button>
					<button
						type="button"
						onClick={() => handleFeedback('NEGATIVE')}
						className={`p-1 rounded transition-colors cursor-pointer ${
							feedback === 'NEGATIVE'
								? 'text-red-600 bg-red-50'
								: 'text-muted-foreground hover:text-red-600 hover:bg-red-50'
						}`}
						aria-label="Thumbs down"
					>
						<ThumbsDown className="h-3.5 w-3.5" />
					</button>
				</div>
			)}

			{data.follow_up_question && onFollowUp && (
				<button
					type="button"
					onClick={() => onFollowUp(data.follow_up_question!)}
					className="flex items-center gap-2 px-3 py-2 text-xs rounded-full border border-brand-accent bg-brand-surface/50 text-brand-dark hover:bg-brand-accent/30 transition-colors cursor-pointer"
				>
					<Sparkles className="h-3.5 w-3.5 text-brand-primary" />
					{data.follow_up_question}
				</button>
			)}

			{data.status === 'ERROR' && data.error && (
				<div className="text-sm text-red-600 bg-red-50 rounded-lg p-3 border border-red-200">
					{data.error}
				</div>
			)}
		</div>
	)
}
