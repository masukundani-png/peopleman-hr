import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('UI error', error, info.componentStack) }
  render() {
    if (!this.state.error) return this.props.children
    return <div className="grid min-h-screen place-items-center p-6">
      <div className="glass max-w-md p-8 text-center">
        <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
        <p className="mt-2 text-sm text-slate-400">An unexpected error occurred. Reload the page; if it persists, contact support.</p>
        <button onClick={() => window.location.reload()} className="mt-5 btn-primary">Reload</button>
      </div>
    </div>
  }
}
