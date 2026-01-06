import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  BarChart3, 
  Timer, 
  Coffee, 
  BrainCircuit, 
  CheckCircle2,
  XCircle,
  ArrowRight
} from 'lucide-react';
import TimerCircle from './components/TimerCircle';
import StatsChart from './components/StatsChart';
import { TimerMode, TimerState, DEFAULT_SETTINGS, DailyStat } from './types';
import * as storageService from './services/storageService';
import { playNotificationSound } from './services/audioService';

function App() {
  // --- State ---
  const [mode, setMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [state, setState] = useState<TimerState>(TimerState.IDLE);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_SETTINGS.focusDuration * 60);
  const [stats, setStats] = useState<DailyStat[]>([]);
  const [showStats, setShowStats] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);
  
  // To track initial duration for progress calculation
  const [initialDuration, setInitialDuration] = useState(DEFAULT_SETTINGS.focusDuration * 60);

  const timerIntervalRef = useRef<number | null>(null);

  // --- Effects ---

  // Load stats on mount
  useEffect(() => {
    setStats(storageService.getStats());
  }, []);

  // Timer Tick Logic
  useEffect(() => {
    if (state === TimerState.RUNNING && timeLeft > 0) {
      timerIntervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && state === TimerState.RUNNING) {
      handleTimerComplete();
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, timeLeft]);

  // Update document title with timer
  useEffect(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (state === TimerState.RUNNING) {
      document.title = `${timeString} - ${mode === TimerMode.FOCUS ? 'Focus' : 'Break'}`;
    } else {
      document.title = 'ZenPomodoro';
    }
  }, [timeLeft, state, mode]);

  // --- Handlers ---

  const requestNotificationPermission = async () => {
    if (Notification.permission !== 'granted') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const notifyUser = (title: string, body: string) => {
    playNotificationSound();
    if (notificationPermission === 'granted') {
      new Notification(title, { body, icon: '/vite.svg' }); // Icon is placeholder
    }
  };

  const startTimer = () => {
    requestNotificationPermission();
    if (state === TimerState.IDLE) {
      const duration = mode === TimerMode.FOCUS 
        ? DEFAULT_SETTINGS.focusDuration * 60 
        : DEFAULT_SETTINGS.shortBreakDuration * 60;
      setTimeLeft(duration);
      setInitialDuration(duration);
    }
    setState(TimerState.RUNNING);
  };

  const pauseTimer = () => {
    setState(TimerState.PAUSED);
  };

  const resetTimer = () => {
    setState(TimerState.IDLE);
    const duration = mode === TimerMode.FOCUS 
      ? DEFAULT_SETTINGS.focusDuration * 60 
      : DEFAULT_SETTINGS.shortBreakDuration * 60;
    setTimeLeft(duration);
    setInitialDuration(duration);
  };

  const stopEarly = () => {
    // Treat as abandoned
    resetTimer();
  };

  const handleTimerComplete = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setState(TimerState.FINISHED);
    
    if (mode === TimerMode.FOCUS) {
      // Save stats only for full focus sessions
      const newStats = storageService.saveSession(DEFAULT_SETTINGS.focusDuration);
      setStats(newStats);
      notifyUser("Focus Session Complete!", "Great job! Time for a break?");
    } else {
      notifyUser("Break Over!", "Ready to focus again?");
    }
  };

  const handleContinueToBreak = () => {
    setMode(TimerMode.SHORT_BREAK);
    setState(TimerState.RUNNING);
    const duration = DEFAULT_SETTINGS.shortBreakDuration * 60;
    setInitialDuration(duration);
    setTimeLeft(duration);
  };

  const handleStartFocusLoop = () => {
    setMode(TimerMode.FOCUS);
    setState(TimerState.RUNNING);
    const duration = DEFAULT_SETTINGS.focusDuration * 60;
    setInitialDuration(duration);
    setTimeLeft(duration);
  };

  const handleFinishSession = () => {
    // Just reset to initial focus state
    setMode(TimerMode.FOCUS);
    resetTimer(); // This sets state to IDLE and resets time
  };

  // --- Render Helpers ---

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (initialDuration === 0) return 0;
    return ((initialDuration - timeLeft) / initialDuration) * 100;
  };

  const getThemeColor = () => {
    return mode === TimerMode.FOCUS ? 'text-indigo-600' : 'text-emerald-500';
  };

  const getThemeBg = () => {
    return mode === TimerMode.FOCUS ? 'bg-indigo-50' : 'bg-emerald-50';
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden bg-slate-50 transition-colors duration-500`}>
      {/* Sidebar / Navigation */}
      <aside className="w-20 md:w-24 bg-white border-r border-slate-200 flex flex-col items-center py-8 z-20 shadow-sm">
        <div className="mb-12">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Timer className="text-white w-6 h-6" />
          </div>
        </div>
        
        <nav className="flex flex-col gap-6 w-full">
          <button 
            onClick={() => setShowStats(false)}
            className={`p-3 rounded-xl transition-all mx-4 flex justify-center ${!showStats ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
          >
            <Timer className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setShowStats(true)}
            className={`p-3 rounded-xl transition-all mx-4 flex justify-center ${showStats ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
          >
            <BarChart3 className="w-6 h-6" />
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto">
        {/* Decorative Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className={`absolute -top-[20%] -right-[10%] w-[800px] h-[800px] rounded-full blur-3xl opacity-30 transition-colors duration-1000 ${mode === TimerMode.FOCUS ? 'bg-indigo-200' : 'bg-emerald-200'}`}></div>
          <div className={`absolute top-[40%] -left-[10%] w-[600px] h-[600px] rounded-full blur-3xl opacity-20 transition-colors duration-1000 ${mode === TimerMode.FOCUS ? 'bg-purple-200' : 'bg-teal-200'}`}></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-4xl h-full flex flex-col">
          
          {/* Header */}
          <header className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                {showStats ? 'Your Progress' : (mode === TimerMode.FOCUS ? 'Focus Time' : 'Break Time')}
              </h1>
              <p className="text-slate-500 text-sm">
                {showStats ? 'Track your daily productivity' : (mode === TimerMode.FOCUS ? 'Stay distinct, stay focused.' : 'Relax and recharge.')}
              </p>
            </div>
            
            {!showStats && (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200">
                {mode === TimerMode.FOCUS ? (
                  <>
                    <BrainCircuit className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-semibold text-slate-600">Focus Mode</span>
                  </>
                ) : (
                  <>
                    <Coffee className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-semibold text-slate-600">Short Break</span>
                  </>
                )}
              </div>
            )}
          </header>

          {/* View Switching */}
          {showStats ? (
            <div className="flex-1 overflow-y-auto pb-8">
              <StatsChart data={stats} />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
              
              {/* Timer Display */}
              <div className="relative mb-12 transform scale-90 md:scale-100 transition-transform">
                <TimerCircle 
                  progress={getProgress()} 
                  color={mode === TimerMode.FOCUS ? "text-indigo-500" : "text-emerald-500"}
                  size={340}
                >
                  <div className="text-center">
                    <div className="text-7xl font-bold tracking-tighter text-slate-800 font-mono tabular-nums">
                      {formatTime(timeLeft)}
                    </div>
                    <div className="text-slate-400 font-medium mt-2 uppercase tracking-widest text-sm">
                      {state === TimerState.PAUSED ? 'Paused' : (state === TimerState.RUNNING ? 'Running' : 'Ready')}
                    </div>
                  </div>
                </TimerCircle>
              </div>

              {/* Controls */}
              {state === TimerState.FINISHED ? (
                 <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md animate-in zoom-in-95 duration-300">
                   <div className="text-center mb-6">
                     <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${mode === TimerMode.FOCUS ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
                       <CheckCircle2 className="w-6 h-6" />
                     </div>
                     <h3 className="text-lg font-bold text-slate-800">
                       {mode === TimerMode.FOCUS ? 'Focus Session Complete!' : 'Break Finished!'}
                     </h3>
                     <p className="text-slate-500 text-sm mt-1">
                        {mode === TimerMode.FOCUS ? 'Take a breather.' : 'Ready to get back to it?'}
                     </p>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-3">
                     <button
                        onClick={handleFinishSession}
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors"
                     >
                       <XCircle className="w-4 h-4" />
                       Stop
                     </button>
                     <button
                        onClick={mode === TimerMode.FOCUS ? handleContinueToBreak : handleStartFocusLoop}
                        className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-medium shadow-lg hover:opacity-90 transition-all ${mode === TimerMode.FOCUS ? 'bg-emerald-500 shadow-emerald-200' : 'bg-indigo-600 shadow-indigo-200'}`}
                     >
                       {mode === TimerMode.FOCUS ? 'Start Break' : 'Start Focus'}
                       <ArrowRight className="w-4 h-4" />
                     </button>
                   </div>
                 </div>
              ) : (
                <div className="flex items-center gap-4">
                  {state === TimerState.IDLE ? (
                    <button
                      onClick={startTimer}
                      className={`group relative flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-semibold text-lg shadow-xl hover:translate-y-[-2px] transition-all duration-300 ${mode === TimerMode.FOCUS ? 'bg-indigo-600 shadow-indigo-200 hover:shadow-indigo-300' : 'bg-emerald-500 shadow-emerald-200 hover:shadow-emerald-300'}`}
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Start Timer
                    </button>
                  ) : (
                    <>
                      {state === TimerState.RUNNING ? (
                        <button
                          onClick={pauseTimer}
                          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                          title="Pause"
                        >
                          <Pause className="w-6 h-6 fill-current" />
                        </button>
                      ) : (
                        <button
                          onClick={startTimer}
                          className="p-4 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                          title="Resume"
                        >
                          <Play className="w-6 h-6 fill-current" />
                        </button>
                      )}

                      <button
                        onClick={stopEarly}
                        className="p-4 rounded-2xl bg-white border border-slate-200 text-rose-500 shadow-sm hover:bg-rose-50 hover:border-rose-200 transition-all"
                        title="End Early"
                      >
                        <Square className="w-6 h-6 fill-current" />
                      </button>

                      <button
                        onClick={resetTimer}
                        className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                        title="Reset"
                      >
                        <RotateCcw className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;