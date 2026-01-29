import React from 'react';
import { Alert, Button } from 'antd';
import styled from 'styled-components';

const ErrorContainer = styled.div`
  padding: 20px;
  text-align: center;
`;

const ErrorDetails = styled.pre`
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin: 10px 0;
  overflow: auto;
  max-height: 200px;
  text-align: left;
`;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    });
    
    // Log error to your error reporting service
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorContainer>
          <Alert
            message="Something went wrong"
            description={
              <>
                <p>An error occurred while rendering this component.</p>
                {process.env.NODE_ENV === 'development' && (
                  <ErrorDetails>
                    {this.state.error && this.state.error.toString()}
                    {this.state.errorInfo && this.state.errorInfo.componentStack}
                  </ErrorDetails>
                )}
              </>
            }
            type="error"
            showIcon
            action={
              <Button type="primary" onClick={this.handleRetry}>
                Try Again
              </Button>
            }
          />
        </ErrorContainer>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary; 