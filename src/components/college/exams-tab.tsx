"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, AlarmClock, Trash2, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createExamCountdown, deleteExamCountdown } from "@/lib/actions/college";
import { formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Exam = Tables<"exam_countdowns"> & { subjects: Tables<"subjects"> | null };

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function ExamsTab({ exams, subjects }: { exams: Exam[]; subjects: Tables<"subjects">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createExamCountdown(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Exam added");
      setOpen(false);
    }
  }, [state]);

  async function handleDelete(id: string) {
    const res = await deleteExamCountdown(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Removed");
  }

  const sorted = [...exams].sort((a, b) => new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime());

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Exam
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add exam countdown</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Midterm — Data Structures" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="subject_id">Subject</Label>
                  <Select name="subject_id">
                    <SelectTrigger id="subject_id">
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="exam_date">Date &amp; time</Label>
                  <Input id="exam_date" name="exam_date" type="datetime-local" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" placeholder="Hall B, Room 204" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add exam
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {sorted.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <AlarmClock className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No exams on the horizon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((exam) => {
            const days = daysUntil(exam.exam_date);
            return (
              <Card key={exam.id}>
                <CardContent className="p-4">
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">{exam.title}</p>
                      {exam.subjects && <p className="text-xs text-muted-foreground">{exam.subjects.name}</p>}
                    </div>
                    <button onClick={() => handleDelete(exam.id)} className="rounded-lg p-1 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className={`text-2xl font-semibold ${days <= 3 ? "text-danger" : days <= 7 ? "text-warning" : "text-foreground"}`}>
                      {Math.max(days, 0)}
                    </span>
                    <span className="text-xs text-muted-foreground">days left</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(exam.exam_date)}</p>
                  {exam.location && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {exam.location}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
