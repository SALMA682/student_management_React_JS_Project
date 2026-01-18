import React from 'react';
import { Container, Paper, Typography, Button } from '@mui/material';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({
            error: error,
            errorInfo: errorInfo
        });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            return (
                <Container maxWidth="md" sx={{ mt: 8 }}>
                    <Paper elevation={3} sx={{ p: 4, bgcolor: '#2d2d2d', color: '#fff' }}>
                        <Typography variant="h4" gutterBottom sx={{ color: '#ff5252' }}>
                            Oups ! Une erreur s'est produite
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 3, color: '#aaa' }}>
                            Nous sommes désolés, quelque chose s'est mal passé. Veuillez réessayer.
                        </Typography>
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <Paper sx={{ p: 2, bgcolor: '#1e1e1e', mb: 3, overflow: 'auto' }}>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#ff5252' }}>
                                    {this.state.error.toString()}
                                </Typography>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#888', mt: 1 }}>
                                    {this.state.errorInfo?.componentStack}
                                </Typography>
                            </Paper>
                        )}
                        <Button
                            variant="contained"
                            onClick={this.handleReset}
                            sx={{ bgcolor: '#61dafb', color: '#000', '&:hover': { bgcolor: '#4aa8cc' } }}
                        >
                            Retour à l'accueil
                        </Button>
                    </Paper>
                </Container>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
