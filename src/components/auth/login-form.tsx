"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Github } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { useSignIn, useOAuthSignIn } from "@/hooks/use-auth";
import { cardEnter, cardEnterTransition } from "@/lib/animations";

const loginSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
  password: z.string().min(6, "パスワードは6文字以上で入力してください"),
});

type LoginFormData = z.infer<typeof loginSchema>;

/** ログインフォーム */
export function LoginForm() {
  const { signIn, loading, error } = useSignIn();
  const { signInWithOAuth, loading: oauthLoading } = useOAuthSignIn();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    signIn(data.email, data.password);
  };

  return (
    <GlassCard className="w-full max-w-md p-8">
      <motion.div
        variants={cardEnter}
        initial="initial"
        animate="animate"
        transition={cardEnterTransition}
      >
        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            TaskFlow
          </h1>
          <p className="mt-2 text-sm text-white/60">
            アカウントにログイン
          </p>
        </div>

        {/* OAuth ボタン */}
        <div className="space-y-3 mb-6">
          <GlassButton
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
            onClick={() => signInWithOAuth("google")}
            disabled={oauthLoading}
          >
            <GoogleIcon className="h-4 w-4" />
            Google でログイン
          </GlassButton>
          <GlassButton
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
            onClick={() => signInWithOAuth("github")}
            disabled={oauthLoading}
          >
            <Github className="h-4 w-4" />
            GitHub でログイン
          </GlassButton>
        </div>

        {/* 区切り線 */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-transparent px-2 text-white/40">
              または
            </span>
          </div>
        </div>

        {/* メール/パスワードフォーム */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm text-white/70 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              メールアドレス
            </label>
            <GlassInput
              type="email"
              placeholder="you@example.com"
              error={!!errors.email}
              errorMessage={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-white/70 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              パスワード
            </label>
            <GlassInput
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              error={!!errors.password}
              errorMessage={errors.password?.message}
              {...register("password")}
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-white/60 cursor-pointer">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="rounded border-white/20 bg-white/5"
              />
              パスワードを表示
            </label>
            <Link
              href="/login"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              パスワードを忘れた方
            </Link>
          </div>

          <GlassButton
            type="submit"
            className="w-full"
            disabled={loading}
          >
            {loading ? "ログイン中..." : "ログイン"}
          </GlassButton>
        </form>

        {/* サインアップ導線 */}
        <p className="mt-6 text-center text-sm text-white/50">
          アカウントをお持ちでない方は{" "}
          <Link
            href="/signup"
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            新規登録
          </Link>
        </p>
      </motion.div>
    </GlassCard>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
