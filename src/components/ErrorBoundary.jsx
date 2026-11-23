import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px',
            textAlign: 'center',
            fontFamily: "'Poppins', sans-serif"
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFBC6',
              borderRadius: '20px',
              padding: '36px 48px',
              maxWidth: '480px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.18)'
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
            <h2 style={{ color: '#8D0E17', fontWeight: 800, margin: '0 0 8px 0', fontSize: '20px' }}>
              Oops, something went wrong
            </h2>
            <p style={{ color: '#3C0000', fontSize: '13px', margin: '0 0 20px 0' }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              style={{
                backgroundColor: '#8D0E17',
                color: '#FFFBC6',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 28px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif"
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
