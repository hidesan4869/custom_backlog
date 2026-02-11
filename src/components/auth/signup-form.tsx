"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, User } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { useSignUp } from "@/hooks/use-auth";
import { cardEnter, cardEnterTransition } from "@/lib/animations";

const signupSchema = z
  .object({
    displayName: z.string().min(1, "表示名は必須です").max(50, "50文字以内で入力してください"),
    email: z.string().email("有効なメールアドレスを入力してください"),
    password: z.string().min(6, "パスワードは6文字以上で入力してください"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "パスワードが一致しません",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

/** サインアップフォーム */
export function SignupForm() {
  const { signUp, loading, error, success } = useSignUp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = (data: SignupFormData) => {
    signUp(data.email, data.password, data.displayName);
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
            新しいアカウントを作成
          </p>
        </div>

        {success ? (
          <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-center">
            <p className="text-sm text-green-400">
              確認メールを送信しました。メール内のリンクをクリックしてアカウントを有効化してください。
            </p>
            <Link
              href="/login"
              className="mt-3 inline-block text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              ログインページへ戻る
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm text-white/70 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                表示名
              </label>
              <GlassInput
                type="text"
                placeholder="田中 太郎"
                error={!!errors.displayName}
                errorMessage={errors.displayName?.message}
                {...register("displayName")}
              />
            </div>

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
                type="password"
                placeholder="6文字以上"
                error={!!errors.password}
                errorMessage={errors.password?.message}
                {...register("password")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm text-white/70 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                パスワード（確認）
              </label>
              <GlassInput
                type="password"
                placeholder="パスワードを再入力"
                error={!!errors.confirmPassword}
                errorMessage={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>

            <GlassButton
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? "登録中..." : "アカウントを作成"}
            </GlassButton>
          </form>
        )}

        {/* ログイン導線 */}
        {!success && (
          <p className="mt-6 text-center text-sm text-white/50">
            すでにアカウントをお持ちの方は{" "}
            <Link
              href="/login"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              ログイン
            </Link>
          </p>
        )}
      </motion.div>
    </GlassCard>
  );
}
