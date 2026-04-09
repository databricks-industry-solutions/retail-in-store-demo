import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cardTitleClass } from '@/lib/utils'
import { ExternalLink } from 'lucide-react'

const LEARNING_URL = '#'

interface TrainingProgress {
	id: string
	module_id: string
	module_name: string
	module_description: string
	points_reward: number
	progress_percent: number
}

interface AdvisoryRankCardProps {
	rankLevel?: number
	points?: number
	badgesCount?: number
	trainingProgress?: TrainingProgress[]
}

const RANK_NAMES: Record<number, string> = {
	1: 'Wellbeing Starter',
	2: 'Wellbeing Beginner',
	3: 'Wellbeing Intermediate',
	4: 'Wellbeing Advanced',
	5: 'Wellbeing Expert',
}

export function AdvisoryRankCard({
	rankLevel = 2,
	points = 14125,
	badgesCount = 23,
	trainingProgress = [],
}: AdvisoryRankCardProps) {
	const rankName = RANK_NAMES[rankLevel] || 'Unknown'
	const progressPercent = (rankLevel / 5) * 100
	const activeModules = trainingProgress.filter((m) => m.progress_percent > 0 && m.progress_percent < 100)
	const recommendedModules = trainingProgress.filter((m) => m.progress_percent === 0).slice(0, 2)

	// Shared styling for section titles - same as cardTitleClass
	const sectionTitleClass = `${cardTitleClass} mb-3`
	// Item titles slightly smaller
	const itemTitleClass = "text-base font-normal"
	// Shared styling for peach circle icons - with visible border and shadow
	const circleIconClass = "w-10 h-10 rounded-full bg-brand-accent border-2 border-brand-primary/20 shadow-md flex-shrink-0"

	return (
		<Card className="h-full bg-white flex flex-col">
			<CardHeader className="pb-4 pt-6 px-6 flex-shrink-0">
				<CardTitle className={cardTitleClass}>
					Your Wellbeing Advisory Rank
				</CardTitle>
				{/* Divider - not full width */}
				<div className="border-b border-brand-accent mt-4" />
			</CardHeader>
			<CardContent className="space-y-5 pb-5 px-6 pt-2 flex-1 flex flex-col">
				{/* Rank Title and Progress */}
				<div>
					<p className={`${cardTitleClass} mb-2`}>
						Rank {rankLevel}: {rankName}
					</p>
					<Progress value={progressPercent} className="h-2 bg-brand-accent [&>div]:bg-brand-info" />
				</div>

				{/* Stat Boxes - Dark blue background */}
				<div className="grid grid-cols-3 gap-2 text-center">
					<div className="bg-brand-info rounded-lg p-3">
						<p className="text-2xl font-bold text-white">{rankLevel}</p>
						<p className="text-xs text-white/80">Rank</p>
					</div>
					<div className="bg-brand-info rounded-lg p-3">
						<p className="text-2xl font-bold text-white">
							{points.toLocaleString()}
						</p>
						<p className="text-xs text-white/80">Points</p>
					</div>
					<div className="bg-brand-info rounded-lg p-3">
						<p className="text-2xl font-bold text-white">{badgesCount}</p>
						<p className="text-xs text-white/80">Badges</p>
					</div>
				</div>

				{/* In Progress Section */}
				{activeModules.length > 0 && (
					<div>
						<h4 className={sectionTitleClass}>In Progress</h4>
						{activeModules.slice(0, 1).map((module) => (
							<a
								key={module.id}
								href={LEARNING_URL}
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
							>
								<div className={circleIconClass} />
								<div className="flex-1">
									<p className={`${itemTitleClass} flex items-center gap-1.5`}>
										{module.module_name}
										<ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
									</p>
									<div className="flex items-center gap-2 mt-1">
										<Progress
											value={module.progress_percent}
											className="h-1.5 bg-brand-accent [&>div]:bg-brand-info flex-1"
										/>
										<span className="text-xs text-muted-foreground w-8 text-right">
											{module.progress_percent}%
										</span>
									</div>
								</div>
							</a>
						))}
					</div>
				)}

				{/* Divider between sections */}
				{activeModules.length > 0 && recommendedModules.length > 0 && (
					<div className="border-b border-brand-accent" />
				)}

				{/* Recommendations Section */}
				{recommendedModules.length > 0 && (
					<div>
						<h4 className={sectionTitleClass}>Recommendations</h4>
						<div className="space-y-3">
							{recommendedModules.map((module) => (
								<a
									key={module.id}
									href={LEARNING_URL}
									target="_blank"
									rel="noopener noreferrer"
									className="flex gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
								>
									<div className={`${circleIconClass} mt-1`} />
									<div className="flex-1 min-w-0">
										<p className={`${itemTitleClass} flex items-center gap-1.5`}>
											{module.module_name}
											<ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
										</p>
										<p className="text-xs text-muted-foreground truncate">
											{module.module_description}
										</p>
										<p className="text-xs text-brand-mid mt-0.5">
											+{module.points_reward} points
										</p>
									</div>
								</a>
							))}
						</div>
					</div>
				)}

				{/* Spacer to push content up and fill remaining space */}
				<div className="flex-1" />
			</CardContent>
		</Card>
	)
}

export default AdvisoryRankCard
