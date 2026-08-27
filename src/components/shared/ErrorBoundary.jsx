import React from 'react';
import PropTypes from 'prop-types';
import { AlertCircle, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 border border-rose-100 rounded-xl bg-rose-50/20 text-center min-h-[300px] w-full">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-full mb-4 border border-rose-100/50">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-rose-950 mb-1">Something went wrong</h3>
          <p className="text-xs text-rose-600/70 max-w-sm font-medium mb-5">
            An unexpected render error occurred inside this component view: {this.state.error?.message}
          </p>
          <Button
            variant="outline"
            className="border-rose-200 text-rose-700 hover:bg-rose-50/50 hover:text-rose-800"
            onClick={this.handleReset}
          >
            <RotateCcw className="h-4 w-4" />
            Reload Workspace
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ErrorBoundary;
