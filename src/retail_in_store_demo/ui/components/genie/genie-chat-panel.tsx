import { ChatInput } from '@/components/ui/chat-input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import type { GenieQueryOut } from '@/lib/api'
import { Loader2, SquarePen, Sparkles, User } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { GenieMessage } from './genie-message'

export type ChatMessage =
	| { role: 'user'; content: string }
	| { role: 'assistant'; content: GenieQueryOut }

interface GenieChatPanelProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	messages: ChatMessage[]
	isPending: boolean
	setupMessage: string | null
	onSend: (query: string) => void
	onNewChat?: () => void
}

export function GenieChatPanel({
	open,
	onOpenChange,
	messages,
	isPending,
	setupMessage,
	onSend,
	onNewChat,
}: GenieChatPanelProps) {
	const [input, setInput] = useState('')
	const scrollRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight
		}
	}, [messages, isPending])

	const handleSend = useCallback(() => {
		const trimmed = input.trim()
		if (!trimmed || isPending) return
		onSend(trimmed)
		setInput('')
	}, [input, isPending, onSend])

	const handleFollowUp = useCallback(
		(question: string) => {
			if (isPending) return
			onSend(question)
		},
		[isPending, onSend],
	)

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				side="right"
				className="w-full sm:w-[780px] sm:max-w-[780px] p-0 flex flex-col gap-0 [&>button]:top-4 [&>button]:right-4"
			>
				<SheetHeader className="px-5 py-4 border-b border-border shrink-0">
					<div className="flex items-center justify-between pr-8">
						<div className="flex items-center gap-2">
							<Sparkles className="h-5 w-5 text-brand-primary" />
							<SheetTitle className="text-lg text-brand-dark">Genie</SheetTitle>
						</div>
						{onNewChat && messages.length > 0 && (
							<button
								type="button"
								onClick={onNewChat}
								className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-muted-foreground hover:text-brand-primary hover:bg-brand-surface/60 transition-colors cursor-pointer"
								aria-label="Start new conversation"
							>
								<SquarePen className="h-3.5 w-3.5" />
								New chat
							</button>
						)}
					</div>
				</SheetHeader>

				<ScrollArea
					className="flex-1 min-h-0"
					ref={scrollRef}
				>
					<div className="flex flex-col gap-4 p-5">
						{messages.length === 0 && !isPending && (
							<div className="flex flex-col items-center justify-center py-12 text-center gap-3">
								<div className="h-12 w-12 rounded-full bg-brand-surface flex items-center justify-center">
									<Sparkles className="h-6 w-6 text-brand-primary" />
								</div>
								<p className="text-sm text-muted-foreground">
									Ask a question about your data
								</p>
							</div>
						)}

						{messages.map((msg, i) =>
							msg.role === 'user' ? (
								<div key={i} className="flex gap-3 justify-end">
									<div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-primary px-4 py-2.5">
										<p className="text-sm text-white">{msg.content}</p>
									</div>
									<div className="h-7 w-7 rounded-full bg-brand-accent flex items-center justify-center shrink-0 mt-0.5">
										<User className="h-3.5 w-3.5 text-brand-primary" />
									</div>
								</div>
							) : (
								<div key={i} className="flex gap-3">
									<div className="h-7 w-7 rounded-full bg-brand-surface flex items-center justify-center shrink-0 mt-0.5">
										<Sparkles className="h-3.5 w-3.5 text-brand-primary" />
									</div>
									<div className="max-w-[90%] min-w-0">
										<GenieMessage
											data={msg.content}
											onFollowUp={handleFollowUp}
										/>
									</div>
								</div>
							),
						)}

						{isPending && (
							<div className="flex gap-3">
								<div className="h-7 w-7 rounded-full bg-brand-surface flex items-center justify-center shrink-0 mt-0.5">
									<Sparkles className="h-3.5 w-3.5 text-brand-primary" />
								</div>
								<div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl rounded-bl-md bg-muted/50">
									<Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
									<span className="text-sm text-muted-foreground">Thinking...</span>
								</div>
							</div>
						)}
					</div>
				</ScrollArea>

				{setupMessage ? (
					<div className="px-5 py-3 border-t border-border bg-amber-50">
						<p className="text-xs text-amber-800">{setupMessage}</p>
					</div>
				) : (
					<div className="px-5 py-3 border-t border-border shrink-0">
						<ChatInput
							placeholder="Ask a follow-up..."
							className="h-9"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onSend={handleSend}
							disabled={isPending}
						/>
					</div>
				)}
			</SheetContent>
		</Sheet>
	)
}
