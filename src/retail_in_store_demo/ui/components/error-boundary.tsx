import { Component, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface Props {
	children: ReactNode
	fallback?: ReactNode
}

interface State {
	hasError: boolean
	error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props)
		this.state = { hasError: false, error: null }
	}

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error }
	}

	handleRetry = () => {
		this.setState({ hasError: false, error: null })
	}

	render() {
		if (this.state.hasError) {
			if (this.props.fallback) {
				return this.props.fallback
			}

			return (
				<Card className="h-full flex items-center justify-center">
					<CardContent className="flex flex-col items-center gap-4 py-8">
						<AlertCircle className="h-12 w-12 text-red-500" />
						<div className="text-center">
							<h3 className="text-lg font-medium text-brand-dark">
								Something went wrong
							</h3>
							<p className="text-sm text-muted-foreground mt-1">
								Unable to load data. Please try again.
							</p>
						</div>
						<Button
							onClick={this.handleRetry}
							variant="outline"
							className="gap-2"
						>
							<RefreshCw className="h-4 w-4" />
							Retry
						</Button>
					</CardContent>
				</Card>
			)
		}

		return this.props.children
	}
}
