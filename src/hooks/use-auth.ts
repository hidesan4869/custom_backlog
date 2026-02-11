"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";

/** 現在のユーザー情報を取得 */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}

/** メール/パスワードでログイン */
export function useSignIn() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signIn = useCallback(
    async (email: string, password: string) => {
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase未設定です。.env.localを確認してください。");
        return;
      }

      setLoading(true);
      setError(null);

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      router.push("/projects");
      router.refresh();
    },
    [router]
  );

  return { signIn, loading, error };
}

/** メール/パスワードでサインアップ */
export function useSignUp() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase未設定です。.env.localを確認してください。");
        return;
      }

      setLoading(true);
      setError(null);

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    },
    []
  );

  return { signUp, loading, error, success };
}

/** ログアウト */
export function useSignOut() {
  const router = useRouter();

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;

    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }, [router]);

  return { signOut };
}

/** OAuth ログイン */
export function useOAuthSignIn() {
  const [loading, setLoading] = useState(false);

  const signInWithOAuth = useCallback(
    async (provider: "google" | "github") => {
      const supabase = createClient();
      if (!supabase) return;

      setLoading(true);
      await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
    },
    []
  );

  return { signInWithOAuth, loading };
}
