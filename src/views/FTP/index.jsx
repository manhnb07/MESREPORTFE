import React, { Suspense } from 'react';
import { Layout, Spin, Alert } from 'antd';
import styled from 'styled-components';
import ErrorBoundary from '../../components/ErrorBoundary';

const { Content } = Layout;

// Lazy load the components
const MonitorFTP = React.lazy(() => import('./Table/monitorftp'));
const GenXMLQR = React.lazy(() => import('./Table/genxmlqr'));

const StyledLayout = styled(Layout)`
  height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%);
`;

const StyledContent = styled(Content)`
  padding: 16px;
  margin: 0;
  height: 100vh;
  overflow: hidden;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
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

const SplitContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 0.5rem;
  height: calc(100vh - 32px);
`;

const Panel = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid rgba(226, 232, 240, 0.5);
`;

const PanelHeader = styled.div`
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
  color: white;
`;

const PanelTitle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
`;

const PanelSubtitle = styled.div`
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.8);
`;

const PanelContent = styled.div`
  flex: 1;
  overflow: hidden;
  position: relative;
  background: rgba(255, 255, 255, 0.8);
`;

const StatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  background: ${props => props.active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(156, 163, 175, 0.2)'};
  color: ${props => props.active ? '#059669' : '#6b7280'};
  border: 1px solid ${props => props.active ? 'rgba(16, 185, 129, 0.3)' : 'rgba(156, 163, 175, 0.3)'};
`;

const FTPManager = () => {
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
          <SplitContainer>
            <Panel>
              <PanelHeader>
                <PanelTitle>
                  <h2 className="text-xl font-semibold text-white">FTP Manager</h2>
                  <PanelSubtitle>Manage and monitor FTP connections</PanelSubtitle>
                </PanelTitle>
                <StatusBadge active={true}>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Active
                </StatusBadge>
              </PanelHeader>
              <PanelContent>
                <Suspense
                  fallback={
                    <LoadingContainer>
                      <Spin size="large" tip="Loading FTP Manager..." fullscreen />
                    </LoadingContainer>
                  }
                >
                  <ErrorBoundary>
                    <MonitorFTP />
                  </ErrorBoundary>
                </Suspense>
              </PanelContent>
            </Panel>

            <Panel>
              <PanelHeader>
                <PanelTitle>
                  <h2 className="text-xl font-semibold text-white">XML Generator</h2>
                  <PanelSubtitle>Generate XML files automatically</PanelSubtitle>
                </PanelTitle>
                <StatusBadge active={true}>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Ready
                </StatusBadge>
              </PanelHeader>
              <PanelContent>
                <Suspense
                  fallback={
                    <LoadingContainer>
                      <Spin size="large" tip="Loading XML Generator..." fullscreen />
                    </LoadingContainer>
                  }
                >
                  <ErrorBoundary>
                    <GenXMLQR />
                  </ErrorBoundary>
                </Suspense>
              </PanelContent>
            </Panel>
          </SplitContainer>
        </ErrorBoundary>
      </StyledContent>
    </StyledLayout>
  );
};

export default FTPManager;
