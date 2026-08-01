"use client";

import { useMemo } from "react";
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Tables } from "@/types/database.types";

const tooltipStyle = { background: "hsl(var(--surface-2))", border: "1px solid hsl(var(--border))", borderRadius: 12 };

function lastNDays(n: number) {
  return Array.from({ length: n }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
}

export function AnalyticsCharts({
  xpLogs,
  tasks,
  dailyReviews,
}: {
  xpLogs: Tables<"xp_logs">[];
  tasks: Tables<"tasks">[];
  dailyReviews: Tables<"daily_reviews">[];
}) {
  const xpTrend = useMemo(() => {
    const days = lastNDays(14);
    let cumulative = 0;
    const sorted = [...xpLogs].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    const beforeWindow = sorted.filter((l) => new Date(l.created_at) < days[0]);
    cumulative = beforeWindow.reduce((s, l) => s + l.amount, 0);

    return days.map((day) => {
      const dayXp = sorted
        .filter((l) => {
          const d = new Date(l.created_at);
          return d.toDateString() === day.toDateString();
        })
        .reduce((s, l) => s + l.amount, 0);
      cumulative += dayXp;
      return { date: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }), xp: cumulative };
    });
  }, [xpLogs]);

  const tasksCompleted = useMemo(() => {
    const days = lastNDays(14);
    return days.map((day) => ({
      date: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      completed: tasks.filter((t) => t.completed_at && new Date(t.completed_at).toDateString() === day.toDateString()).length,
    }));
  }, [tasks]);

  const productivityTrend = useMemo(() => {
    return [...dailyReviews]
      .sort((a, b) => new Date(a.review_date).getTime() - new Date(b.review_date).getTime())
      .slice(-14)
      .map((r) => ({
        date: new Date(r.review_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: r.productivity_score ?? 0,
        mood: (r.mood_rating ?? 0) * 20,
      }));
  }, [dailyReviews]);

  const timeByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tasks) {
      if (!t.duration_minutes) continue;
      map.set(t.category, (map.get(t.category) || 0) + t.duration_minutes);
    }
    return Array.from(map.entries()).map(([category, minutes]) => ({
      category,
      hours: Math.round((minutes / 60) * 10) / 10,
    }));
  }, [tasks]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">XP Growth (14 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={xpTrend}>
              <defs>
                <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="xp" stroke="#7C3AED" fill="url(#xpGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Tasks Completed (14 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={tasksCompleted}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="completed" fill="#06B6D4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Productivity &amp; Mood</CardTitle>
        </CardHeader>
        <CardContent>
          {productivityTrend.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Log a daily review to see this trend.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={productivityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="score" stroke="#22C55E" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="mood" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Time by Category</CardTitle>
        </CardHeader>
        <CardContent>
          {timeByCategory.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Log task durations to see this breakdown.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={timeByCategory} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis type="category" dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={70} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="hours" fill="#EC4899" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
