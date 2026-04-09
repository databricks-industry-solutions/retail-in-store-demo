import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useBrand } from '@/lib/brand-context'

interface PromotionalFolder {
	id: string
	name: string
	image_url: string | null
	start_date: string
	end_date: string
	is_active: boolean
}

interface CurrentFolderCardProps {
	folder?: PromotionalFolder | null
}

export function CurrentFolderCard({ folder }: CurrentFolderCardProps) {
	const { brand, theme } = useBrand()

	if (!folder) {
		return null
	}

	const { primary, dark, info } = theme.colors

	const cardContent = (
		<Card
			className="overflow-hidden text-white cursor-pointer hover:opacity-95 transition-opacity"
			style={{
				background: `linear-gradient(135deg, ${dark} 0%, ${primary} 50%, ${info} 100%)`,
			}}
		>
			<CardContent className="p-5 flex items-center">
				<div className="flex items-center justify-between w-full">
					<img
						src={brand.logoWhiteSrc}
						alt={brand.name}
						className="h-16 w-auto"
						style={{ filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.3))' }}
					/>
					<Button
						variant="outline"
						size="sm"
						className="bg-white text-brand-info hover:bg-brand-surface border-0 h-7 text-xs"
						onClick={(e) => e.stopPropagation()}
					>
						Current Folder
					</Button>
				</div>
			</CardContent>
		</Card>
	)

	if (brand.folderUrl) {
		return (
			<a
				href={brand.folderUrl}
				target="_blank"
				rel="noopener noreferrer"
				className="block"
			>
				{cardContent}
			</a>
		)
	}

	return cardContent
}

export default CurrentFolderCard
