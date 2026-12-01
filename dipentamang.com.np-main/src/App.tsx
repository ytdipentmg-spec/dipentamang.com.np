import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header.tsx';
import { Footer } from './components/common/Footer.tsx';
import { HomePage } from './components/pages/HomePage.tsx';
import { HowItWorksPage } from './components/pages/HowItWorksPage.tsx';
import { PracticeHubPage } from './components/pages/PracticeHubPage.tsx';
import { PlansPricingPage } from './components/pages/PlansPricingPage.tsx';
import { MySpacePage } from './components/pages/MySpacePage.tsx';
import { MyReportsPage } from './components/pages/MyReportsPage.tsx';
import { ContactPage } from './components/pages/ContactPage.tsx';
import { TermsAndConditionsPage } from './components/pages/TermsAndConditionsPage.tsx';
import { PrivacyPolicyPage } from './components/pages/PrivacyPolicyPage.tsx';
import { AdminPanel } from './components/admin/AdminPanel.tsx';

// Test Engines
import { SpeakingTest } from './components/test-engines/SpeakingTest.tsx';
import { WritingTest } from './components/test-engines/WritingTest.tsx';
import { ReadingTest } from './components/test-engines/ReadingTest.tsx';
import { ListeningTest } from './components/test-engines/ListeningTest.tsx';

// Modals
import { AboutDeveloperModal } from './components/modals/AboutDeveloperModal.tsx';
import { SoundSettingsModal } from './components/modals/SoundSettingsModal.tsx';
import { ThemeCustomizerModal } from './components/modals/ThemeCustomizerModal.tsx';
import { TemporaryNoticeModal } from './components/modals/TemporaryNoticeModal.tsx';
import { PayAndVerifyModal } from './components/modals/PayAndVerifyModal.tsx';
import { TestReportModal } from './components/modals/TestReportModal.tsx';
import { SampleReportModal } from './components/modals/SampleReportModal.tsx';
import { CertificateModal } from './components/modals/CertificateModal.tsx';
import { AuthModal } from './components/modals/AuthModal.tsx';
import { ProgressModal } from './components/modals/ProgressModal.tsx';
import { SkillCompletedModal } from './components/modals/SkillCompletedModal.tsx';
import { AssessmentSkillSelectorModal } from './components/modals/AssessmentSkillSelectorModal.tsx';

import {
  User,
  PlanOption,
  SkillType,
  TestAttempt
} from './types/index.ts';
import {
  initializeStorageIfNeeded,
  getCurrentUser,
  setCurrentUser,
  updateUser,
  getTemporaryNotice,
  isTemporaryNoticeDismissed,
  getTestQuestionsSnapshot,
  getAllAttempts,
  saveAttempt,
  setAllAttempts,
  resetPaidPlanSession,
  getThemeMode,
  applyThemeToDocument,
  getPlanRemainingTime,
  resolveUserPlanKey
} from './services/storage.ts';

export default function App() {
  const [initialized, setInitialized] = useState(false);
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('home');

  // Modals state
  const [showAboutDev, setShowAboutDev] = useState(false);
  const [showSoundSettings, setShowSoundSettings] = useState(false);
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false);
  const [showTemporaryNotice, setShowTemporaryNotice] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showSampleReport, setShowSampleReport] = useState(false);
  const [authModalConfig, setAuthModalConfig] = useState<{ open: boolean; mode: 'signin' | 'signup' }>({
    open: true,
    mode: 'signin'
  });
  const [payModalConfig, setPayModalConfig] = useState<{ open: boolean; plan: PlanOption | null }>({
    open: false,
    plan: null
  });
  const [reportModalConfig, setReportModalConfig] = useState<{ open: boolean; attempt: TestAttempt | null }>({
    open: false,
    attempt: null
  });
  const [certModalConfig, setCertModalConfig] = useState<{ open: boolean; attempt: TestAttempt | null }>({
    open: false,
    attempt: null
  });
  const [skillCompletedConfig, setSkillCompletedConfig] = useState<{
    open: boolean;
    attempt: TestAttempt | null;
    completedSkills: SkillType[];
    isPractice: boolean;
  }>({
    open: false,
    attempt: null,
    completedSkills: [],
    isPractice: true
  });
  const [assessmentSelectorConfig, setAssessmentSelectorConfig] = useState<{
    open: boolean;
    planKey: string;
    planName: string;
  }>({
    open: false,
    planKey: 'full',
    planName: 'Full Plan (With Offers)'
  });

  // Active Test Engine state
  const [activeTest, setActiveTest] = useState<{
    skill: SkillType;
    isPractice: boolean;
    planKey?: string;
    planName?: string;
  } | null>(null);
  const [planNoticeBanner, setPlanNoticeBanner] = useState<string | null>(null);

  // Initialize data on mount
  useEffect(() => {
    initializeStorageIfNeeded();
    const user = getCurrentUser();
    setCurrentUserState(user);
    applyThemeToDocument(getThemeMode());
    setInitialized(true);

    // Show login page at webpage start if not authenticated
    if (user) {
      setAuthModalConfig((prev) => ({ ...prev, open: false }));
      const notice = getTemporaryNotice();
      if (notice.active && !isTemporaryNoticeDismissed(notice.id, user.id)) {
        setShowTemporaryNotice(true);
      }
    } else {
      setAuthModalConfig({ open: true, mode: 'signin' });
    }
  }, []);

  // Listen to storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const updatedUser = getCurrentUser();
      setCurrentUserState(updatedUser);
      if (!updatedUser) {
        setAuthModalConfig({ open: true, mode: 'signin' });
      }
    };
    window.addEventListener('upskillpro_storage_changed', handleStorageChange);
    return () => window.removeEventListener('upskillpro_storage_changed', handleStorageChange);
  }, []);

  // Live candidate profile & plan status sync with server
  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;

    const checkLiveUserUpdates = async () => {
      try {
        const res = await fetch('/api/users');
        if (res.ok && isMounted) {
          const data = await res.json();
            const remoteUser = data.users.find(
              (u: User) => u.id === currentUser.id || (Boolean(u.email && currentUser.email) && u.email.toLowerCase() === currentUser.email?.toLowerCase())
            );
            if (remoteUser) {
              const hasChanged =
                remoteUser.planStatus !== currentUser.planStatus ||
                remoteUser.activePlanId !== currentUser.activePlanId ||
                remoteUser.activePlanName !== currentUser.activePlanName ||
                remoteUser.planDurationDays !== currentUser.planDurationDays ||
                remoteUser.planExpiresAt !== currentUser.planExpiresAt ||
                remoteUser.pendingPlanId !== currentUser.pendingPlanId ||
                remoteUser.discount20Applied !== currentUser.discount20Applied ||
                remoteUser.role !== currentUser.role ||
                remoteUser.name !== currentUser.name ||
                remoteUser.phone !== currentUser.phone ||
                remoteUser.passwordRaw !== currentUser.passwordRaw;

              if (hasChanged) {
                setCurrentUserState(remoteUser);
                setCurrentUser(remoteUser);
                updateUser(remoteUser, 'System');
              }
            }
        }
      } catch {
        // quiet fallback
      }
    };

    const userSyncTimer = setInterval(checkLiveUserUpdates, 2500);
    return () => {
      isMounted = false;
      clearInterval(userSyncTimer);
    };
  }, [currentUser]);

  // Immediately stop any active paid plan assessment or skill selector if Admin revokes Plan Status or plan expires
  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;
    const isPlanValid = currentUser.planStatus === 'active' && getPlanRemainingTime(currentUser).active;
    if (!isPlanValid) {
      if (assessmentSelectorConfig.open) {
        setAssessmentSelectorConfig((prev) => ({ ...prev, open: false }));
      }
      if (activeTest && !activeTest.isPractice) {
        setActiveTest(null);
        setCurrentTab('my_space');
        setPlanNoticeBanner(
          currentUser.planStatus === 'pending_verification'
            ? 'Your paid assessment was paused because your plan status is Pending Verification.'
            : currentUser.planStatus === 'expired'
            ? 'Your paid assessment stopped because your plan status is Expired Plan.'
            : 'Your paid assessment stopped because your plan status was set to No Active Plan.'
        );
      }
    }
  }, [currentUser, activeTest, assessmentSelectorConfig.open]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  // Handle Launching a Test
  const handleLaunchTest = (skill: SkillType, isPractice: boolean, planKey?: string, planName?: string) => {
    if (!isPractice && currentUser && currentUser.role !== 'admin') {
      const timeCheck = getPlanRemainingTime(currentUser);
      if (currentUser.planStatus !== 'active' || !timeCheck.active) {
        setPlanNoticeBanner('An active, verified paid plan is required to start a paid assessment.');
        setCurrentTab('plans');
        return;
      }
      const userPlanKey = resolveUserPlanKey(currentUser);
      if (userPlanKey === 'single' && skill !== 'speaking') {
        setPlanNoticeBanner('Single Plan (VIP Room) grants access to Speaking Assessment only.');
        return;
      }
    }

    setPlanNoticeBanner(null);
    setActiveTest({
      skill,
      isPractice,
      planKey,
      planName
    });
  };

  // Unified handler to open ONLY the candidate's verified chosen plan assessment
  const handleStartAssessment = (requestedPlanKey?: string) => {
    if (!currentUser) {
      setAuthModalConfig({ open: true, mode: 'signin' });
      return;
    }

    if (currentUser.role !== 'admin') {
      const timeCheck = getPlanRemainingTime(currentUser);
      if (currentUser.planStatus !== 'active' || !timeCheck.active) {
        setPlanNoticeBanner('Paid assessments are disabled until your Plan Status is set to Active Plan.');
        setCurrentTab('plans');
        return;
      }
    }

    const userPlanKey = resolveUserPlanKey(currentUser);
    const effectivePlanKey = currentUser.role === 'admin' ? (requestedPlanKey || userPlanKey) : userPlanKey;

    if (effectivePlanKey === 'single') {
      handleLaunchTest(
        'speaking',
        false,
        'single',
        currentUser.activePlanName || 'Single Plan (VIP Room)'
      );
    } else {
      const resolvedName =
        currentUser.role === 'admin'
          ? effectivePlanKey === 'exam_focus'
            ? 'Exam Focus Plan'
            : 'Full Plan (With Offers)'
          : currentUser.activePlanName ||
            (effectivePlanKey === 'exam_focus' ? 'Exam Focus Plan' : 'Full Plan (With Offers)');
      setAssessmentSelectorConfig({
        open: true,
        planKey: effectivePlanKey,
        planName: resolvedName
      });
    }
  };

  const handleTestComplete = (attempt: TestAttempt) => {
    setActiveTest(null);
    const candidateId = attempt.candidateId || currentUser?.id || 'guest';

    // Rule: "don't provide result on completion of single skill. Provide only after completion of overall (all skills) in practice and paid plan. Only except single plan active user (speaking only) in paid plan."
    const isSinglePlanPaidUser =
      !attempt.isPractice &&
      (attempt.planKey === 'single' ||
        currentUser?.activePlanId?.includes('single') ||
        currentUser?.activePlanName?.toLowerCase().includes('single'));

    if (isSinglePlanPaidUser) {
      // Single plan active user taking paid speaking assessment directly opens certificate!
      const singleAttempt: TestAttempt = {
        ...attempt,
        certificateEligible: true,
        certificateId: attempt.certificateId || `DT93V3${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      };
      saveAttempt(singleAttempt);

      setCertModalConfig({
        open: true,
        attempt: singleAttempt
      });

      // Auto reset to paid plan to start Fresh from beginning after completion of all skills
      resetPaidPlanSession(candidateId, currentUser?.name || 'Candidate');
      return;
    }

    // Check if overall (all 4 skills) are completed in this mode
    const allAttempts = getAllAttempts();
    const userModeAttempts = allAttempts.filter(
      a => a.candidateId === candidateId && a.isPractice === attempt.isPractice && (!attempt.isPractice ? !a.archived : true)
    );

    const completedSkillsSet = new Set<SkillType>();
    userModeAttempts.forEach(a => {
      if (a.skill !== 'all') {
        completedSkillsSet.add(a.skill as SkillType);
      }
    });
    // Ensure current skill is included
    completedSkillsSet.add(attempt.skill as SkillType);

    const completedSkillsList = Array.from(completedSkillsSet);
    const isAll4Completed =
      completedSkillsSet.has('reading') &&
      completedSkillsSet.has('listening') &&
      completedSkillsSet.has('speaking') &&
      completedSkillsSet.has('writing');

    if (isAll4Completed) {
      // Find the speaking attempt from this candidate's test session
      const speakingAttemptFound =
        attempt.skill === 'speaking' ? attempt : userModeAttempts.find(a => a.skill === 'speaking');

      const speakingReport: TestAttempt = speakingAttemptFound
        ? {
            ...speakingAttemptFound,
            planKey: (attempt.planKey as any) || 'full',
            planName: speakingAttemptFound.planName || 'Speaking Assessment (Full Plan)',
            skill: 'speaking',
            certificateEligible: !attempt.isPractice,
            certificateId: speakingAttemptFound.certificateId || (attempt.isPractice ? undefined : `DT93V3${Math.random().toString(36).substring(2, 6).toUpperCase()}`),
            isFullCompletedReport: false
          }
        : {
            id: 'att_spk_' + Date.now(),
            candidateId,
            candidateName: attempt.candidateName || currentUser?.name || 'Candidate',
            isPractice: attempt.isPractice,
            planKey: (attempt.planKey as any) || 'full',
            planName: 'Speaking Assessment (Full Plan)',
            skill: 'speaking',
            questionsSnapshot: [],
            answers: attempt.answers || {},
            evaluations: attempt.evaluations || {},
            scoreOutOf56: 42,
            weightedScorePercentage: 75,
            overallCefrLevel: 'B1',
            status: 'submitted',
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            certificateEligible: !attempt.isPractice,
            certificateId: !attempt.isPractice ? `DT93V3${Math.random().toString(36).substring(2, 6).toUpperCase()}` : undefined,
            isFullCompletedReport: false
          };

      const fullAttempt: TestAttempt = {
        id: 'att_full_' + Date.now(),
        candidateId,
        candidateName: attempt.candidateName || currentUser?.name || 'Candidate',
        isPractice: attempt.isPractice,
        planKey: (attempt.planKey as any) || 'full',
        planName: attempt.planName || 'Full Plan (With Offers)',
        skill: 'all',
        questionsSnapshot: attempt.questionsSnapshot || [],
        answers: { ...speakingReport.answers, ...attempt.answers },
        evaluations: { ...speakingReport.evaluations, ...attempt.evaluations },
        scoreOutOf56: Math.round(((attempt.weightedScorePercentage || 75) / 100) * 56),
        weightedScorePercentage: attempt.weightedScorePercentage || 75,
        overallCefrLevel: attempt.overallCefrLevel || 'B1',
        status: 'submitted',
        startedAt: attempt.startedAt || new Date().toISOString(),
        completedAt: new Date().toISOString(),
        durationSeconds: (attempt.durationSeconds || 1200) + (speakingReport.durationSeconds || 1200),
        certificateEligible: !attempt.isPractice,
        certificateId: attempt.isPractice ? undefined : `TZK${Math.random().toString(36).substring(2, 7).toUpperCase()}P4`,
        isFullCompletedReport: true
      };

      // Consolidate into exactly two clean reports (Full Plan mock report + Speaking only report)
      // and prune duplicate interim single-skill partial attempts from this session
      const otherAttempts = allAttempts.filter(
        a => a.candidateId !== candidateId || a.isPractice !== attempt.isPractice || a.isFullCompletedReport
      );
      setAllAttempts([fullAttempt, speakingReport, ...otherAttempts]);

      setCertModalConfig({
        open: true,
        attempt: fullAttempt
      });

      // Auto reset to paid plan to start Fresh from beginning after completion of all skills
      if (!attempt.isPractice) {
        resetPaidPlanSession(candidateId, currentUser?.name || 'Candidate');
      }
    } else {
      // DO NOT provide result on completion of single skill
      setSkillCompletedConfig({
        open: true,
        attempt,
        completedSkills: completedSkillsList,
        isPractice: attempt.isPractice
      });
    }
  };

  const handleExitTest = () => {
    if (window.confirm('Are you sure you want to exit? Incomplete secure tests may be marked cancelled.')) {
      setActiveTest(null);
    }
  };

  const handleOpenReportById = (attemptId: string) => {
    const attempts = getAllAttempts();
    const found = attempts.find(a => a.id === attemptId) || attempts[0];
    if (!found) return;

    // View Report means View Certificate -> directly open certificate in image template
    setCertModalConfig({
      open: true,
      attempt: found
    });
  };

  // Require login before accessing any field or test engine
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
        <AuthModal
          isOpen={true}
          initialMode={authModalConfig.mode}
          onClose={() => {
            if (getCurrentUser()) {
              setAuthModalConfig((prev) => ({ ...prev, open: false }));
            }
          }}
          onSuccess={() => {
            const loggedIn = getCurrentUser();
            setCurrentUserState(loggedIn);
            setAuthModalConfig((prev) => ({ ...prev, open: false }));
            if (loggedIn) {
              const notice = getTemporaryNotice();
              if (notice.active && !isTemporaryNoticeDismissed(notice.id, loggedIn.id)) {
                setShowTemporaryNotice(true);
              }
            }
          }}
        />
      </div>
    );
  }

  // If a test is active, render only the test engine under secure conditions
  if (activeTest) {
    const questionsSnapshot = getTestQuestionsSnapshot(activeTest.skill, activeTest.isPractice);

    return (
      <div className="min-h-screen relative font-sans">
        {/* Anti-cheating candidate watermark */}
        <div className="fixed bottom-2 right-2 text-[10px] text-slate-300 dark:text-slate-700 pointer-events-none select-none z-50">
          Upskill Pro Secure Session • {currentUser?.name || 'Candidate'} ({currentUser?.id || 'guest'})
        </div>

        {activeTest.skill === 'speaking' && (
          <SpeakingTest
            questions={questionsSnapshot}
            isPractice={activeTest.isPractice}
            candidateName={currentUser?.name || 'Candidate'}
            candidateId={currentUser?.id || 'guest'}
            planKey={activeTest.planKey}
            planName={activeTest.planName}
            onComplete={handleTestComplete}
            onExit={handleExitTest}
          />
        )}

        {activeTest.skill === 'writing' && (
          <WritingTest
            questions={questionsSnapshot}
            isPractice={activeTest.isPractice}
            candidateName={currentUser?.name || 'Candidate'}
            candidateId={currentUser?.id || 'guest'}
            planKey={activeTest.planKey}
            planName={activeTest.planName}
            onComplete={handleTestComplete}
            onExit={handleExitTest}
          />
        )}

        {activeTest.skill === 'reading' && (
          <ReadingTest
            questions={questionsSnapshot}
            isPractice={activeTest.isPractice}
            candidateName={currentUser?.name || 'Candidate'}
            candidateId={currentUser?.id || 'guest'}
            planKey={activeTest.planKey}
            planName={activeTest.planName}
            onComplete={handleTestComplete}
            onExit={handleExitTest}
          />
        )}

        {activeTest.skill === 'listening' && (
          <ListeningTest
            questions={questionsSnapshot}
            isPractice={activeTest.isPractice}
            candidateName={currentUser?.name || 'Candidate'}
            candidateId={currentUser?.id || 'guest'}
            planKey={activeTest.planKey}
            planName={activeTest.planName}
            onComplete={handleTestComplete}
            onExit={handleExitTest}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      {/* Universal Header Navigation */}
      <Header
        currentTab={currentTab}
        onNavigate={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSoundSettings={() => setShowSoundSettings(true)}
        onOpenThemeCustomizer={() => setShowThemeCustomizer(true)}
        onOpenAuth={(mode) => setAuthModalConfig({ open: true, mode })}
        onOpenAboutDev={() => setShowAboutDev(true)}
        onOpenProgress={() => setShowProgressModal(true)}
      />

      {/* Main Page Body Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full">
        {planNoticeBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center justify-between gap-3">
            <span>{planNoticeBanner}</span>
            <button
              type="button"
              onClick={() => setPlanNoticeBanner(null)}
              className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-200 hover:bg-rose-200 font-extrabold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {currentTab === 'home' && (
          <HomePage
            user={currentUser}
            onNavigate={(t) => {
              setCurrentTab(t);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAboutDev={() => setShowAboutDev(true)}
            onOpenSampleReport={() => setShowSampleReport(true)}
            onOpenAuth={(mode) => setAuthModalConfig({ open: true, mode })}
            onStartAssessment={handleStartAssessment}
          />
        )}

        {currentTab === 'how_it_works' && (
          <HowItWorksPage
            onNavigate={(t) => {
              setCurrentTab(t);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'practice' && (
          <PracticeHubPage
            user={currentUser}
            onLaunchSkillTest={(skill, isPractice) => handleLaunchTest(skill, isPractice)}
            onViewReport={handleOpenReportById}
          />
        )}

        {currentTab === 'plans' && (
          <PlansPricingPage
            user={currentUser}
            onPayAndVerify={(plan) => setPayModalConfig({ open: true, plan })}
            onStartAssessment={handleStartAssessment}
            onOpenAuth={() => setAuthModalConfig({ open: true, mode: 'signin' })}
          />
        )}

        {currentTab === 'my_space' && (
          <MySpacePage
            user={currentUser}
            onNavigate={(t) => {
              setCurrentTab(t);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenProgress={() => setShowProgressModal(true)}
            onOpenAuth={(mode) => setAuthModalConfig({ open: true, mode })}
            onViewReport={handleOpenReportById}
            onViewCertificate={(att) => setCertModalConfig({ open: true, attempt: att })}
            onStartAssessment={handleStartAssessment}
          />
        )}

        {currentTab === 'my_reports' && (
          <MyReportsPage
            user={currentUser}
            onViewReport={handleOpenReportById}
            onViewCertificate={(att) => setCertModalConfig({ open: true, attempt: att })}
            onOpenAuth={() => setAuthModalConfig({ open: true, mode: 'signin' })}
          />
        )}

        {currentTab === 'admin' && (
          <AdminPanel
            currentUser={currentUser}
            onExitAdmin={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'terms' && (
          <TermsAndConditionsPage onBack={() => setCurrentTab('home')} />
        )}

        {currentTab === 'privacy' && (
          <PrivacyPolicyPage onBack={() => setCurrentTab('home')} />
        )}

        {currentTab === 'contact' && (
          <ContactPage />
        )}
      </main>

      {/* Universal Footer */}
      <Footer
        onNavigate={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAboutDev={() => setShowAboutDev(true)}
      />

      {/* Universal Modals */}
      <AboutDeveloperModal
        isOpen={showAboutDev}
        onClose={() => setShowAboutDev(false)}
      />

      <SoundSettingsModal
        isOpen={showSoundSettings}
        onClose={() => setShowSoundSettings(false)}
      />

      <ThemeCustomizerModal
        isOpen={showThemeCustomizer}
        onClose={() => setShowThemeCustomizer(false)}
      />

      <TemporaryNoticeModal
        notice={getTemporaryNotice()}
        userId={currentUser?.id || 'guest'}
        isOpen={showTemporaryNotice}
        onClose={() => setShowTemporaryNotice(false)}
      />

      <ProgressModal
        user={currentUser}
        isOpen={showProgressModal}
        onClose={() => setShowProgressModal(false)}
      />

      <AuthModal
        isOpen={!currentUser || authModalConfig.open}
        initialMode={authModalConfig.mode}
        onClose={() => {
          if (getCurrentUser()) {
            setAuthModalConfig({ ...authModalConfig, open: false });
          }
        }}
        onSuccess={() => {
          setCurrentUserState(getCurrentUser());
        }}
      />

      <PayAndVerifyModal
        plan={payModalConfig.plan}
        user={currentUser}
        isOpen={payModalConfig.open}
        onClose={() => setPayModalConfig({ open: false, plan: null })}
        onSuccess={(payId) => {
          alert(`Payment submitted successfully! Reference ID recorded. Admin Dipen Tamang will verify your transaction shortly.`);
          setCurrentTab('my_space');
        }}
        onOpenAuth={() => {
          setPayModalConfig({ open: false, plan: null });
          setAuthModalConfig({ open: true, mode: 'signin' });
        }}
      />

      <TestReportModal
        attempt={reportModalConfig.attempt}
        isOpen={reportModalConfig.open}
        onClose={() => setReportModalConfig({ open: false, attempt: null })}
        onStartFreshPractice={() => {
          setReportModalConfig({ open: false, attempt: null });
          setCurrentTab('practice');
          handleLaunchTest('reading', true);
        }}
        onViewCertificate={() => {
          if (reportModalConfig.attempt) {
            setCertModalConfig({
              open: true,
              attempt: reportModalConfig.attempt
            });
            setReportModalConfig({ open: false, attempt: null });
          }
        }}
      />

      <SampleReportModal
        isOpen={showSampleReport}
        onClose={() => setShowSampleReport(false)}
      />

      <CertificateModal
        attempt={certModalConfig.attempt}
        user={currentUser}
        isOpen={certModalConfig.open}
        onClose={() => setCertModalConfig({ open: false, attempt: null })}
      />

      <SkillCompletedModal
        isOpen={skillCompletedConfig.open}
        onClose={() => setSkillCompletedConfig({ ...skillCompletedConfig, open: false })}
        attempt={skillCompletedConfig.attempt}
        completedSkills={skillCompletedConfig.completedSkills}
        isPractice={skillCompletedConfig.isPractice}
        onContinueNextSkill={(nextSkill) => {
          setSkillCompletedConfig({ ...skillCompletedConfig, open: false });
          handleLaunchTest(
            nextSkill,
            skillCompletedConfig.isPractice,
            skillCompletedConfig.attempt?.planKey,
            skillCompletedConfig.attempt?.planName
          );
        }}
        onReturnToHub={() => {
          setSkillCompletedConfig({ ...skillCompletedConfig, open: false });
          setCurrentTab(skillCompletedConfig.isPractice ? 'practice' : 'my_space');
        }}
      />

      <AssessmentSkillSelectorModal
        isOpen={assessmentSelectorConfig.open}
        onClose={() => setAssessmentSelectorConfig({ ...assessmentSelectorConfig, open: false })}
        user={currentUser}
        planKey={assessmentSelectorConfig.planKey}
        planName={assessmentSelectorConfig.planName}
        onLaunchSkill={(skill) => {
          setAssessmentSelectorConfig({ ...assessmentSelectorConfig, open: false });
          handleLaunchTest(
            skill,
            false,
            assessmentSelectorConfig.planKey,
            assessmentSelectorConfig.planName
          );
        }}
        onViewReport={handleOpenReportById}
      />
    </div>
  );
}
