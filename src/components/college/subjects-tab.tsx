"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, GraduationCap, Trash2, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createSubject, deleteSubject } from "@/lib/actions/college";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;

const SWATCHES = ["#7C3AED", "#06B6D4", "#22C55E", "#F59E0B", "#EF4444", "#EC4899"];

export function SubjectsTab({ subjects }: { subjects: Tables<"subjects">[] }) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(SWATCHES[0]);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createSubject(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Subject added");
      setOpen(false);
    }
  }, [state]);

  async function handleDelete(id: string) {
    const res = await deleteSubject(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Subject removed");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add subject</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="color" value={color} />
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" placeholder="Data Structures" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="code">Code</Label>
                  <Input id="code" name="code" placeholder="CS201" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="credits">Credits</Label>
                  <Input id="credits" name="credits" type="number" step="0.5" placeholder="4" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="instructor">Instructor</Label>
                  <Input id="instructor" name="instructor" placeholder="Prof. Sharma" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="semester">Semester</Label>
                  <Input id="semester" name="semester" placeholder="Fall 2026" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setColor(swatch)}
                      className="h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-background transition-transform hover:scale-110"
                      style={{ backgroundColor: swatch, borderColor: color === swatch ? swatch : "transparent" }}
                    />
                  ))}
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add subject
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {subjects.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No subjects yet. Add your first one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <Card key={subject.id}>
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subject.color ?? "#7C3AED" }} />
                    <div>
                      <p className="text-sm font-medium">{subject.name}</p>
                      {subject.code && <p className="text-xs text-muted-foreground">{subject.code}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(subject.id)}
                    className="rounded-lg p-1 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {subject.instructor && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <User className="h-3 w-3" /> {subject.instructor}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  {subject.credits && <span>{subject.credits} credits</span>}
                  {subject.semester && <span>· {subject.semester}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
