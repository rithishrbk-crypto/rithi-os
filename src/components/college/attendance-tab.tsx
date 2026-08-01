"use client";

import { toast } from "sonner";
import { CalendarCheck, Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { markAttendance } from "@/lib/actions/college";
import type { Tables } from "@/types/database.types";

interface AttendanceTabProps {
  subjects: Tables<"subjects">[];
  records: Tables<"attendance_records">[];
}

export function AttendanceTab({ subjects, records }: AttendanceTabProps) {
  const today = new Date().toISOString().slice(0, 10);

  async function handleMark(subjectId: string, attended: boolean) {
    const res = await markAttendance(subjectId, attended);
    if (res?.error) toast.error(res.error);
    else toast.success(attended ? "Marked present" : "Marked absent");
  }

  if (subjects.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
        <CalendarCheck className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">Add subjects first to start tracking attendance.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map((subject) => {
        const subjectRecords = records.filter((r) => r.subject_id === subject.id);
        const attended = subjectRecords.filter((r) => r.attended).length;
        const total = subjectRecords.length;
        const percent = total === 0 ? 100 : Math.round((attended / total) * 100);
        const todayRecord = subjectRecords.find((r) => r.class_date === today);

        return (
          <Card key={subject.id}>
            <CardContent className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subject.color ?? "#7C3AED" }} />
                  <p className="text-sm font-medium">{subject.name}</p>
                </div>
                <span className={percent < 75 ? "text-sm font-semibold text-danger" : "text-sm font-semibold text-success"}>
                  {percent}%
                </span>
              </div>
              <Progress value={percent} indicatorClassName={percent < 75 ? "from-danger to-warning" : undefined} />
              <p className="mt-1.5 text-xs text-muted-foreground">
                {attended}/{total} classes attended
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant={todayRecord?.attended ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => handleMark(subject.id, true)}
                >
                  <Check className="h-3.5 w-3.5" /> Present
                </Button>
                <Button
                  size="sm"
                  variant={todayRecord && !todayRecord.attended ? "destructive" : "outline"}
                  className="flex-1"
                  onClick={() => handleMark(subject.id, false)}
                >
                  <X className="h-3.5 w-3.5" /> Absent
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
