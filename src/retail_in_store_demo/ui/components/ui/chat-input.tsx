import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Send } from 'lucide-react'
import { forwardRef } from 'react'

interface ChatInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onSubmit'> {
	/** Show the send button */
	showSendButton?: boolean
	/** Callback when send button is clicked or Enter is pressed */
	onSend?: () => void
	/** Disable the send button */
	disabled?: boolean
}

/**
 * Chat-style input component with send button.
 * Used for Genie queries and chat interfaces.
 */
export const ChatInput = forwardRef<HTMLInputElement, ChatInputProps>(
	({ className = '', showSendButton = true, onSend, disabled = false, onKeyDown, ...props }, ref) => {
		const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === 'Enter' && !e.shiftKey && !disabled && onSend) {
				e.preventDefault()
				onSend()
			}
			onKeyDown?.(e)
		}

		const handleSend = () => {
			if (!disabled && onSend) {
				onSend()
			}
		}

		return (
			<div className="relative w-full flex items-center">
				<Input
					ref={ref}
					type="text"
					className={`
						border-brand-accent 
						text-brand-dark 
						placeholder:text-brand-mid/60 
						rounded-lg
						bg-white
						focus-visible:ring-brand-primary/30
						pr-11
						${className}
					`}
					onKeyDown={handleKeyDown}
					disabled={disabled}
					{...props}
				/>
				{showSendButton && (
					<Button
						type="button"
						onClick={handleSend}
						disabled={disabled || !props.value || String(props.value).trim() === ''}
						className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 p-0 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-md flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-sm z-10"
						aria-label="Send message"
					>
						<Send className="h-4 w-4" />
					</Button>
				)}
			</div>
		)
	}
)

ChatInput.displayName = 'ChatInput'

export default ChatInput
