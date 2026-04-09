import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getProduct } from '@/lib/api'
import { useBrand } from '@/lib/brand-context'
import { ExternalLink, Loader2 } from 'lucide-react'
import { useCallback, useState } from 'react'

export interface ProductDetail {
	id: string
	name: string
	price: number
	image_url: string | null
	category: string
	brand_name: string | null
	description: string | null
}

interface ProductDetailDialogProps {
	product: ProductDetail | null
	open: boolean
	onOpenChange: (open: boolean) => void
}

export function ProductDetailDialog({
	product,
	open,
	onOpenChange,
}: ProductDetailDialogProps) {
	const { brand } = useBrand()

	if (!product) return null

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md bg-white p-0 overflow-hidden rounded-2xl border-brand-accent/50">
				<DialogHeader className="sr-only">
					<DialogTitle>{product.name}</DialogTitle>
				</DialogHeader>

				{/* Product image */}
				<div className="bg-gradient-to-b from-brand-surface to-white px-8 pt-8 pb-4 flex items-center justify-center">
					<div className="w-48 h-48 rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-sm">
						{product.image_url ? (
							<img
								src={product.image_url}
								alt={product.name}
								className="w-full h-full object-contain p-2"
							/>
						) : (
							<span className="text-5xl">💊</span>
						)}
					</div>
				</div>

				{/* Product info */}
				<div className="px-6 pb-6 flex flex-col gap-3">
					{/* Category + Brand */}
					<div className="flex items-center gap-2 flex-wrap">
						<Badge
							variant="secondary"
							className="bg-brand-accent/40 text-brand-primary border-0 text-xs font-normal"
						>
							{product.category}
						</Badge>
						{product.brand_name && (
							<Badge
								variant="outline"
								className="border-brand-accent text-brand-mid text-xs font-normal"
							>
								{product.brand_name}
							</Badge>
						)}
					</div>

					{/* Name */}
					<h2 className="text-lg font-semibold text-brand-dark leading-snug">
						{product.name}
					</h2>

					{/* Price */}
					<p className="text-2xl font-bold text-brand-mid">
						€{product.price.toFixed(2)}
					</p>

					{/* Description */}
					{product.description && (
						<p className="text-sm text-muted-foreground leading-relaxed">
							{product.description}
						</p>
					)}

					{/* Divider */}
					<div className="border-t border-brand-accent/50 my-1" />

					{/* Store website link */}
					{brand.storeUrl && (
						<Button
							variant="outline"
							className="w-full gap-2 border-brand-accent text-brand-primary hover:bg-brand-accent/30 hover:text-brand-primary cursor-pointer"
							asChild
						>
							<a
								href={brand.storeUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								<ExternalLink className="h-4 w-4" />
								View on {new URL(brand.storeUrl).hostname}
							</a>
						</Button>
					)}
				</div>
			</DialogContent>
		</Dialog>
	)
}

/**
 * Hook that manages fetching a product by ID and displaying the detail dialog.
 * Returns the dialog state and a function to trigger fetching + opening.
 */
export function useProductDetail() {
	const [open, setOpen] = useState(false)
	const [product, setProduct] = useState<ProductDetail | null>(null)
	const [loading, setLoading] = useState(false)

	const showProduct = useCallback(async (productId: string) => {
		setLoading(true)
		try {
			const { data } = await getProduct({ product_id: productId })
			setProduct({
				id: data.id,
				name: data.name,
				price: Number(data.price),
				image_url: data.image_url,
				category: data.category,
				brand_name: data.brand_name ?? null,
				description: data.description,
			})
			setOpen(true)
		} catch {
			// silently fail
		} finally {
			setLoading(false)
		}
	}, [])

	return { open, setOpen, product, loading, showProduct }
}

/**
 * Small loading overlay shown while fetching product details.
 */
export function ProductDetailLoading({ loading }: { loading: boolean }) {
	if (!loading) return null
	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
			<div className="bg-white rounded-xl p-4 shadow-lg">
				<Loader2 className="h-6 w-6 animate-spin text-brand-mid" />
			</div>
		</div>
	)
}

export default ProductDetailDialog
