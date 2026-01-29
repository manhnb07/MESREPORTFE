import React, { Suspense } from 'react';
import { Layout, Spin, Alert } from 'antd';
import styled from 'styled-components';
import ErrorBoundary from '../../components/ErrorBoundary';

const { Content } = Layout;

// Lazy load the Tabletest component
const Tabletest = React.lazy(() => import('./table/Tabletest'));

const StyledLayout = styled(Layout)`
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
`;

const StyledContent = styled(Content)`
  padding: 24px;
  margin: 0;
  min-height: 100vh;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
`;

const ErrorContainer = styled.div`
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  margin: 24px;
`;

const Test11 = () => {
  return (
    <StyledLayout>
      <StyledContent>
        <ErrorBoundary
          fallback={
            <ErrorContainer>
              <Alert
                message="Error"
                description="Something went wrong. Please try refreshing the page."
                type="error"
                showIcon
              />
            </ErrorContainer>
          }
        >
          <Suspense
            fallback={
              <LoadingContainer>
                <Spin size="large" tip="Loading Automatic XML Generator..." fullscreen />
              </LoadingContainer>
            }
          >
            <Tabletest />
          </Suspense>
        </ErrorBoundary>
      </StyledContent>
    </StyledLayout>
  );
};

export default Test11;
