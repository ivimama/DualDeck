// Корен на приложението: тук се „обличат“ всички доставчици (providers).
//  StyledEngineProvider – MUI стиловете в CSS слой "mui" (за да работят с Tailwind)
//  ThemeProvider        – тъмната тема на MUI
//  QueryClientProvider  – кешът на React Query
//  BrowserRouter        – маршрутизация (React Router)
//  NotificationProvider – глобални известия
import { CssBaseline, GlobalStyles } from '@mui/material';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router';
import { queryClient } from './api/queryClient';
import { NotificationProvider } from './context/NotificationProvider';
import { AppRoutes } from './router/AppRoutes';
import { muiTheme } from './theme/muiTheme';

export default function App() {
  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <NotificationProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </NotificationProvider>
         {/* <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" /> */}
        </QueryClientProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
