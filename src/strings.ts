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
  home: {
    brandFirst: 'Bhajan',
    brandSecond: 'Tracker',
    settingsLabel: 'Open settings',
    navHome: 'HOME',
    navNaamJap: 'NAAM JAP',
    naamJapPlaceholder: 'Naam Jap Screen',
    settingsPlaceholder: 'Settings',
    closeButton: 'Close',
    progressTitle: "Today's Progress",
    editTargetAria: 'Change daily target',
    editTargetAction: 'Edit target',
    noTargetTitle: 'No daily target set yet',
    noTargetAction: 'Set daily target',
    targetOf: (current: string, target: string) => `${current} of ${target}`,
    progressZero: (current: string, target: string) =>
      `${current} of ${target}. Ready when you are.`,
    progressPartialNaam: (current: string, target: string) =>
      `${current} of ${target}. Every naam counts.`,
    progressPartialTime: (current: string, target: string) =>
      `${current} of ${target}. Every quiet minute counts.`,
    progressComplete: (current: string, target: string) =>
      `${current} of ${target}. Daily target complete.`,
    approxSymbolNote: 'Includes ~ approximate count',
    logButton: 'Log Naam Jap',
    stage4Hint: 'Logging opens here in the next stage.',
    breakdownTitle: "Today's Breakdown",
    breakdownEmpty: 'Ready when you are.',
    weekTitle: 'This Week',
    lifetimeTitle: 'Lifetime Total',
    lifetimeMaalasLabel: 'Maalas',
    lifetimeNaamLabel: 'Naam',
    lifetimeTimeLabel: 'Time',
    lifetimeApproxNote: 'Includes approximate counts (~) from timed sessions.',
    targetSheet: {
      title: 'Change Daily Target',
      saveButton: 'Save Target',
      cancelButton: 'Cancel',
    },
    unitNames: {
      naam: 'naam',
      maalaSingular: 'maala',
      maalaPlural: 'maalas',
    },
  },
} as const;
