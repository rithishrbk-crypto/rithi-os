"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Sparkles, Mail, KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  signInWithGoogle,
  signInWithPassword,
  signUpWithPassword,
  signInWithMagicLink,
} from "@/lib/actions/auth";

type ActionResult = { error?: string; success?: boolean; message?: string } | undefined;

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [signInState, signInAction, signInPending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await signInWithPassword(formData)) as ActionResult,
    undefined
  );
  const [signUpState, signUpAction, signUpPending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await signUpWithPassword(formData)) as ActionResult,
    undefined
  );
  const [magicState, magicAction, magicPending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await signInWithMagicLink(formData)) as ActionResult,
    undefined
  );
  const [googlePending, setGooglePending] = useState(false);

  async function handleGoogleSignIn() {
    setGooglePending(true);
    const result = await signInWithGoogle();
    if (result?.error) {
      toast.error(result.error);
      setGooglePending(false);
    }
  }

  useEffect(() => {
    if (signInState?.error) toast.error(signInState.error);
  }, [signInState]);

  useEffect(() => {
    if (signUpState?.error) toast.error(signUpState.error);
    if (signUpState?.success) toast.success(signUpState.message);
  }, [signUpState]);

  useEffect(() => {
    if (magicState?.error) toast.error(magicState.error);
    if (magicState?.success) toast.success(magicState.message);
  }, [magicState]);

  return (
    <div className="rithi-canvas relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

      <div className="glass-strong relative w-full max-w-md rounded-2xl p-8 shadow-2xl shadow-black/40">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold">
            <span className="text-gradient">RITHI OS</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Your personal operating system for life.</p>
        </div>

        <form action={handleGoogleSignIn}>
          <Button type="submit" variant="outline" className="w-full" loading={googlePending} size="lg">
            <GoogleGlyph />
            Continue with Google
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">or use email</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <Tabs defaultValue="signin">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
            <TabsTrigger value="magic">Magic Link</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form action={signInAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="signin-email">Email</Label>
                <Input id="signin-email" name="email" type="email" placeholder="you@example.com" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="signin-password">Password</Label>
                <Input id="signin-password" name="password" type="password" placeholder="••••••••" required />
              </div>
              <Button type="submit" className="w-full" loading={signInPending}>
                Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form action={signUpAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="signup-name">Full name</Label>
                <Input id="signup-name" name="fullName" placeholder="Ada Lovelace" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="signup-email">Email</Label>
                <Input id="signup-email" name="email" type="email" placeholder="you@example.com" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="signup-password">Password</Label>
                <Input id="signup-password" name="password" type="password" placeholder="At least 8 characters" required />
              </div>
              <Button type="submit" className="w-full" loading={signUpPending}>
                Create Account
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="magic">
            <form action={magicAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="magic-email">Email</Label>
                <Input id="magic-email" name="email" type="email" placeholder="you@example.com" required />
              </div>
              <Button type="submit" variant="accent" className="w-full" loading={magicPending}>
                <Mail className="h-4 w-4" />
                Send Magic Link
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <KeyRound className="h-3 w-3" />
          Protected by Supabase Auth &amp; Row Level Security
        </p>
      </div>

      <p className="absolute bottom-6 text-xs text-muted-foreground">
        Configure Supabase credentials in{" "}
        <Link href="https://supabase.com/dashboard" target="_blank" className="text-primary hover:underline">
          your project
        </Link>{" "}
        and paste them into <code className="kbd">.env.local</code>
      </p>
    </div>
  );
}
