import { Component } from 'react'
import { IconAlert } from './Icons.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Still surface it in the console so it shows up in dev tools / bug reports
    console.error('Codify crashed:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white px-6">
          <div className="max-w-md text-center">
            <p className="mb-3 flex justify-center"><IconAlert className="w-10 h-10" /></p>
            <h1 className="text-lg font-semibold mb-2">Something went wrong</h1>
            <p className="text-sm text-neutral-400 mb-5">
              This page hit an unexpected error instead of loading. Refreshing usually fixes it.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition"
            >
              Refresh
            </button>
            {this.state.error && (
              <p className="mt-4 text-[11px] text-neutral-600 font-mono break-words">{String(this.state.error.message || this.state.error)}</p>
            )}
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
