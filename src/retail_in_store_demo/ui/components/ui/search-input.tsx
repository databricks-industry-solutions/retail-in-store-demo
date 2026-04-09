import { Input } from '@/components/ui/input'
import { forwardRef } from 'react'

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	/** Show the search icon on the left */
	showIcon?: boolean
}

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
 * Unified search input component with brand styling.
 * Used across the app header, product lookup, and wellbeing advisor.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
	({ className = '', showIcon = true, ...props }, ref) => {
		return (
			<div className="relative w-full flex items-center">
				{showIcon && (
					<FilledSearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 text-brand-accent" />
				)}
				<Input
					ref={ref}
					type="text"
					className={`
						${showIcon ? 'pl-12' : ''} 
						border-brand-accent 
						text-brand-dark 
						placeholder:text-brand-mid/60 
						rounded-lg
						bg-white
						focus-visible:ring-brand-primary/30
						${className}
					`}
					{...props}
				/>
			</div>
		)
	}
)

SearchInput.displayName = 'SearchInput'

export default SearchInput
