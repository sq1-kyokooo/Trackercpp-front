import { Routes } from '@angular/router';

// Titles are keys of pageTitles in Language_Translation/texts.
export const APP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'trends' },
  {
    path: 'trends',
    title: 'trends',
    loadComponent: async () =>
      (await import('../Performance_Trends/dashboard/trends-page.component')).TrendsPageComponent,
  },
  {
    path: 'matches',
    title: 'matches',
    loadComponent: async () =>
      (await import('../Match_Managment/history/match-history-page.component'))
        .MatchHistoryPageComponent,
  },
  {
    path: 'matches/:matchId',
    title: 'matchDetail',
    loadComponent: async () =>
      (await import('../Match_Managment/detail/match-detail-page.component'))
        .MatchDetailPageComponent,
  },
  {
    path: 'players',
    title: 'players',
    loadComponent: async () =>
      (await import('../User_Managment/saved_players/players-page.component')).PlayersPageComponent,
  },
  {
    path: 'settings',
    title: 'settings',
    loadComponent: async () =>
      (await import('../App_Settings/settings-page.component')).SettingsPageComponent,
  },
  {
    path: 'howItWorks',
    title: 'howItWorks',
    loadComponent: async () =>
      (await import('../How_It_Works/how-it-works-page.component')).HowItWorksPageComponent,
  },
  { path: '**', redirectTo: 'trends' },
];
