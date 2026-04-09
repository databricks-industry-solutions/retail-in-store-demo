import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { createCustomer, searchCustomers } from '@/lib/api'
import { cardTitleClass } from '@/lib/utils'
import { useNavigate } from '@tanstack/react-router'
import { Check, Loader2, QrCode, ScanLine, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

/**
 * Magnifying glass icon with filled lens (cream background inside).
 */
function FilledSearchIcon({ className = '' }: { className?: string }) {
	return (
		<svg
			className={className}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			{/* Filled circle (lens) with cream color */}
			<circle cx="10" cy="10" r="6" className="fill-brand-surface" />
			{/* Outer ring of magnifying glass */}
			<circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
			{/* Handle - shorter */}
			<line x1="14.5" y1="14.5" x2="18" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		</svg>
	)
}

/**
 * Detect if query looks like a postcode (contains numbers).
 */
function parseSearchQuery(query: string): { name: string; postcode: string } {
	const trimmed = query.trim()
	// If query contains numbers, treat it as a postcode search
	if (/\d/.test(trimmed)) {
		return { name: '', postcode: trimmed }
	}
	// Otherwise treat as name search
	return { name: trimmed, postcode: '' }
}

interface CustomerSearchResult {
	id: string
	first_name: string
	last_name: string
	city: string
	postcode: string
	avatar_url: string | null
	loyalty_tier: string
	loyalty_points: number
}

interface FindCustomerCardProps {
	onCustomerSelect?: (customerId: string) => void
	searchResults?: CustomerSearchResult[]
	onSearch?: (name: string, postcode: string) => void
	isLoading?: boolean
}

export function FindCustomerCard({
	onCustomerSelect,
	searchResults = [],
	onSearch,
	isLoading = false,
}: FindCustomerCardProps) {
	const [query, setQuery] = useState('')
	const [isDropdownOpen, setIsDropdownOpen] = useState(false)
	const [newCustomerOpen, setNewCustomerOpen] = useState(false)
	const [scanState, setScanState] = useState<'idle' | 'scanning' | 'found'>('idle')
	const [scanCustomerName, setScanCustomerName] = useState('')
	const navigate = useNavigate()

	const handleScanQr = useCallback(async () => {
		setScanState('scanning')
		try {
			const { data: customers } = await searchCustomers()
			// Simulate scanning delay
			await new Promise((r) => setTimeout(r, 1800))
			if (customers.length === 0) {
				setScanState('idle')
				return
			}
			const picked = customers[Math.floor(Math.random() * customers.length)]
			setScanCustomerName(`${picked.first_name} ${picked.last_name}`)
			setScanState('found')
			// Brief pause to show the "found" state, then navigate
			await new Promise((r) => setTimeout(r, 1000))
			setScanState('idle')
			if (onCustomerSelect) {
				onCustomerSelect(picked.id)
			} else {
				navigate({ to: '/customers/$customerId', params: { customerId: picked.id } })
			}
		} catch {
			setScanState('idle')
		}
	}, [onCustomerSelect, navigate])

	// Debounced live search - triggers on any input change
	useEffect(() => {
		if (!isDropdownOpen) return
		
		const timer = setTimeout(() => {
			const { name, postcode } = parseSearchQuery(query)
			onSearch?.(name, postcode)
		}, 300)
		return () => clearTimeout(timer)
	}, [query, onSearch, isDropdownOpen])

	const handleFocus = () => {
		setIsDropdownOpen(true)
		// Immediately trigger search to show all customers
		onSearch?.('', '')
	}

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = e.target.value
		setQuery(newValue)
		// Immediate search on change
		const { name, postcode } = parseSearchQuery(newValue)
		onSearch?.(name, postcode)
	}

	const handleBlur = (e: React.FocusEvent) => {
		const relatedTarget = e.relatedTarget as HTMLElement
		if (!relatedTarget?.closest('.customer-search-container')) {
			setIsDropdownOpen(false)
		}
	}

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Escape') {
			setIsDropdownOpen(false)
		}
	}

	const handleCustomerClick = (customerId: string) => {
		setIsDropdownOpen(false)
		if (onCustomerSelect) {
			onCustomerSelect(customerId)
		} else {
			navigate({ to: '/customers/$customerId', params: { customerId } })
		}
	}

	const handleNewCustomerCreated = (customerId: string) => {
		setNewCustomerOpen(false)
		// Navigate to the newly created customer
		if (onCustomerSelect) {
			onCustomerSelect(customerId)
		} else {
			navigate({ to: '/customers/$customerId', params: { customerId } })
		}
	}

	return (
		<>
			<Card className="bg-brand-primary text-brand-light h-full flex flex-col">
				<CardHeader className="pb-4 pt-6 px-6 flex-shrink-0">
					<CardTitle className={cardTitleClass}>Find a Customer</CardTitle>
				</CardHeader>
				<CardContent className="pb-5 px-6 flex-1 flex flex-col customer-search-container">
					{/* Single search bar with absolutely positioned dropdown */}
					<div className="relative z-10 flex-shrink-0">
						<div className="relative flex items-center">
							<FilledSearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 text-brand-accent" />
							<Input
								type="text"
								placeholder="Search by name or postcode..."
								value={query}
								onChange={handleInputChange}
								onFocus={handleFocus}
								onBlur={handleBlur}
								onKeyDown={handleKeyDown}
								className="pl-12 bg-white text-brand-dark border-brand-accent placeholder:text-brand-mid/60 rounded-lg"
							/>
						</div>

						{/* Search Results Dropdown - absolutely positioned */}
						{isDropdownOpen && (
							<div className="absolute left-0 right-0 mt-2 bg-white border border-brand-accent rounded-lg shadow-lg overflow-hidden min-h-[40px]">
								<ScrollArea className="h-[120px]">
									{searchResults.length > 0 ? (
										searchResults.map((customer) => (
											<button
												key={customer.id}
												onClick={() => handleCustomerClick(customer.id)}
												className="w-full text-left px-3 py-2 text-sm text-brand-dark hover:bg-brand-accent/30 transition-colors"
											>
												{customer.first_name} {customer.last_name} - {customer.postcode}
											</button>
										))
									) : (
										<div className="text-sm text-muted-foreground text-center py-2">
											{isLoading ? 'Loading...' : 'No customers found'}
										</div>
									)}
								</ScrollArea>
							</div>
						)}
					</div>

					{/* Action buttons - centered vertically in remaining space */}
					<div className="flex-1 flex items-center justify-center pt-4">
						<div className="flex gap-8 w-full min-w-0">
							<button
								className="flex-1 min-w-0 bg-brand-accent text-brand-primary hover:bg-brand-surface rounded-xl flex flex-col items-center justify-center gap-2 py-6 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
								onClick={handleScanQr}
								disabled={scanState !== 'idle'}
							>
								<QrCode className="h-10 w-10" />
								<span className="text-sm font-medium">Scan QR Code</span>
							</button>
							<button
								className="flex-1 min-w-0 bg-brand-accent text-brand-primary hover:bg-brand-surface rounded-xl flex flex-col items-center justify-center gap-2 py-6 transition-colors cursor-pointer"
								onClick={() => setNewCustomerOpen(true)}
							>
								<UserPlus className="h-10 w-10" />
								<span className="text-sm font-medium">New Customer</span>
							</button>
						</div>
					</div>
				</CardContent>
			</Card>

			<NewCustomerDialog
				open={newCustomerOpen}
				onOpenChange={setNewCustomerOpen}
				onCreated={handleNewCustomerCreated}
			/>

			{/* QR Scan overlay */}
			{scanState !== 'idle' && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
					<div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-5 shadow-2xl w-[300px]">
						{scanState === 'scanning' ? (
							<>
								<div className="relative w-40 h-40 rounded-xl border-2 border-brand-accent flex items-center justify-center overflow-hidden bg-brand-surface/30">
									<QrCode className="h-20 w-20 text-brand-primary/20" />
									<div className="absolute inset-x-0 h-0.5 bg-brand-mid animate-scan-line" />
								</div>
								<div className="flex items-center gap-2 text-brand-dark">
									<ScanLine className="h-4 w-4 text-brand-mid animate-pulse" />
									<span className="text-sm font-medium">Scanning...</span>
								</div>
							</>
						) : (
							<>
								<div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
									<Check className="h-8 w-8 text-green-600" />
								</div>
								<div className="text-center">
									<p className="text-sm text-brand-mid/70">Customer found</p>
									<p className="text-lg font-semibold text-brand-dark mt-1">{scanCustomerName}</p>
								</div>
							</>
						)}
					</div>
				</div>
			)}
		</>
	)
}

interface NewCustomerDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	onCreated: (customerId: string) => void
}

function NewCustomerDialog({ open, onOpenChange, onCreated }: NewCustomerDialogProps) {
	const [firstName, setFirstName] = useState('')
	const [lastName, setLastName] = useState('')
	const [city, setCity] = useState('')
	const [postcode, setPostcode] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const isValid = firstName.trim() && lastName.trim() && city.trim() && postcode.trim()

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!isValid) return

		setSubmitting(true)
		setError(null)
		try {
			const { data } = await createCustomer({
				first_name: firstName.trim(),
				last_name: lastName.trim(),
				city: city.trim(),
				postcode: postcode.trim(),
			})
			// Reset form
			setFirstName('')
			setLastName('')
			setCity('')
			setPostcode('')
			onCreated(data.id)
		} catch {
			setError('Failed to create customer. Please try again.')
		} finally {
			setSubmitting(false)
		}
	}

	const handleOpenChange = (value: boolean) => {
		if (!value) {
			// Reset form on close
			setFirstName('')
			setLastName('')
			setCity('')
			setPostcode('')
			setError(null)
		}
		onOpenChange(value)
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-md bg-white p-0 overflow-hidden rounded-2xl border-brand-accent/50">
				<DialogHeader className="px-6 pt-6 pb-2">
					<DialogTitle className="text-lg font-semibold text-brand-dark flex items-center gap-2">
						<UserPlus className="h-5 w-5 text-brand-mid" />
						New Customer
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="px-6 pb-6 flex flex-col gap-4">
					<div className="grid grid-cols-2 gap-3">
						<div className="flex flex-col gap-1.5">
							<label htmlFor="nc-first-name" className="text-xs font-medium text-brand-dark/70">
								First name *
							</label>
							<Input
								id="nc-first-name"
								placeholder="e.g. Marije"
								value={firstName}
								onChange={(e) => setFirstName(e.target.value)}
								className="border-brand-accent focus-visible:ring-brand-mid"
								autoFocus
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<label htmlFor="nc-last-name" className="text-xs font-medium text-brand-dark/70">
								Last name *
							</label>
							<Input
								id="nc-last-name"
								placeholder="e.g. De Bruin"
								value={lastName}
								onChange={(e) => setLastName(e.target.value)}
								className="border-brand-accent focus-visible:ring-brand-mid"
							/>
						</div>
					</div>

					<div className="flex flex-col gap-1.5">
						<label htmlFor="nc-city" className="text-xs font-medium text-brand-dark/70">
							City *
						</label>
						<Input
							id="nc-city"
							placeholder="e.g. Amsterdam"
							value={city}
							onChange={(e) => setCity(e.target.value)}
							className="border-brand-accent focus-visible:ring-brand-mid"
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label htmlFor="nc-postcode" className="text-xs font-medium text-brand-dark/70">
							Postcode *
						</label>
						<Input
							id="nc-postcode"
							placeholder="e.g. 1012 AB"
							value={postcode}
							onChange={(e) => setPostcode(e.target.value)}
							className="border-brand-accent focus-visible:ring-brand-mid"
						/>
					</div>

					{error && (
						<p className="text-sm text-red-500">{error}</p>
					)}

					<div className="border-t border-brand-accent/50 pt-4 flex gap-3">
						<Button
							type="button"
							variant="outline"
							className="flex-1 border-brand-accent text-brand-primary hover:bg-brand-accent/30 cursor-pointer"
							onClick={() => handleOpenChange(false)}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={!isValid || submitting}
							className="flex-1 bg-brand-primary text-white hover:bg-brand-primary/90 cursor-pointer disabled:opacity-50"
						>
							{submitting ? (
								<>
									<Loader2 className="h-4 w-4 mr-2 animate-spin" />
									Creating...
								</>
							) : (
								'Create Customer'
							)}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default FindCustomerCard
