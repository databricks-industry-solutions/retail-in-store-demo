import { Mail, Phone, ShoppingBag, Smartphone, Store, type LucideIcon } from 'lucide-react'

interface Activity {
	id: string
	activity_type: string
	created_at: string
}

interface ActivityTimelineProps {
	activities?: Activity[]
}

const ALL_ACTIVITY_TYPES: { type: string; Icon: LucideIcon; label: string }[] = [
	{ type: 'visit', Icon: Store, label: 'Store Visit' },
	{ type: 'purchase', Icon: ShoppingBag, label: 'Purchase' },
	{ type: 'email', Icon: Mail, label: 'Email' },
	{ type: 'app_open', Icon: Smartphone, label: 'App Open' },
	{ type: 'call', Icon: Phone, label: 'Call' },
]

export function ActivityTimeline({ activities = [] }: ActivityTimelineProps) {
	// Count activities by type
	const activityCounts = activities.reduce<Record<string, number>>((acc, activity) => {
		acc[activity.activity_type] = (acc[activity.activity_type] || 0) + 1
		return acc
	}, {})

	// Determine the most recent activity type
	const mostRecentType = activities.length > 0
		? [...activities].sort(
				(a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
			)[0].activity_type
		: null

	return (
		<div>
			<h3 className="text-lg font-normal mb-2">Activity</h3>
			<div className="relative flex items-center justify-between">
				{/* Continuous connecting line behind circles */}
				<div className="absolute top-1/2 left-[22px] right-[22px] h-0.5 bg-brand-accent -translate-y-1/2" />

				{ALL_ACTIVITY_TYPES.map((activityType) => {
					const count = activityCounts[activityType.type] || 0
					const hasActivity = count > 0
					const isMostRecent = activityType.type === mostRecentType
					const { Icon } = activityType

					let circleClass = 'bg-muted text-muted-foreground'
					if (isMostRecent) {
						circleClass = 'bg-brand-subtle text-white'
					} else if (hasActivity) {
						circleClass = 'bg-brand-primary text-brand-light'
					}

					return (
						<div
							key={activityType.type}
							className={`
								relative z-10 flex items-center justify-center w-11 h-11 rounded-full
								${circleClass}
							`}
							title={`${activityType.label}: ${count} activities`}
						>
							<Icon className="h-5 w-5" />
							{count > 1 && (
								<span className="absolute -top-1 -right-1 bg-brand-mid text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
									{count}
								</span>
							)}
						</div>
					)
				})}
			</div>
		</div>
	)
}

export default ActivityTimeline
