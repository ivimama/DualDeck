// Тема на Material UI – тъмна, „клубна“. Розово = дек A, циан = дек B.
import { createTheme } from '@mui/material/styles';

export const muiTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#ff3d8b' },
    secondary: { main: '#22d3ee' },
    background: { default: '#0b0b10', paper: '#14141c' },
    divider: 'rgba(255,255,255,0.08)',
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Manrope", system-ui, sans-serif',
    h1: { fontFamily: '"Unbounded", sans-serif', fontWeight: 700 },
    h2: { fontFamily: '"Unbounded", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Unbounded", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Unbounded", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Unbounded", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Unbounded", sans-serif', fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#14141c' } },
    },
    MuiTableCell: { styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.06)' } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});
