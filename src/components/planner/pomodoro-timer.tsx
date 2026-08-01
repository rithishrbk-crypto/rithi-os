"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Play, Pause, RotateCcw, Timer as TimerIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { logPomodoroSession } from "@/lib/actions/planner";

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

export function PomodoroTimer({ taskId = null, minimal = false }: { taskId?: string | null; minimal?: boolean }) {
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MINUTES * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            handleComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  async function handleComplete() {
    setRunning(false);
    if (mode === "focus") {
      const res = await logPomodoroSession(taskId, FOCUS_MINUTES);
      if (res?.success) toast.success("Focus session complete — +20 XP! Time for a break.");
      setMode("break");
      setSecondsLeft(BREAK_MINUTES * 60);
    } else {
      toast("Break's over. Ready for another round?");
      setMode("focus");
      setSecondsLeft(FOCUS_MINUTES * 60);
    }
  }

  function reset() {
    setRunning(false);
    setMode("focus");
    setSecondsLeft(FOCUS_MINUTES * 60);
  }

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");
  const total = (mode === "focus" ? FOCUS_MINUTES : BREAK_MINUTES) * 60;
  const progress = ((total - secondsLeft) / total) * 100;

  return (
    <Card>
      {!minimal && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <TimerIcon className="h-4 w-4 text-primary" />
            Pomodoro Timer
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col items-center py-6">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke={mode === "focus" ? "url(#gradFocus)" : "hsl(var(--success))"}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 44}
              strokeDashoffset={2 * Math.PI * 44 * (1 - progress / 100)}
              className="transition-all duration-1000 ease-linear"
            />
            <defs>
              <linearGradient id="gradFocus" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--accent))" />
              </linearGradient>
            </defs>
          </svg>
          <div className="text-center">
            <p className="text-3xl font-semibold tabular-nums">
              {minutes}:{seconds}
            </p>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{mode === "focus" ? "Focus" : "Break"}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <Button size="icon" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause /> : <Play />}
          </Button>
          <Button size="icon" variant="outline" onClick={reset}>
            <RotateCcw />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
