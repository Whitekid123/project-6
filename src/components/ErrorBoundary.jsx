import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('ErrorBoundary caught:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[300px] p-8 text-center">
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-8 max-w-md w-full">
                        <AlertTriangle className="mx-auto mb-4 text-red-500" size={48} />
                        <h2 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">
                            Something went wrong
                        </h2>
                        <p className="text-sm text-red-600 dark:text-red-300 mb-6 font-mono break-all">
                            {this.state.error?.message || 'An unexpected error occurred.'}
                        </p>
                        <button
                            onClick={() => this.setState({ hasError: false, error: null })}
                            className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                        >
                            <RefreshCw size={16} /> Try Again
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
