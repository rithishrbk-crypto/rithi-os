"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Percent } from "lucide-react";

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
import { createInternalMark } from "@/lib/actions/college";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Mark = Tables<"internal_marks"> & { subjects: Tables<"subjects"> | null };

export function MarksTab({ marks, subjects }: { marks: Mark[]; subjects: Tables<"subjects">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createInternalMark(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Mark recorded");
      setOpen(false);
    }
  }, [state]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={subjects.length === 0}>
              <Plus /> Add Marks
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record internal marks</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="subject_id">Subject</Label>
                <Select name="subject_id" required>
                  <SelectTrigger id="subject_id">
                    <SelectValue placeholder="Select subject" />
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
                <Label htmlFor="assessment_name">Assessment</Label>
                <Input id="assessment_name" name="assessment_name" placeholder="Internal Test 1" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="marks_obtained">Marks obtained</Label>
                  <Input id="marks_obtained" name="marks_obtained" type="number" step="0.5" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="marks_total">Out of</Label>
                  <Input id="marks_total" name="marks_total" type="number" step="0.5" required />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {marks.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <Percent className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No internal marks recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {marks.map((mark) => {
            const percent = mark.marks_total > 0 ? Math.round((mark.marks_obtained / mark.marks_total) * 100) : 0;
            return (
              <Card key={mark.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-medium">{mark.assessment_name}</p>
                    <p className="text-xs text-muted-foreground">{mark.subjects?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {mark.marks_obtained}/{mark.marks_total}
                    </p>
                    <p className={`text-xs ${percent >= 75 ? "text-success" : percent >= 50 ? "text-warning" : "text-danger"}`}>
                      {percent}%
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
