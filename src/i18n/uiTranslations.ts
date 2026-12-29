import type { Locale } from './types';

export interface UiTranslations {
  common: {
    runSql: string;
    running: string;
    resetDb: string;
    copy: string;
    copySql: string;
    copied: string;
    close: string;
    save: string;
    cancel: string;
    delete: string;
    back: string;
    next: string;
    previous: string;
    all: string;
    rows: string;
    cols: string;
    ms: string;
    openInSandbox: string;
    insert: string;
    xp: string;
    solved: string;
    completed: string;
    guest: string;
    signOut: string;
    signIn: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    expert: string;
    freeSandbox: string;
    dataset: string;
    tier: string;
    difficulty: string;
    rankEasy: string;
    rankNormal: string;
    rankExpert: string;
    primaryKey: string;
    foreignKey: string;
  };
  header: {
    brandSubtitle: string;
    navAcademy: string;
    navDatasets: string;
    navScenarios: string;
    navProgress: string;
    navLeaderboard: string;
    subLearnConcepts: string;
    subSolveChallenges: string;
    subTickets: string;
    subFreeSandbox: string;
    offlineReadyBanner: string;
    offlineActiveBanner: string;
    dismiss: string;
    switchToLight: string;
    switchToDark: string;
    languageTooltip: string;
    signInToSave: string;
  };
  lessons: {
    eyebrow: string;
    title: string;
    subtitle: string;
    completedCount: string;
    lessonProgress: string;
    allTiers: string;
    tierLabel: string;
    instructorBrief: string;
    whyItMatters: string;
    mentalModel: string;
    whereUsedInIndustry: string;
    prerequisite: string;
    stepByStepTitle: string;
    stepByStepSubtitle: string;
    stepLabel: string;
    loadStep: string;
    runStep: string;
    clauseBreakdownTitle: string;
    roleLabel: string;
    plainMeaning: string;
    watchOut: string;
    deepDiveTitle: string;
    syntaxRefTitle: string;
    commonMistakesTitle: string;
    mistakeLabel: string;
    whyHappensLabel: string;
    fixLabel: string;
    keyTakeawaysTitle: string;
    examplesTitle: string;
    loadAndRunExample: string;
    livePlaygroundTitle: string;
    resultsTab: string;
    executionTab: string;
    schemaTab: string;
    noRowsYet: string;
    emptyQueryRunPrompt: string;
    knowledgeCheckTitle: string;
    checkAnswer: string;
    correctFeedback: string;
    incorrectFeedback: string;
    markCompleteBtn: string;
    completedBadge: string;
    goToChallenges: string;
    practiceInChallenges: string;
    prevLesson: string;
    nextLesson: string;
    activeDatasetLabel: string;
  };
  workbench: {
    learnLessonsBtn: string;
    challengeListTitle: string;
    allTiers: string;
    allRanks: string;
    challengeCountLabel: string;
    sandboxModeTitle: string;
    sandboxModeSubtitle: string;
    datasetLabel: string;
    dialectLabel: string;
    tabBriefTutor: string;
    tabSchema: string;
    tabProTips: string;
    tabSqlTypes: string;
    realWorldBrief: string;
    taskPrompt: string;
    expectedColumns: string;
    orderedOutputRequired: string;
    tutorGuideTitle: string;
    tutorNoSpoilerNote: string;
    mentalModelLabel: string;
    clauseArchitectureLabel: string;
    verificationChecklistLabel: string;
    commonPitfallsLabel: string;
    progressiveHintsTitle: string;
    revealHint: string;
    allHintsRevealed: string;
    hintTier1: string;
    hintTier2: string;
    hintTier3: string;
    freeSandboxTutorTitle: string;
    freeSandboxTutorBody: string;
    samplePromptsLabel: string;
    loadSamplePrompt: string;
    editorHeaderChallenge: string;
    editorHeaderSandbox: string;
    snippetsBtn: string;
    formatBtn: string;
    verifyBtn: string;
    verifying: string;
    lintClean: string;
    lintErrors: string;
    lintWarnings: string;
    dialectBridgeActive: string;
    outputResultsTab: string;
    outputVisualizerTab: string;
    outputExpectedTab: string;
    outputHistoryTab: string;
    verificationPassedTitle: string;
    verificationFailedTitle: string;
    expectedPreviewIntro: string;
    noExpectedPreview: string;
    emptyResultBanner: string;
    runPromptPlaceholder: string;
    historyEmpty: string;
    historyPassed: string;
    historyFailed: string;
    historySandboxRun: string;
    loadIntoEditor: string;
    prevChallenge: string;
    nextChallenge: string;
    customScenarioBadge: string;
    exitScenarioBtn: string;
    shortcutHint: string;
    challengeSolvedToast: string;
    xpMeterLabel: string;
    baseRewardLabel: string;
    deductionsLabel: string;
    cleanBonusLabel: string;
    netEarnableLabel: string;
    alreadySolvedNote: string;
    unlockExplanationBtn: string;
    explanationCostNote: string;
    ticketBadgeLabel: string;
    requesterTeamLabel: string;
    acceptanceCriteriaLabel: string;
    saveDraftBtn: string;
    draftSavedToast: string;
    nextOpenTicketBtn: string;
    backToQueueBtn: string;
    hintCostFmt: string;
  };
  execution: {
    loading: string;
    emptyTitle: string;
    emptyBody: string;
    tabGraph: string;
    tabLogical: string;
    tabPhysical: string;
    resetToStep1: string;
    prevStep: string;
    pause: string;
    stepPlay: string;
    nextStep: string;
    stageOf: string;
    logicalOrder: string;
    activeSet: string;
    rowsLabel: string;
    liveSnapshotTitle: string;
    zeroRowsSurvive: string;
    noPhysicalPlan: string;
    diagnosticsTitle: string;
    statusOptimalIndexed: string;
    statusHeavyScan: string;
    statusModerateBuffer: string;
    graphNoTree: string;
    legendTableScan: string;
    legendIndexSeek: string;
    legendJoin: string;
    legendFilter: string;
    legendAggWindow: string;
    zoomOut: string;
    zoomIn: string;
    fitView: string;
    graphFooterHint: string;
    outputRowsSuffix: string;
    vsPriorStep: string;
    statusOptimalCost: string;
    statusModerateBuffered: string;
    intermediateSampleTitle: string;
    zeroRowsExit: string;
  };
  proTips: {
    eyebrow: string;
    title: string;
    highLabel: string;
    recLabel: string;
    cleanLabel: string;
    summaryAnalyzing: string;
    summaryLivePlan: string;
    summaryStaticRules: string;
    catAll: string;
    catIndexing: string;
    catProjection: string;
    catSargability: string;
    catJoins: string;
    catAggWindows: string;
    catQueryPlan: string;
    badgeOptimal: string;
    badgeHighImpact: string;
    badgeRecommended: string;
    badgeProTip: string;
    detectedLabel: string;
    whyItMattersLabel: string;
    recommendedIndexDdl: string;
    optimizedPattern: string;
    applyOptimizedSql: string;
    createIndexAndReanalyze: string;
    labTitle: string;
  };
  schema: {
    schemaSuffix: string;
    foreignKeyPaths: string;
    insertTableTooltip: string;
    colsSuffix: string;
  };
  snippets: {
    drawerAria: string;
    schemaSuffix: string;
    title: string;
    closeAria: string;
    searchPlaceholder: string;
    emptyMatch: string;
    tipPrefix: string;
    insertAtCursor: string;
    loadAndRun: string;
    replaceEditor: string;
    catAll: string;
    catDateHandling: string;
    catCte: string;
    catComplexJoins: string;
    catWindowFunctions: string;
    catAggNulls: string;
  };
  sqlTypes: {
    title: string;
    subtitle: string;
    tabStatements: string;
    tabDatatypes: string;
    tabDialects: string;
    commandsLabel: string;
    syntaxProfileSuffix: string;
    rowLimit: string;
    autoIncrementId: string;
    stringConcat: string;
    dateTruncation: string;
    booleanType: string;
    nullFallback: string;
    dialectExampleLabel: string;
    loadExample: string;
  };
  datasetsView: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tablesLabel: string;
    rowsLabel: string;
    samplePromptsTitle: string;
    openInSandbox: string;
    livePreviewTitle: string;
    loadingPreview: string;
    tableSchemaTitle: string;
    clickToQuery: string;
    pkTag: string;
    fkTag: string;
    nullTag: string;
    scaleLabel: string;
  };
  scenariosView: {
    eyebrow: string;
    title: string;
    subtitle: string;
    careerPacksTitle: string;
    careerPacksSubtitle: string;
    launchChallenge: string;
    tailoredTitle: string;
    tailoredSubtitle: string;
    targetDataset: string;
    learningGoal: string;
    generateDrillBtn: string;
    createCustomBtn: string;
    builderTitle: string;
    fieldTitle: string;
    fieldTitlePlaceholder: string;
    fieldGoal: string;
    fieldDifficulty: string;
    fieldPrompt: string;
    fieldPromptPlaceholder: string;
    fieldStarterSql: string;
    fieldSolutionSql: string;
    fieldHint: string;
    fieldHintPlaceholder: string;
    validateAndSaveBtn: string;
    validatingBtn: string;
    validationSuccess: string;
    validationErrorPrefix: string;
    libraryTitle: string;
    filterAllDatasets: string;
    emptyLibrary: string;
    openPractice: string;
    createdBy: string;
  };
  progressView: {
    eyebrow: string;
    title: string;
    subtitle: string;
    rankLabel: string;
    totalXpLabel: string;
    xpToNext: string;
    maxRankReached: string;
    challengesSolved: string;
    lessonsCompleted: string;
    currentStreak: string;
    badgesUnlocked: string;
    tierBreakdownTitle: string;
    tierBreakdownSubtitle: string;
    masteryChartTitle: string;
    masteryChartSubtitle: string;
    solvedMetric: string;
    badgesSectionTitle: string;
    badgesSectionSubtitle: string;
    unlockedStatus: string;
    lockedStatus: string;
    datasetsExploredLabel: string;
  };
  leaderboardView: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    rankCol: string;
    learnerCol: string;
    roleCol: string;
    tierCol: string;
    solvedCol: string;
    streakCol: string;
    xpCol: string;
    youBadge: string;
    guestNote: string;
  };
  authModal: {
    titleSignIn: string;
    titleCreate: string;
    subtitle: string;
    tabSignIn: string;
    tabCreate: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    roleLabel: string;
    roles: {
      analyst: string;
      engineer: string;
      student: string;
      scientist: string;
    };
    submitSignIn: string;
    submitCreate: string;
    continueGuest: string;
    nameRequiredError: string;
    demoNote: string;
  };
  pwaModal: {
    getAppBtn: string;
    installedBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    androidSectionTitle: string;
    androidBadge: string;
    androidReadyDesc: string;
    androidMissingDesc: string;
    downloadApkBtn: string;
    windowsSectionTitle: string;
    windowsBadge: string;
    windowsReadyDesc: string;
    windowsMissingDesc: string;
    downloadExeBtn: string;
    webPwaTitle: string;
    webPwaBadge: string;
    webPwaReadyDesc: string;
    webPwaManualDesc: string;
    installPwaBtn: string;
    alreadyInstalledText: string;
    iosInstallHint: string;
    copyLinkBtn: string;
    linkCopied: string;
    sizeUnitKb: string;
    sizeUnitMb: string;
    offlineBadge: string;
  };
  studyPlan: {
    tabLabel: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    nextUpKicker: string;
    nextUpLessonType: string;
    nextUpChallengeType: string;
    nextUpCompleteTitle: string;
    nextUpCompleteDesc: string;
    startNextLessonBtn: string;
    startNextChallengeBtn: string;
    reviewCapstoneBtn: string;
    overallProgressLabel: string;
    milestonesLabel: string;
    lessonsStat: string;
    challengesStat: string;
    modulePrefix: string;
    stepLessonLabel: string;
    stepChallengeLabel: string;
    stepLabOnlyLabel: string;
    statusCompleted: string;
    statusInProgress: string;
    statusUpcoming: string;
    openLessonBtn: string;
    reviewLessonBtn: string;
    openChallengeBtn: string;
    openSandboxLabBtn: string;
    cheatSheetFocusLabel: string;
    openCheatSheetBtn: string;
    allModulesHeading: string;
    openTicketsBtn: string;
    pairedTicketsLabel: string;
  };
  ticketQueue: {
    eyebrow: string;
    title: string;
    subtitle: string;
    claimNextBtn: string;
    searchPlaceholder: string;
    filterAllDatasets: string;
    filterAllUnits: string;
    filterAllPriorities: string;
    filterAllRanks: string;
    filterAllStatuses: string;
    statusOpen: string;
    statusInProgress: string;
    statusResolved: string;
    emptyState: string;
    openTicketBtn: string;
    continueTicketBtn: string;
    reviewTicketBtn: string;
    resolvedStat: string;
    openStat: string;
    inProgressStat: string;
    earnedXpStat: string;
    estMinSuffix: string;
    requesterPrefix: string;
    unitPrefix: string;
  };
}

export const UI_TRANSLATIONS: Record<Locale, UiTranslations> = {
  en: {
    common: {
      runSql: 'Run SQL',
      running: 'Running...',
      resetDb: 'Reset DB',
      copy: 'Copy',
      copySql: 'Copy SQL',
      copied: 'Copied',
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      all: 'All',
      rows: 'rows',
      cols: 'cols',
      ms: 'ms',
      openInSandbox: 'Open in Sandbox',
      insert: 'Insert',
      xp: 'XP',
      solved: 'Solved',
      completed: 'Completed',
      guest: 'Guest',
      signOut: 'Sign Out',
      signIn: 'Sign In',
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      expert: 'Expert',
      freeSandbox: 'Free Sandbox',
      dataset: 'Dataset',
      tier: 'Tier',
      difficulty: 'Difficulty',
      rankEasy: 'Easy',
      rankNormal: 'Normal',
      rankExpert: 'Expert',
      primaryKey: 'PK',
      foreignKey: 'FK',
    },
    header: {
      brandSubtitle: 'SQL Academy',
      navAcademy: 'Academy',
      navDatasets: 'Datasets',
      navScenarios: 'Scenarios',
      navProgress: 'Progress',
      navLeaderboard: 'Leaderboard',
      subLearnConcepts: '1. Learn Concepts',
      subSolveChallenges: '2. Solve Challenges',
      subTickets: 'Ticket Queue',
      subFreeSandbox: '3. Free Sandbox',
      offlineReadyBanner: 'App cached — SQLite engine & all lessons work 100% offline.',
      offlineActiveBanner: 'Offline mode active — running SQLite engine & lessons locally.',
      dismiss: 'Dismiss',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      languageTooltip: 'Switch language (EN / TR)',
      signInToSave: 'Sign In',
    },
    lessons: {
      eyebrow: 'Structured Zero-to-Expert SQL Roadmap',
      title: 'Interactive SQL Concept Lessons',
      subtitle:
        'Master every SQL clause with instructor briefings, interactive step-by-step builds, and live sandbox execution before moving on to graded challenges.',
      completedCount: 'Lessons Completed',
      lessonProgress: 'Lesson',
      allTiers: 'All Tiers',
      tierLabel: 'Tier',
      instructorBrief: 'Instructor Briefing',
      whyItMatters: 'Why This Matters',
      mentalModel: 'Mental Model',
      whereUsedInIndustry: 'Where Used in Industry',
      prerequisite: 'Prerequisite',
      stepByStepTitle: 'Interactive Step-by-Step Query Build',
      stepByStepSubtitle:
        'Walk through how the query is constructed clause by clause and run any stage live.',
      stepLabel: 'Step',
      loadStep: 'Load in Playground',
      runStep: 'Run Step Live',
      clauseBreakdownTitle: 'Clause & Keyword Breakdown',
      roleLabel: 'Role',
      plainMeaning: 'Plain-English Meaning',
      watchOut: 'Watch Out',
      deepDiveTitle: 'Deep Dive Mechanics',
      syntaxRefTitle: 'Syntax Reference',
      commonMistakesTitle: 'Common Pitfalls & Fixes',
      mistakeLabel: 'Mistake',
      whyHappensLabel: 'Why it fails',
      fixLabel: 'Fix',
      keyTakeawaysTitle: 'Key Takeaways',
      examplesTitle: 'Interactive Live Examples',
      loadAndRunExample: 'Load & Run Example',
      livePlaygroundTitle: 'Live Lesson SQL Playground',
      resultsTab: 'Results',
      executionTab: 'Execution Plan',
      schemaTab: 'Schema',
      noRowsYet: 'Query returned 0 rows.',
      emptyQueryRunPrompt: 'Run a lesson step or example query to view live SQLite output.',
      knowledgeCheckTitle: 'Instructor Knowledge Check',
      checkAnswer: 'Check Answer',
      correctFeedback: 'Correct! Great analytical reasoning.',
      incorrectFeedback: 'Not quite — review the instructor explanation below and try again.',
      markCompleteBtn: 'Mark Lesson Complete (+25 XP)',
      completedBadge: 'Lesson Completed',
      goToChallenges: 'Go to Challenges',
      practiceInChallenges: 'Go to Challenges',
      prevLesson: 'Previous Lesson',
      nextLesson: 'Next Lesson',
      activeDatasetLabel: 'Lesson Dataset',
    },
    workbench: {
      learnLessonsBtn: 'Review Lessons',
      challengeListTitle: 'Curriculum Challenges',
      allTiers: 'All Tiers',
      allRanks: 'All Ranks',
      challengeCountLabel: 'Challenges',
      sandboxModeTitle: 'Free SQL Sandbox',
      sandboxModeSubtitle: 'Write ad-hoc SQL across 6 seeded multi-table datasets and inspect live D3 query plans.',
      datasetLabel: 'Dataset',
      dialectLabel: 'SQL Type',
      tabBriefTutor: 'Brief & Tutor',
      tabSchema: 'Schema',
      tabProTips: 'Pro Tips',
      tabSqlTypes: 'SQL Types',
      realWorldBrief: 'Real-World Brief',
      taskPrompt: 'Challenge Specification',
      expectedColumns: 'Expected Output Columns',
      orderedOutputRequired: 'Exact row order required (ORDER BY)',
      tutorGuideTitle: 'Guided SQL Tutor (No Spoilers)',
      tutorNoSpoilerNote: 'Explains clause architecture & patterns without revealing the answer.',
      mentalModelLabel: 'Mental Model',
      clauseArchitectureLabel: 'Clause Architecture Blueprint',
      verificationChecklistLabel: 'Pre-Submit Checklist',
      commonPitfallsLabel: 'Common Pitfalls',
      progressiveHintsTitle: 'Progressive Tutor Hints',
      revealHint: 'Reveal Next Hint',
      allHintsRevealed: 'All 3 hint tiers revealed.',
      hintTier1: 'Concept Nudge',
      hintTier2: 'Structure Pattern',
      hintTier3: 'Structural Checklist',
      freeSandboxTutorTitle: 'Open SQL Exploration Sandbox',
      freeSandboxTutorBody:
        'Experiment freely with SELECT, CTEs, Window Functions, CREATE INDEX, and multi-dialect syntax. Every run updates the D3 Execution Graph and Pro Tips.',
      samplePromptsLabel: 'Suggested Exploration Questions',
      loadSamplePrompt: 'Inspect Schema Tables',
      editorHeaderChallenge: 'Challenge SQL Editor',
      editorHeaderSandbox: 'Sandbox SQL Editor',
      snippetsBtn: 'Snippets',
      formatBtn: 'Format',
      verifyBtn: 'Submit & Verify',
      verifying: 'Verifying...',
      lintClean: 'Syntax OK',
      lintErrors: 'error(s)',
      lintWarnings: 'warning(s)',
      dialectBridgeActive: 'Multi-dialect transpiler active',
      outputResultsTab: 'Query Results',
      outputVisualizerTab: 'Execution Visualizer',
      outputExpectedTab: 'Expected Output',
      outputHistoryTab: 'History',
      verificationPassedTitle: 'Challenge Passed',
      verificationFailedTitle: 'Verification Feedback',
      expectedPreviewIntro: 'Target schema & first sample rows your solution must produce:',
      noExpectedPreview: 'Submit a query or solve the challenge to inspect expected schema comparison.',
      emptyResultBanner: 'Query returned 0 rows.',
      runPromptPlaceholder: 'Press Run SQL (or Ctrl/Cmd + Enter) to execute your query and inspect the D3 execution graph.',
      historyEmpty: 'No queries executed yet in this session.',
      historyPassed: 'Passed',
      historyFailed: 'Needs Work',
      historySandboxRun: 'Sandbox Run',
      loadIntoEditor: 'Load SQL',
      prevChallenge: 'Previous',
      nextChallenge: 'Next',
      customScenarioBadge: 'Custom Practice Scenario',
      exitScenarioBtn: 'Return to Curriculum',
      shortcutHint: 'Ctrl/Cmd + Enter to run',
      challengeSolvedToast: 'Challenge verified!',
      xpMeterLabel: 'Live XP Reward Meter',
      baseRewardLabel: 'Base',
      deductionsLabel: 'Aid Deductions',
      cleanBonusLabel: 'Clean Bonus',
      netEarnableLabel: 'Net Reward',
      alreadySolvedNote: 'Already solved — tutor explanations and hints are unlocked free for review.',
      unlockExplanationBtn: 'Unlock Explanation (-15 XP)',
      explanationCostNote: 'Opening optional tutor explanations or running EXPLAIN: [concept] deducts -15 XP each from your reward.',
      ticketBadgeLabel: 'Engineering Ticket',
      requesterTeamLabel: 'Requester Team',
      acceptanceCriteriaLabel: 'Acceptance Criteria',
      saveDraftBtn: 'Save Draft',
      draftSavedToast: 'Draft saved locally',
      nextOpenTicketBtn: 'Next Open Ticket',
      backToQueueBtn: 'Ticket Queue',
      hintCostFmt: '-{cost} XP',
    },
    execution: {
      loading: 'Analyzing SQL execution stages and physical query plan...',
      emptyTitle: 'Run a query to inspect its real-time execution pipeline',
      emptyBody:
        'Watch how SQLite evaluates FROM, JOIN, WHERE, GROUP BY, HAVING, WINDOW, SELECT, and ORDER BY step by step alongside the physical EXPLAIN QUERY PLAN tree.',
      tabGraph: 'Execution Graph (D3)',
      tabLogical: 'Logical Pipeline',
      tabPhysical: 'Physical Plan (EXPLAIN)',
      resetToStep1: 'Reset to Step 1',
      prevStep: 'Previous Step',
      pause: 'Pause',
      stepPlay: 'Step Play',
      nextStep: 'Next Step',
      stageOf: 'Stage {order} of {total}',
      logicalOrder: 'Logical Execution Order',
      activeSet: 'Active set:',
      rowsLabel: 'rows',
      liveSnapshotTitle: 'Live Intermediate Data Snapshot (up to 6 rows at this stage)',
      zeroRowsSurvive: '0 rows survive this stage.',
      noPhysicalPlan: 'No physical EXPLAIN QUERY PLAN tree available for this statement.',
      diagnosticsTitle: 'Query Planner Diagnostics & Optimization Notes',
      statusOptimalIndexed: 'Optimal · Indexed',
      statusHeavyScan: 'Heavy · Full Scan',
      statusModerateBuffer: 'Moderate · Buffer',
      graphNoTree: 'No relational operator tree could be derived from this statement.',
      legendTableScan: 'Table Scan',
      legendIndexSeek: 'Index Seek',
      legendJoin: 'Join',
      legendFilter: 'Filter',
      legendAggWindow: 'Aggregate / Window',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      fitView: 'Fit View',
      graphFooterHint: 'Drag to pan · Scroll to zoom · Click any operator node to inspect',
      outputRowsSuffix: 'output rows',
      vsPriorStep: 'vs prior step',
      statusOptimalCost: 'Optimal · Low Cost',
      statusModerateBuffered: 'Moderate · Buffered',
      intermediateSampleTitle: 'Intermediate Output Sample (up to 6 rows leaving this operator)',
      zeroRowsExit: '0 rows exit this operator.',
    },
    proTips: {
      eyebrow: 'Academy Pro Tips · Live Query Advisor',
      title: 'Contextual Performance Optimization',
      highLabel: 'High',
      recLabel: 'Rec',
      cleanLabel: 'Clean',
      summaryAnalyzing: 'Analyzes your live SQL against',
      summaryLivePlan: 'schema constraints and live EXPLAIN QUERY PLAN',
      summaryStaticRules: 'schema constraints and static SARGability rules (click Run SQL to include live EXPLAIN plan scans)',
      catAll: 'All',
      catIndexing: 'Indexing',
      catProjection: 'Projection',
      catSargability: 'SARGability',
      catJoins: 'Joins & Cardinality',
      catAggWindows: 'Aggregation & Windows',
      catQueryPlan: 'Query Plan',
      badgeOptimal: 'Optimal',
      badgeHighImpact: 'High Impact',
      badgeRecommended: 'Recommended',
      badgeProTip: 'Pro Tip',
      detectedLabel: 'Detected:',
      whyItMattersLabel: 'Why it matters:',
      recommendedIndexDdl: 'Recommended Index DDL',
      optimizedPattern: 'Optimized Pattern',
      applyOptimizedSql: 'Apply Optimized SQL',
      createIndexAndReanalyze: 'Create Index & Re-Analyze Plan',
      labTitle: 'Optimization Lab · Test Classic Anti-Patterns on',
    },
    schema: {
      schemaSuffix: 'Schema',
      foreignKeyPaths: 'Foreign Key Join Paths',
      insertTableTooltip: 'Click to insert name into editor',
      colsSuffix: 'cols',
    },
    snippets: {
      drawerAria: 'SQL Snippet Library',
      schemaSuffix: 'schema',
      title: 'SQL Snippet Library',
      closeAria: 'Close Snippet Library',
      searchPlaceholder: 'Search Date Handling, CTEs, Joins, Window functions...',
      emptyMatch: 'No SQL snippets match "{search}". Clear the search or switch categories.',
      tipPrefix: 'Tip:',
      insertAtCursor: 'Insert at Cursor',
      loadAndRun: 'Load & Run',
      replaceEditor: 'Replace Editor',
      catAll: 'All',
      catDateHandling: 'Date Handling',
      catCte: 'Common Table Expressions',
      catComplexJoins: 'Complex Joins',
      catWindowFunctions: 'Window Functions',
      catAggNulls: 'Aggregations & Nulls',
    },
    sqlTypes: {
      title: 'SQL Types, Sub-Languages & Dialects',
      subtitle:
        'Explore the 5 SQL command families (DQL, DDL, DML, TCL, DCL), column data types, and syntax differences across engines.',
      tabStatements: 'SQL Categories (5)',
      tabDatatypes: 'Column Data Types',
      tabDialects: 'SQL Dialects (5)',
      commandsLabel: 'Commands:',
      syntaxProfileSuffix: 'Syntax Profile',
      rowLimit: 'Row Limit',
      autoIncrementId: 'Auto-Increment ID',
      stringConcat: 'String Concat',
      dateTruncation: 'Date Truncation',
      booleanType: 'Boolean Type',
      nullFallback: 'Null Fallback',
      dialectExampleLabel: 'Dialect Query Example',
      loadExample: 'Load Example',
    },
    datasetsView: {
      eyebrow: '6 Real-World Relational Databases',
      title: 'Interactive Dataset Explorer',
      subtitle:
        'Inspect normalized schemas, foreign-key relationships, and live 1,200+ row database previews before launching queries in the sandbox.',
      tablesLabel: 'Tables',
      rowsLabel: 'Seeded Rows',
      samplePromptsTitle: 'Analytical Questions You Can Answer',
      openInSandbox: 'Explore in Sandbox',
      livePreviewTitle: 'Live Table Sample (5 Rows)',
      loadingPreview: 'Loading sample rows...',
      tableSchemaTitle: 'Tables & Columns',
      clickToQuery: 'Click a table to preview rows',
      pkTag: 'PK',
      fkTag: 'FK',
      nullTag: 'NULLABLE',
      scaleLabel: 'Full scale dataset',
    },
    scenariosView: {
      eyebrow: 'Tailored Practice & Community Drills',
      title: 'Scenario Studio',
      subtitle:
        'Launch career-track packs, generate instant skill-targeted drills for any dataset, or author and verify your own custom SQL challenges.',
      careerPacksTitle: 'Career-Focused SQL Tracks',
      careerPacksSubtitle: 'Curated challenge sequences aligned to real data roles.',
      launchChallenge: 'Open Track',
      tailoredTitle: 'Tailored Practice Generator',
      tailoredSubtitle: 'Pick any dataset and SQL skill to synthesize an instant verified drill.',
      targetDataset: 'Target Dataset',
      learningGoal: 'Learning Goal',
      generateDrillBtn: 'Generate & Open Drill',
      createCustomBtn: 'Create Custom Scenario',
      builderTitle: 'Custom Scenario Builder',
      fieldTitle: 'Scenario Title',
      fieldTitlePlaceholder: 'e.g., High-Value Repeat Buyers Audit',
      fieldGoal: 'Skill Focus',
      fieldDifficulty: 'Difficulty',
      fieldPrompt: 'Challenge Prompt',
      fieldPromptPlaceholder: 'Describe exact columns, filtering, and sort order expected...',
      fieldStarterSql: 'Starter SQL (Optional)',
      fieldSolutionSql: 'Reference Solution SQL (Verified in SQLite)',
      fieldHint: 'Tutor Hint',
      fieldHintPlaceholder: 'Helpful nudge without spoiling the full query...',
      validateAndSaveBtn: 'Verify SQL & Save Scenario',
      validatingBtn: 'Verifying Solution...',
      validationSuccess: 'Reference SQL verified cleanly and scenario saved!',
      validationErrorPrefix: 'Reference SQL failed verification:',
      libraryTitle: 'Saved & Tailored Scenarios',
      filterAllDatasets: 'All Datasets',
      emptyLibrary: 'No scenarios match the current filter.',
      openPractice: 'Practice in Sandbox',
      createdBy: 'Created by',
    },
    progressView: {
      eyebrow: 'Personal Telemetry & Skill Mastery',
      title: 'Learner Progress Dashboard',
      subtitle: 'Track XP growth, tier progression, concept lesson mastery, and earned SQL achievement badges.',
      rankLabel: 'Current SQL Rank',
      totalXpLabel: 'Total Experience',
      xpToNext: '{n} XP to next rank',
      maxRankReached: 'Maximum Rank Achieved',
      challengesSolved: 'Challenges Solved',
      lessonsCompleted: 'Lessons Completed',
      currentStreak: 'Solve Streak',
      badgesUnlocked: 'Badges Unlocked',
      tierBreakdownTitle: 'Curriculum Tier Progression',
      tierBreakdownSubtitle: 'Completion across all 5 difficulty tiers (36 graded challenges).',
      masteryChartTitle: 'Skill Tier Coverage (%)',
      masteryChartSubtitle: 'Visual breakdown of solved challenges by SQL tier.',
      solvedMetric: 'solved',
      badgesSectionTitle: 'Achievement Badges',
      badgesSectionSubtitle: 'Earned automatically as you solve challenges, explore datasets, and optimize plans.',
      unlockedStatus: 'Unlocked',
      lockedStatus: 'Locked',
      datasetsExploredLabel: 'Datasets Explored',
    },
    leaderboardView: {
      eyebrow: 'Global Community Standings',
      title: 'QueryCraft Leaderboard',
      subtitle: 'Compare XP, solved challenges, streaks, and mastery ranks across SQL practitioners.',
      filterAll: 'All Roles',
      rankCol: 'Rank',
      learnerCol: 'Learner',
      roleCol: 'Role',
      tierCol: 'SQL Rank',
      solvedCol: 'Solved',
      streakCol: 'Streak',
      xpCol: 'XP',
      youBadge: 'You',
      guestNote: 'Sign in with a display name to customize your leaderboard profile.',
    },
    authModal: {
      titleSignIn: 'Sign In to QueryCraft',
      titleCreate: 'Create Learner Profile',
      subtitle: 'Persist your XP, solved challenges, lesson progress, and custom scenarios locally.',
      tabSignIn: 'Sign In',
      tabCreate: 'Create Account',
      displayNameLabel: 'Display Name',
      displayNamePlaceholder: 'e.g., Deniz Kaya',
      emailLabel: 'Email (Optional)',
      emailPlaceholder: 'you@company.com',
      roleLabel: 'Learning Role',
      roles: {
        analyst: 'Data Analyst',
        engineer: 'Software / Data Engineer',
        student: 'Student / Career Switcher',
        scientist: 'Data Scientist',
      },
      submitSignIn: 'Sign In & Sync',
      submitCreate: 'Create Profile',
      continueGuest: 'Continue as Guest',
      nameRequiredError: 'Please enter a display name (at least 2 characters).',
      demoNote: 'Profiles are stored locally in your browser/device so everything continues working offline.',
    },
    pwaModal: {
      getAppBtn: 'Get App',
      installedBtn: 'App Installed',
      modalTitle: 'Install QueryCraft Offline',
      modalSubtitle: 'Download native packages or install as an offline Progressive Web App.',
      androidSectionTitle: 'Android Package (.apk)',
      androidBadge: 'Android 8+',
      androidReadyDesc: 'Offline standalone Android app bundling all lessons, challenges, and local SQLite engine.',
      androidMissingDesc: 'APK package is currently unavailable on this server.',
      downloadApkBtn: 'Download .apk',
      windowsSectionTitle: 'Windows Desktop (.exe)',
      windowsBadge: 'Windows 10/11 x64',
      windowsReadyDesc: 'Portable Windows launcher with bundled offline SQLite academy server — no installer required.',
      windowsMissingDesc: 'Windows .exe build is currently unavailable on this server.',
      downloadExeBtn: 'Download .exe',
      webPwaTitle: 'Web / Mobile PWA',
      webPwaBadge: 'Instant Offline Cache',
      webPwaReadyDesc: 'Install directly to your desktop or home screen for zero-latency offline access.',
      webPwaManualDesc: 'Open browser menu → "Install QueryCraft" or "Add to Home Screen" for offline access.',
      installPwaBtn: 'Install Web App',
      alreadyInstalledText: 'Already running in installed standalone mode.',
      iosInstallHint: 'On Safari iOS: tap Share → "Add to Home Screen".',
      copyLinkBtn: 'Copy App URL',
      linkCopied: 'URL Copied!',
      sizeUnitKb: 'KB',
      sizeUnitMb: 'MB',
      offlineBadge: '100% Offline Engine',
    },
    studyPlan: {
      tabLabel: 'Study Plan',
      eyebrow: 'Direct Education Plan · 10 Units · 36 Construct Lessons · 150 Tickets',
      title: 'Step-by-Step SQL Curriculum Roadmap',
      subtitle:
        'Follow the 36 ordered construct modules across 10 progressive units. Master each clause lesson with 4+ live examples first, complete its paired SQL challenge, then resolve 150 zero-spoiler engineering tickets.',
      nextUpKicker: 'Recommended Next Up',
      nextUpLessonType: 'Step 1 · Concept Lesson & Guided Walkthrough',
      nextUpChallengeType: 'Step 2 · Paired SQL Practice Challenge',
      nextUpCompleteTitle: 'All 72 Direct Plan Milestones Completed',
      nextUpCompleteDesc:
        'You have mastered all 36 construct lessons and 36 graded challenges across 10 units. Continue resolving tickets in the 150-Ticket Engineering Queue or build custom scenarios.',
      startNextLessonBtn: 'Start Next Lesson',
      startNextChallengeBtn: 'Solve Next Challenge',
      reviewCapstoneBtn: 'Open Ticket Queue',
      overallProgressLabel: 'Curriculum Completion',
      milestonesLabel: 'milestones',
      lessonsStat: 'Lessons',
      challengesStat: 'Challenges',
      modulePrefix: 'Module',
      stepLessonLabel: '1. Construct Lesson',
      stepChallengeLabel: '2. Paired Challenges',
      stepLabOnlyLabel: '2. Walkthrough Lab & Paired Tickets',
      statusCompleted: 'Completed',
      statusInProgress: 'In Progress',
      statusUpcoming: 'Up Next',
      openLessonBtn: 'Open Lesson',
      reviewLessonBtn: 'Review Lesson',
      openChallengeBtn: 'Open Challenge',
      openSandboxLabBtn: 'Launch Lab in Sandbox',
      cheatSheetFocusLabel: 'Reference syntax:',
      openCheatSheetBtn: 'View Cheat Sheet',
      allModulesHeading: '10-Unit · 36-Module Direct Progression',
      openTicketsBtn: 'Open Tickets',
      pairedTicketsLabel: 'Engineering Tickets',
    },
    ticketQueue: {
      eyebrow: 'Production Engineering Queue · 150 SQL Tickets (10 Units × 15 Tasks)',
      title: 'SQL Engineering Ticket Queue',
      subtitle:
        'Zero-spoiler engineering tickets across all 6 production datasets. Clean solves earn +25 XP bonus; requesting EXPLAIN: [concept] or any hint deducts -15 XP live from ticket reward.',
      claimNextBtn: 'Claim Next Open Ticket',
      searchPlaceholder: 'Search ticket code (QC-101), title, clause, or team...',
      filterAllDatasets: 'All Datasets',
      filterAllUnits: 'All Units',
      filterAllPriorities: 'All Priorities',
      filterAllRanks: 'All Ranks',
      filterAllStatuses: 'All Statuses',
      statusOpen: 'Open',
      statusInProgress: 'In Progress',
      statusResolved: 'Resolved',
      emptyState: 'No tickets match your current filters. Clear filters to inspect all 150 tickets.',
      openTicketBtn: 'Claim Ticket',
      continueTicketBtn: 'Resume Draft',
      reviewTicketBtn: 'Review Ticket',
      resolvedStat: 'Resolved',
      openStat: 'Open',
      inProgressStat: 'In Progress',
      earnedXpStat: 'Ticket Queue',
      estMinSuffix: 'min',
      requesterPrefix: 'Team',
      unitPrefix: 'Unit',
    },
  },

  tr: {
    common: {
      runSql: 'SQL Çalıştır',
      running: 'Çalıştırılıyor...',
      resetDb: 'VT Sıfırla',
      copy: 'Kopyala',
      copySql: 'SQL Kopyala',
      copied: 'Kopyalandı',
      close: 'Kapat',
      save: 'Kaydet',
      cancel: 'İptal',
      delete: 'Sil',
      back: 'Geri',
      next: 'Sonraki',
      previous: 'Önceki',
      all: 'Tümü',
      rows: 'satır',
      cols: 'sütun',
      ms: 'ms',
      openInSandbox: 'Çalışma Alanında Aç',
      insert: 'Ekle',
      xp: 'XP',
      solved: 'Çözüldü',
      completed: 'Tamamlandı',
      guest: 'Misafir',
      signOut: 'Çıkış Yap',
      signIn: 'Giriş Yap',
      beginner: 'Başlangıç',
      intermediate: 'Orta',
      advanced: 'İleri',
      expert: 'Uzman',
      freeSandbox: 'Serbest Alan',
      dataset: 'Veri Seti',
      tier: 'Seviye',
      difficulty: 'Zorluk',
      rankEasy: 'Kolay',
      rankNormal: 'Orta',
      rankExpert: 'Uzman',
      primaryKey: 'PK',
      foreignKey: 'FK',
    },
    header: {
      brandSubtitle: 'SQL Akademi',
      navAcademy: 'Akademi',
      navDatasets: 'Veri Setleri',
      navScenarios: 'Senaryolar',
      navProgress: 'İlerleme',
      navLeaderboard: 'Liderlik Tablosu',
      subLearnConcepts: '1. Kavramları Öğren',
      subSolveChallenges: '2. Görevleri Çöz',
      subTickets: 'Ticket Kuyruğu',
      subFreeSandbox: '3. Serbest Çalışma Alanı',
      offlineReadyBanner: 'Uygulama önbelleğe alındı — SQLite motoru ve tüm dersler %100 çevrimdışı çalışır.',
      offlineActiveBanner: 'Çevrimdışı mod aktif — SQLite motoru ve dersler yerel olarak çalışıyor.',
      dismiss: 'Kapat',
      switchToLight: 'Açık temaya geç',
      switchToDark: 'Koyu temaya geç',
      languageTooltip: 'Dil değiştir (EN / TR)',
      signInToSave: 'Giriş Yap',
    },
    lessons: {
      eyebrow: 'Sıfırdan Uzmanlığa Yapılandırılmış SQL Yol Haritası',
      title: 'Etkileşimli SQL Kavram Dersleri',
      subtitle:
        'Değerlendirmeli görevlere geçmeden önce eğitmen brifingleri, adım adım sorgu inşası ve canlı SQLite yürütmesiyle her ifadeyi derinlemesine öğrenin.',
      completedCount: 'Tamamlanan Ders',
      lessonProgress: 'Ders',
      allTiers: 'Tüm Seviyeler',
      tierLabel: 'Seviye',
      instructorBrief: 'Eğitmen Brifingi',
      whyItMatters: 'Neden Önemli?',
      mentalModel: 'Zihinsel Model',
      whereUsedInIndustry: 'Sektörde Kullanım Alanları',
      prerequisite: 'Ön Koşul',
      stepByStepTitle: 'Adım Adım Etkileşimli Sorgu İnşası',
      stepByStepSubtitle:
        'Sorgunun ifade ifade nasıl oluşturulduğunu inceleyin ve her aşamayı canlı çalıştırın.',
      stepLabel: 'Adım',
      loadStep: 'Editöre Yükle',
      runStep: 'Adımı Canlı Çalıştır',
      clauseBreakdownTitle: 'İfade ve Anahtar Kelime Çözümlemesi',
      roleLabel: 'Görev',
      plainMeaning: 'Sade Açıklama',
      watchOut: 'Dikkat Edilecek Nokta',
      deepDiveTitle: 'Derinlemesine Mekanikler',
      syntaxRefTitle: 'Sözdizimi Referansı',
      commonMistakesTitle: 'Sık Yapılan Hatalar ve Çözümler',
      mistakeLabel: 'Hata',
      whyHappensLabel: 'Neden başarısız olur',
      fixLabel: 'Doğru Kullanım',
      keyTakeawaysTitle: 'Temel Çıkarımlar',
      examplesTitle: 'Etkileşimli Canlı Örnekler',
      loadAndRunExample: 'Örneği Yükle ve Çalıştır',
      livePlaygroundTitle: 'Canlı Ders SQL Çalışma Alanı',
      resultsTab: 'Sonuçlar',
      executionTab: 'Yürütme Planı',
      schemaTab: 'Şema',
      noRowsYet: 'Sorgu 0 satır döndürdü.',
      emptyQueryRunPrompt: 'Canlı SQLite çıktısını görmek için bir ders adımını veya örneği çalıştırın.',
      knowledgeCheckTitle: 'Eğitmen Bilgi Kontrolü',
      checkAnswer: 'Cevabı Kontrol Et',
      correctFeedback: 'Doğru! Harika bir analitik akıl yürütme.',
      incorrectFeedback: 'Tam değil — aşağıdaki eğitmen açıklamasını inceleyip tekrar deneyin.',
      markCompleteBtn: 'Dersi Tamamlandı İşaretle (+25 XP)',
      completedBadge: 'Ders Tamamlandı',
      goToChallenges: 'Görevlere Geç',
      practiceInChallenges: 'Görevlerde Uygula',
      prevLesson: 'Önceki Ders',
      nextLesson: 'Sonraki Ders',
      activeDatasetLabel: 'Ders Veri Seti',
    },
    workbench: {
      learnLessonsBtn: 'Dersleri İncele',
      challengeListTitle: 'Müfredat Görevleri',
      allTiers: 'Tüm Seviyeler',
      allRanks: 'Tüm Dereceler',
      challengeCountLabel: 'Görev',
      sandboxModeTitle: 'Serbest SQL Çalışma Alanı',
      sandboxModeSubtitle:
        '6 çok tablolu veri seti üzerinde serbestçe SQL yazın ve canlı D3 sorgu yürütme planlarını inceleyin.',
      datasetLabel: 'Veri Seti',
      dialectLabel: 'SQL Türü',
      tabBriefTutor: 'Görev & Eğitmen',
      tabSchema: 'Şema',
      tabProTips: 'Pro İpuçları',
      tabSqlTypes: 'SQL Türleri',
      realWorldBrief: 'Gerçek Dünya Senaryosu',
      taskPrompt: 'Görev Gereksinimi',
      expectedColumns: 'Beklenen Çıktı Sütunları',
      orderedOutputRequired: 'Kesin sıralama zorunlu (ORDER BY)',
      tutorGuideTitle: 'Rehberli SQL Eğitmeni (Kopyasız)',
      tutorNoSpoilerNote: 'Çözümü göstermeden ifade mimarisini ve kalıpları açıklar.',
      mentalModelLabel: 'Zihinsel Model',
      clauseArchitectureLabel: 'İfade Mimarisi Taslağı',
      verificationChecklistLabel: 'Gönderim Öncesi Kontrol Listesi',
      commonPitfallsLabel: 'Sık Düşülen Tuzaklar',
      progressiveHintsTitle: 'Aşamalı Eğitmen İpuçları',
      revealHint: 'Sonraki İpucunu Aç',
      allHintsRevealed: '3 ipucu kademesinin tamamı açıldı.',
      hintTier1: 'Kavram İpucu',
      hintTier2: 'Yapı Kalıbı',
      hintTier3: 'Yapı Kontrol Listesi',
      freeSandboxTutorTitle: 'Serbest SQL Keşif Alanı',
      freeSandboxTutorBody:
        'SELECT, CTE, Pencere Fonksiyonları, CREATE INDEX ve çoklu lehçe sözdizimi ile özgürce denemeler yapın. Her çalıştırma D3 Yürütme Grafiğini ve Pro İpuçlarını günceller.',
      samplePromptsLabel: 'Önerilen Keşif Soruları',
      loadSamplePrompt: 'Şema Tablolarını İncele',
      editorHeaderChallenge: 'Görev SQL Editörü',
      editorHeaderSandbox: 'Çalışma Alanı SQL Editörü',
      snippetsBtn: 'Kalıplar',
      formatBtn: 'Biçimlendir',
      verifyBtn: 'Gönder & Doğrula',
      verifying: 'Doğrulanıyor...',
      lintClean: 'Sözdizimi Temiz',
      lintErrors: 'hata',
      lintWarnings: 'uyarı',
      dialectBridgeActive: 'Çoklu lehçe dönüştürücü aktif',
      outputResultsTab: 'Sorgu Sonuçları',
      outputVisualizerTab: 'Yürütme Görselleştirici',
      outputExpectedTab: 'Beklenen Çıktı',
      outputHistoryTab: 'Geçmiş',
      verificationPassedTitle: 'Görev Başarıyla Tamamlandı',
      verificationFailedTitle: 'Doğrulama Geri Bildirimi',
      expectedPreviewIntro: 'Çözümünüzün üretmesi gereken hedef şema ve örnek ilk satırlar:',
      noExpectedPreview: 'Beklenen şema karşılaştırmasını görmek için bir sorgu gönderin veya görevi tamamlayın.',
      emptyResultBanner: 'Sorgu 0 satır döndürdü.',
      runPromptPlaceholder: 'Sorguyu çalıştırmak ve D3 yürütme grafiğini incelemek için SQL Çalıştır butonuna (veya Ctrl/Cmd + Enter) basın.',
      historyEmpty: 'Bu oturumda henüz sorgu çalıştırılmadı.',
      historyPassed: 'Başarılı',
      historyFailed: 'Düzenleme Gerekli',
      historySandboxRun: 'Serbest Çalıştırma',
      loadIntoEditor: 'SQL Yükle',
      prevChallenge: 'Önceki',
      nextChallenge: 'Sonraki',
      customScenarioBadge: 'Özel Pratik Senaryosu',
      exitScenarioBtn: 'Müfredata Dön',
      shortcutHint: 'Çalıştırmak için Ctrl/Cmd + Enter',
      challengeSolvedToast: 'Görev doğrulandı!',
      xpMeterLabel: 'Canlı XP Ödül Ölçeri',
      baseRewardLabel: 'Temel',
      deductionsLabel: 'Yardım Kesintisi',
      cleanBonusLabel: 'Temiz Çözüm',
      netEarnableLabel: 'Net Ödül',
      alreadySolvedNote: 'Zaten çözüldü — tüm eğitmen açıklamaları ve ipuçları inceleme için ücretsiz açıldı.',
      unlockExplanationBtn: 'Açıklamayı Aç (-15 XP)',
      explanationCostNote: 'İsteğe bağlı açıklamaları açmak veya EXPLAIN: [kavram] komutunu kullanmak her biri için ödülden -15 XP düşer.',
      ticketBadgeLabel: 'Mühendislik Ticket’ı',
      requesterTeamLabel: 'Talep Eden Ekip',
      acceptanceCriteriaLabel: 'Kabul Kriterleri',
      saveDraftBtn: 'Taslağı Kaydet',
      draftSavedToast: 'Taslak yerel olarak kaydedildi',
      nextOpenTicketBtn: 'Sıradaki Açık Ticket',
      backToQueueBtn: 'Ticket Kuyruğu',
      hintCostFmt: '-{cost} XP',
    },
    execution: {
      loading: 'SQL yürütme aşamaları ve fiziksel sorgu planı analiz ediliyor...',
      emptyTitle: 'Gerçek zamanlı yürütme hattını incelemek için bir sorgu çalıştırın',
      emptyBody:
        'SQLite motorunun FROM, JOIN, WHERE, GROUP BY, HAVING, WINDOW, SELECT ve ORDER BY aşamalarını adım adım nasıl işlediğini fiziksel EXPLAIN QUERY PLAN ağacıyla izleyin.',
      tabGraph: 'Yürütme Grafiği (D3)',
      tabLogical: 'Mantıksal Akış',
      tabPhysical: 'Fiziksel Plan (EXPLAIN)',
      resetToStep1: '1. Adıma Sıfırla',
      prevStep: 'Önceki Adım',
      pause: 'Duraklat',
      stepPlay: 'Adım Adım Oynat',
      nextStep: 'Sonraki Adım',
      stageOf: 'Aşama {order} / {total}',
      logicalOrder: 'Mantıksal Yürütme Sırası',
      activeSet: 'Aktif küme:',
      rowsLabel: 'satır',
      liveSnapshotTitle: 'Canlı Ara Veri Kesiti (bu aşamadaki en fazla 6 satır)',
      zeroRowsSurvive: 'Bu aşamadan 0 satır geçti.',
      noPhysicalPlan: 'Bu ifade için fiziksel EXPLAIN QUERY PLAN ağacı oluşturulamadı.',
      diagnosticsTitle: 'Sorgu Planlayıcı Tanıları ve Optimizasyon Notları',
      statusOptimalIndexed: 'Optimum · İndeksli',
      statusHeavyScan: 'Yoğun · Tam Tarama',
      statusModerateBuffer: 'Orta · Ara Bellek',
      graphNoTree: 'Bu ifadeden ilişkisel operatör ağacı türetilemedi.',
      legendTableScan: 'Tablo Taraması',
      legendIndexSeek: 'İndeks Arama',
      legendJoin: 'Birleştirme (Join)',
      legendFilter: 'Filtre',
      legendAggWindow: 'Kümeleme / Pencere',
      zoomOut: 'Uzaklaştır',
      zoomIn: 'Yakınlaştır',
      fitView: 'Ekrana Sığdır',
      graphFooterHint: 'Kaydırmak için sürükleyin · Yakınlaştırmak için kaydırın · İncelemek için düğüme tıklayın',
      outputRowsSuffix: 'çıktı satırı',
      vsPriorStep: 'önceki adıma göre',
      statusOptimalCost: 'Optimum · Düşük Maliyet',
      statusModerateBuffered: 'Orta · Tamponlu',
      intermediateSampleTitle: 'Ara Çıktı Örneği (bu operatörden çıkan en fazla 6 satır)',
      zeroRowsExit: 'Bu operatörden 0 satır çıktı.',
    },
    proTips: {
      eyebrow: 'Akademi Pro İpuçları · Canlı Sorgu Danışmanı',
      title: 'Bağlamsal Performans Optimizasyonu',
      highLabel: 'Yüksek',
      recLabel: 'Öneri',
      cleanLabel: 'Temiz',
      summaryAnalyzing: 'Canlı SQL sorgunuzu',
      summaryLivePlan: 'şema kısıtları ve canlı EXPLAIN QUERY PLAN planıyla analiz eder',
      summaryStaticRules: 'şema kısıtları ve statik SARGability kurallarıyla analiz eder (canlı EXPLAIN taramaları için SQL Çalıştır’a tıklayın)',
      catAll: 'Tümü',
      catIndexing: 'İndeksleme',
      catProjection: 'Projeksiyon',
      catSargability: 'SARGability',
      catJoins: 'Birleştirme & Kardinalite',
      catAggWindows: 'Kümeleme & Pencere',
      catQueryPlan: 'Sorgu Planı',
      badgeOptimal: 'Optimum',
      badgeHighImpact: 'Yüksek Etki',
      badgeRecommended: 'Önerilen',
      badgeProTip: 'Pro İpucu',
      detectedLabel: 'Tespit Edilen:',
      whyItMattersLabel: 'Neden önemli:',
      recommendedIndexDdl: 'Önerilen İndeks DDL',
      optimizedPattern: 'Optimize Edilmiş Kalıp',
      applyOptimizedSql: 'Optimize Edilmiş SQL’i Uygula',
      createIndexAndReanalyze: 'İndeks Oluştur & Planı Yeniden Analiz Et',
      labTitle: 'Optimizasyon Laboratuvarı · Klasik Hataları Test Et:',
    },
    schema: {
      schemaSuffix: 'Şeması',
      foreignKeyPaths: 'Yabancı Anahtar (Foreign Key) Bağlantı Yolları',
      insertTableTooltip: 'Editöre eklemek için tıklayın',
      colsSuffix: 'sütun',
    },
    snippets: {
      drawerAria: 'SQL Kalıp Kütüphanesi',
      schemaSuffix: 'şeması',
      title: 'SQL Kalıp Kütüphanesi',
      closeAria: 'Kalıp Kütüphanesini Kapat',
      searchPlaceholder: 'Tarih İşleme, CTE, Join veya Pencere fonksiyonları ara...',
      emptyMatch: '"{search}" ile eşleşen SQL kalıbı bulunamadı. Aramayı temizleyin veya kategori değiştirin.',
      tipPrefix: 'İpucu:',
      insertAtCursor: 'İmlece Ekle',
      loadAndRun: 'Yükle & Çalıştır',
      replaceEditor: 'Editöre Aktar',
      catAll: 'Tümü',
      catDateHandling: 'Tarih İşleme',
      catCte: 'Ortak Tablo İfadeleri (CTE)',
      catComplexJoins: 'Karmaşık Birleştirmeler',
      catWindowFunctions: 'Pencere Fonksiyonları',
      catAggNulls: 'Kümeleme & NULL Yönetimi',
    },
    sqlTypes: {
      title: 'SQL Türleri, Alt Diller ve Lehçeler',
      subtitle:
        '5 SQL komut ailesini (DQL, DDL, DML, TCL, DCL), sütun veri tiplerini ve veritabanı motorları arasındaki sözdizimi farklarını keşfedin.',
      tabStatements: 'SQL Kategorileri (5)',
      tabDatatypes: 'Sütun Veri Tipleri',
      tabDialects: 'SQL Lehçeleri (5)',
      commandsLabel: 'Komutlar:',
      syntaxProfileSuffix: 'Sözdizimi Profili',
      rowLimit: 'Satır Limiti',
      autoIncrementId: 'Otomatik Artan ID',
      stringConcat: 'Metin Birleştirme',
      dateTruncation: 'Tarih Yuvarlama',
      booleanType: 'Mantıksal Tip',
      nullFallback: 'NULL Yedeği',
      dialectExampleLabel: 'Lehçe Sorgu Örneği',
      loadExample: 'Örneği Yükle',
    },
    datasetsView: {
      eyebrow: '6 Gerçek Dünya İlişkisel Veritabanı',
      title: 'Etkileşimli Veri Seti Gezgini',
      subtitle:
        'Çalışma alanında sorgu yazmaya başlamadan önce normalize şemaları, yabancı anahtar ilişkilerini ve 1.200+ satırlık canlı veritabanı önizlemelerini inceleyin.',
      tablesLabel: 'Tablo',
      rowsLabel: 'Kayıtlı Satır',
      samplePromptsTitle: 'Yanıtlayabileceğiniz Analitik Sorular',
      openInSandbox: 'Çalışma Alanında Keşfet',
      livePreviewTitle: 'Canlı Tablo Örneği (5 Satır)',
      loadingPreview: 'Örnek satırlar yükleniyor...',
      tableSchemaTitle: 'Tablolar ve Sütunlar',
      clickToQuery: 'Satırları önizlemek için bir tabloya tıklayın',
      pkTag: 'PK',
      fkTag: 'FK',
      nullTag: 'BOŞ OLABİLİR',
      scaleLabel: 'Tam ölçekli veri seti',
    },
    scenariosView: {
      eyebrow: 'Kişiselleştirilmiş Pratik & Topluluk Alıştırmaları',
      title: 'Senaryo Stüdyosu',
      subtitle:
        'Kariyer odaklı paketleri başlatın, seçtiğiniz veri seti için anında hedefe yönelik alıştırmalar üretin veya kendi doğrulanmış SQL görevlerinizi oluşturun.',
      careerPacksTitle: 'Kariyer Odaklı SQL Paketleri',
      careerPacksSubtitle: 'Gerçek veri rollerine göre düzenlenmiş görev serileri.',
      launchChallenge: 'Paketi Aç',
      tailoredTitle: 'Kişisel Pratik Üreteci',
      tailoredSubtitle: 'Bir veri seti ve SQL becerisi seçerek anında doğrulanmış bir alıştırma üretin.',
      targetDataset: 'Hedef Veri Seti',
      learningGoal: 'Öğrenme Hedefi',
      generateDrillBtn: 'Alıştırma Üret ve Aç',
      createCustomBtn: 'Özel Senaryo Oluştur',
      builderTitle: 'Özel Senaryo Oluşturucu',
      fieldTitle: 'Senaryo Başlığı',
      fieldTitlePlaceholder: 'ör. Yüksek Tutarlı Tekrar Müşteri Analizi',
      fieldGoal: 'Beceri Odağı',
      fieldDifficulty: 'Zorluk',
      fieldPrompt: 'Görev Açıklaması',
      fieldPromptPlaceholder: 'Beklenen sütunları, filtreleme koşullarını ve sıralama düzenini açıklayın...',
      fieldStarterSql: 'Başlangıç SQL’i (İsteğe bağlı)',
      fieldSolutionSql: 'Referans Çözüm SQL’i (SQLite ile Doğrulanır)',
      fieldHint: 'Eğitmen İpucu',
      fieldHintPlaceholder: 'Tam sorguyu vermeden yol gösteren kısa ipucu...',
      validateAndSaveBtn: 'SQL’i Doğrula ve Senaryoyu Kaydet',
      validatingBtn: 'Çözüm Doğrulanıyor...',
      validationSuccess: 'Referans SQL başarıyla doğrulandı ve senaryo kaydedildi!',
      validationErrorPrefix: 'Referans SQL doğrulanamadı:',
      libraryTitle: 'Kayıtlı ve Üretilmiş Senaryolar',
      filterAllDatasets: 'Tüm Veri Setleri',
      emptyLibrary: 'Mevcut filtreyle eşleşen senaryo bulunamadı.',
      openPractice: 'Çalışma Alanında Pratik Yap',
      createdBy: 'Oluşturan:',
    },
    progressView: {
      eyebrow: 'Kişisel İlerleme & Beceri Hakimiyeti',
      title: 'Öğrenci İlerleme Paneli',
      subtitle: 'XP artışınızı, seviye ilerlemenizi, ders tamamlama durumunuzu ve kazandığınız SQL rozetlerini takip edin.',
      rankLabel: 'Mevcut SQL Rütbesi',
      totalXpLabel: 'Toplam Deneyim Puanı',
      xpToNext: 'Sonraki rütbeye {n} XP',
      maxRankReached: 'En Yüksek Rütbeye Ulaşıldı',
      challengesSolved: 'Çözülen Görev',
      lessonsCompleted: 'Tamamlanan Ders',
      currentStreak: 'Çözüm Serisi',
      badgesUnlocked: 'Açılan Rozet',
      tierBreakdownTitle: 'Müfredat Seviye İlerlemesi',
      tierBreakdownSubtitle: '5 zorluk seviyesindeki (36 değerlendirmeli görev) tamamlanma durumu.',
      masteryChartTitle: 'Beceri Seviyesi Dağılımı (%)',
      masteryChartSubtitle: 'Çözülen görevlerin SQL seviyelerine göre görsel dağılımı.',
      solvedMetric: 'çözüldü',
      badgesSectionTitle: 'Başarı Rozetleri',
      badgesSectionSubtitle: 'Görevleri çözdükçe, veri setlerini keşfettikçe ve sorgu planlarını optimize ettikçe otomatik açılır.',
      unlockedStatus: 'Kazanıldı',
      lockedStatus: 'Kilitli',
      datasetsExploredLabel: 'Keşfedilen Veri Seti',
    },
    leaderboardView: {
      eyebrow: 'Küresel Topluluk Sıralaması',
      title: 'QueryCraft Liderlik Tablosu',
      subtitle: 'SQL geliştiricileri arasında XP, çözülen görev, seri ve ustalık rütbelerini karşılaştırın.',
      filterAll: 'Tüm Roller',
      rankCol: 'Sıra',
      learnerCol: 'Öğrenci',
      roleCol: 'Rol',
      tierCol: 'SQL Rütbesi',
      solvedCol: 'Çözülen',
      streakCol: 'Seri',
      xpCol: 'XP',
      youBadge: 'Siz',
      guestNote: 'Liderlik tablosu profilinizi özelleştirmek için bir kullanıcı adıyla giriş yapın.',
    },
    authModal: {
      titleSignIn: 'QueryCraft’a Giriş Yap',
      titleCreate: 'Öğrenci Profili Oluştur',
      subtitle: 'XP puanlarınızı, çözdüğünüz görevleri, ders ilerlemenizi ve özel senaryolarınızı yerel olarak kaydedin.',
      tabSignIn: 'Giriş Yap',
      tabCreate: 'Hesap Oluştur',
      displayNameLabel: 'Görünen Ad',
      displayNamePlaceholder: 'ör. Deniz Kaya',
      emailLabel: 'E-posta (İsteğe bağlı)',
      emailPlaceholder: 'adiniz@sirket.com',
      roleLabel: 'Öğrenme Rolü',
      roles: {
        analyst: 'Veri Analisti',
        engineer: 'Yazılım / Veri Mühendisi',
        student: 'Öğrenci / Kariyer Değiştiren',
        scientist: 'Veri Bilimcisi',
      },
      submitSignIn: 'Giriş Yap ve Eşitle',
      submitCreate: 'Profil Oluştur',
      continueGuest: 'Misafir Olarak Devam Et',
      nameRequiredError: 'Lütfen en az 2 karakterlik bir görünen ad girin.',
      demoNote: 'Profiller cihazınızda/tarayıcınızda yerel olarak saklanır; böylece her şey çevrimdışı çalışmaya devam eder.',
    },
    pwaModal: {
      getAppBtn: 'Uygulamayı İndir',
      installedBtn: 'Uygulama Kuruldu',
      modalTitle: 'QueryCraft’ı Çevrimdışı Kur',
      modalSubtitle: 'Yerel uygulama paketlerini indirin veya çevrimdışı Web Uygulaması (PWA) olarak yükleyin.',
      androidSectionTitle: 'Android Paketi (.apk)',
      androidBadge: 'Android 8+',
      androidReadyDesc: 'Tüm dersleri, görevleri ve yerel SQLite motorunu içeren çevrimdışı Android uygulaması.',
      androidMissingDesc: 'APK paketi şu anda bu sunucuda kullanılamıyor.',
      downloadApkBtn: '.apk İndir',
      windowsSectionTitle: 'Windows Masaüstü (.exe)',
      windowsBadge: 'Windows 10/11 x64',
      windowsReadyDesc: 'Dahili çevrimdışı SQLite akademi sunucusuyla taşınabilir Windows başlatıcısı — kurulum gerektirmez.',
      windowsMissingDesc: 'Windows .exe derlemesi şu anda bu sunucuda kullanılamıyor.',
      downloadExeBtn: '.exe İndir',
      webPwaTitle: 'Web / Mobil PWA',
      webPwaBadge: 'Anında Çevrimdışı Önbellek',
      webPwaReadyDesc: 'Gecikmesiz çevrimdışı erişim için doğrudan masaüstünüze veya ana ekranınıza yükleyin.',
      webPwaManualDesc: 'Çevrimdışı erişim için tarayıcı menüsünden "QueryCraft’ı Yükle" veya "Ana Ekrana Ekle" seçeneğini kullanın.',
      installPwaBtn: 'Web Uygulamasını Yükle',
      alreadyInstalledText: 'Uygulama zaten bağımsız masaüstü/uygulama modunda çalışıyor.',
      iosInstallHint: 'iOS Safari’de: Paylaş → "Ana Ekrana Ekle" dokunun.',
      copyLinkBtn: 'Bağlantıyı Kopyala',
      linkCopied: 'Bağlantı Kopyalandı!',
      sizeUnitKb: 'KB',
      sizeUnitMb: 'MB',
      offlineBadge: '%100 Çevrimdışı Motor',
    },
    studyPlan: {
      tabLabel: 'Eğitim Planı',
      eyebrow: 'Doğrudan Eğitim Planı · 10 Ünite · 36 Yapı Dersi · 150 Ticket',
      title: 'Adım Adım SQL Müfredat Yol Haritası',
      subtitle:
        '10 aşamalı üniteye ayrılmış 36 sıralı SQL yapı modülünü takip edin. Önce her dersin 4+ canlı örneğini ve yürütme analizini tamamlayın, ardından eşleştirilmiş görevleri ve 150 sıfır-kopya mühendislik ticket’ını çözün.',
      nextUpKicker: 'Sıradaki Önerilen Adım',
      nextUpLessonType: 'Adım 1 · Kavram Dersi ve Adım Adım Uygulama',
      nextUpChallengeType: 'Adım 2 · Eşleştirilmiş SQL Pratik Görevi',
      nextUpCompleteTitle: '72 Eğitim Planı Adımının Tamamı Tamamlandı',
      nextUpCompleteDesc:
        '10 ünitedeki 36 yapı dersini ve 36 değerlendirmeli görevi başarıyla bitirdiniz. 150 Ticket’lık Mühendislik Kuyruğunda çözmeye veya Serbest Çalışma Alanında denemeye devam edebilirsiniz.',
      startNextLessonBtn: 'Sıradaki Derse Başla',
      startNextChallengeBtn: 'Sıradaki Görevi Çöz',
      reviewCapstoneBtn: 'Ticket Kuyruğunu Aç',
      overallProgressLabel: 'Müfredat İlerlemesi',
      milestonesLabel: 'adım',
      lessonsStat: 'Dersler',
      challengesStat: 'Görevler',
      modulePrefix: 'Modül',
      stepLessonLabel: '1. SQL Yapı Dersi',
      stepChallengeLabel: '2. Eşleştirilmiş Görevler',
      stepLabOnlyLabel: '2. Etkileşimli Laboratuvar & Ticket’lar',
      statusCompleted: 'Tamamlandı',
      statusInProgress: 'Devam Ediyor',
      statusUpcoming: 'Sırada',
      openLessonBtn: 'Dersi Aç',
      reviewLessonBtn: 'Dersi Tekrar Et',
      openChallengeBtn: 'Görevi Aç',
      openSandboxLabBtn: 'Laboratuvarı Alanda Aç',
      cheatSheetFocusLabel: 'Referans sözdizimi:',
      openCheatSheetBtn: 'Hızlı Başvuruyu Aç',
      allModulesHeading: '10 Ünite · 36 Modüllü Doğrudan İlerleme Planı',
      openTicketsBtn: 'Ticket’ları Aç',
      pairedTicketsLabel: 'Mühendislik Ticket’ları',
    },
    ticketQueue: {
      eyebrow: 'Üretim Mühendisliği Kuyruğu · 150 SQL Ticket (10 Ünite × 15 Görev)',
      title: 'SQL Mühendislik Ticket Kuyruğu',
      subtitle:
        '6 gerçek veri seti genelinde sıfır-kopya mühendislik ticket’larını üstlenin. Yardımsız çözümler +25 XP Temiz Çözüm bonusu kazandırır; EXPLAIN: [kavram] talepleri ve ipuçları ödülden canlı olarak -15 XP düşer.',
      claimNextBtn: 'Sıradaki Açık Ticket’ı Al',
      searchPlaceholder: 'Ticket kodu (QC-101), başlık, SQL yapısı veya ekip ara...',
      filterAllDatasets: 'Tüm Veri Setleri',
      filterAllUnits: 'Tüm Üniteler',
      filterAllPriorities: 'Tüm Öncelikler',
      filterAllRanks: 'Tüm Dereceler',
      filterAllStatuses: 'Tüm Durumlar',
      statusOpen: 'Açık',
      statusInProgress: 'Taslakta',
      statusResolved: 'Çözüldü',
      emptyState: 'Mevcut filtrelerle eşleşen ticket bulunamadı. 150 ticket’ı görmek için filtreleri temizleyin.',
      openTicketBtn: 'Ticket’ı Üstlen',
      continueTicketBtn: 'Taslağa Devam Et',
      reviewTicketBtn: 'Ticket’ı İncele',
      resolvedStat: 'Çözülen',
      openStat: 'Açık',
      inProgressStat: 'Taslakta',
      earnedXpStat: 'Ticket Kuyruğu',
      estMinSuffix: 'dk',
      requesterPrefix: 'Ekip',
      unitPrefix: 'Ünite',
    },
  },
};
