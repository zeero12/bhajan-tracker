export const STRINGS = {
  onboarding2: {
    stepLabel: 'STEP 2 OF 3',
    title: 'Your Current Practice',
    question: 'Do you currently do Naam Jap?',
    options: [
      { label: 'Yes, regularly', value: 'regular' },
      { label: 'Sometimes', value: 'sometimes' },
      { label: 'I want to start', value: 'new' },
    ] as const,
    continueButton: 'CONTINUE',
  },
  onboarding3: {
    stepLabel: 'STEP 3 OF 3',
    title: 'Set Your Daily Target',
    subtitle: 'Choose what feels calm and steady for your daily practice.',
    units: {
      naam: 'Naam',
      maala: 'Maala',
      time: 'Time',
    },
    inputPlaceholder: 'Enter your daily target',
    unitPerDay: {
      naam: 'Naam per day',
      maalaSingular: 'Maala per day',
      maalaPlural: 'Malas per day',
      time: 'Minutes per day',
    },
    suggestionPrefix: 'Suggested starter:',
    suggestionLabel: {
      naam: (formatted: string) => `${formatted} naam`,
      maala: (formatted: string, isSingular: boolean) =>
        `${formatted} ${isSingular ? 'maala' : 'maalas'}`,
      time: (formattedDuration: string) => formattedDuration,
    },
    conversionMaala: (
      maalasFormatted: string,
      naamFormatted: string,
      isSingular: boolean
    ) => `${maalasFormatted} ${isSingular ? 'maala' : 'maalas'} = ${naamFormatted} naam`,
    conversionNaam: (
      naamFormatted: string,
      maalasFormatted: string,
      isSingular: boolean
    ) => `${naamFormatted} naam = ${maalasFormatted} ${isSingular ? 'maala' : 'maalas'}`,
    conversionTime: (durationFormatted: string) =>
      `Daily time goal: ${durationFormatted}`,
    trackingTitle: 'How do you like to practice? (optional)',
    trackingHint: 'Select one or more',
    trackingOptions: [
      { id: 'maala', label: 'Maala' },
      { id: 'counter', label: 'Counter' },
      { id: 'time', label: 'Time' },
      { id: 'inapp', label: 'In-app Jap' },
    ] as const,
    enterButton: 'Enter',
    changeAnytime: 'You can change this anytime.',
    cta: 'Begin My Sadhana →',
  },
} as const;
