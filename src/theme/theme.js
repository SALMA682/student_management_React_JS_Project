import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) => createTheme({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                // Light Mode
                primary: {
                    main: '#1976d2',
                },
                secondary: {
                    main: '#9c27b0',
                },
                background: {
                    default: '#f5f5f5',
                    paper: '#ffffff',
                },
            }
            : {
                // Dark Mode
                primary: {
                    main: '#90caf9',
                },
                secondary: {
                    main: '#ce93d8',
                },
                background: {
                    default: '#000000',
                    paper: '#121212',
                },
            }),
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontSize: '2.5rem',
            fontWeight: 500,
        },
    },
});
