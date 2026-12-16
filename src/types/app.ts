export type AppContent = {
  brand: {
    title: string;
    shortName: string;
    logoUrl: string;
  };
  navigation: {
    competition: string;
    club: string;
    contact: string;
    more: string;
  };
  competition: {
    eyebrow: string;
    menu: Record<'upcoming' | 'standings' | 'results' | 'calendar' | 'teams', string>;
    nextMatch: string;
    versus: string;
    noUpcoming: string;
    loading: string;
    teamFallback: string;
    selectTeam: string;
    pickerTitle: string;
    resultSummary: string;
    previous: string;
    next: string;
    noRound: string;
    noResults: string;
    noCalendar: string;
    noTeams: string;
    localLabel: string;
    awayLabel: string;
    round: string;
    played: string;
    upcomingLabel: string;
    refreshError: string;
    cacheNotice: string;
    tableHeaders: readonly string[];
  };
  club: {
    eyebrow: string;
    kicker: string;
    foundedYear: string;
    historyTitle: string;
    historyCardTitle: string;
    communityTitle: string;
    communityParagraphs: readonly string[];
    recognitionLabel: string;
    recognitionText: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    copy: string;
    phone: string;
    email: string;
    address: string;
    website: string;
    socialTitle: string;
    socialInstagram: string;
    socialFacebook: string;
    socialYoutube: string;
    websiteValue: string;
    unavailable: string;
    openErrorTitle: string;
    openErrorCopy: string;
  };
  history: {
    eyebrow: string;
    title: string;
    foundedYear: string;
    featureMark: string;
    featureTitle: string;
    featureCopy: string;
    nextTitle: string;
    nextCopy: string;
  };
  more: {
    eyebrow: string;
    indexTitle: string;
    indexIntro: string;
    notFound: string;
    back: string;
    defaultLinkLabel: string;
  };
};
