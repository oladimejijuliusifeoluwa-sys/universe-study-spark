import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { supabase } from "@/integrations/supabase/client";
import { getLinks } from "@/lib/api.gen";
import { signIn } from "@/lib/supabase-auth";

import { BigButton, Bubble } from "./parts";

type Mode = "login" | "signup" | "forgot";

function authMessage(error: unknown, mode: Mode): string {
  const text = error instanceof Error ? error.message.toLowerCase() : "";
  if (text.includes("not confirmed")) return "Confirm your email first. Tap the link we sent to your email, then log in.";
  if (text.includes("invalid login")) return "That email or password is not correct.";
  if (text.includes("already registered")) return "An account with this email already exists. Log in instead.";
  if (text.includes("password")) return "Choose a stronger password with at least 8 characters.";
  if (text.includes("rate") || text.includes("seconds")) return "Too many tries. Wait a minute and try again.";
  return mode === "login" ? "We could not log you in. Check your network and try again." : "Something went wrong. Check your network and try again.";
}

export function AuthScreen({ onPrivacy }: { onPrivacy: () => void }) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const ready = emailOk && (mode === "forgot" || password.length >= (mode === "signup" ? 8 : 1));

  const submit = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const address = email.trim().toLowerCase();
    try {
      if (mode === "login") {
        await signIn(address, password);
        return;
      }
      // The page the email link opens; without it the link still works and lands on the default page.
      const links = await getLinks().catch(() => null);
      if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: address,
          password,
          ...(links ? { options: { emailRedirectTo: links.emailConfirmedUrl } } : {}),
        });
        if (failure) throw failure;
        if (!data.session) {
          setNotice(`We sent a link to ${address}. Tap it to confirm your email, then come back and log in.`);
          setMode("login");
          setPassword("");
        }
      } else {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(address, links ? { redirectTo: links.resetPasswordUrl } : undefined);
        if (failure) throw failure;
        setNotice(`If ${address} has an account, we sent it a link to set a new password.`);
        setMode("login");
      }
    } catch (failure) {
      setError(authMessage(failure, mode));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "signup" ? "Create your account" : mode === "login" ? "Welcome back" : "Reset your password";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 }}
      >
        <View className="flex-row items-center gap-stack">
          <Bubble letter="A" size={28} />
          <Bubble letter="B" size={28} state="chosen" />
          <Bubble letter="C" size={28} />
          <Bubble letter="D" size={28} />
        </View>
        <Text className="pt-inset font-display text-[44px] leading-[52px] text-primary-deep">UniVerse</Text>
        <Text className="pt-inset text-[17px] leading-[24px] text-muted-foreground">
          Upload your notes. Let AI explain them. Test yourself before the exam.
        </Text>

        <Text accessibilityRole="header" className="pb-item pt-group font-heading text-[22px] leading-[28px] text-foreground">
          {title}
        </Text>
        <View className="gap-item">
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            accessibilityLabel="Email"
            className="min-h-[56px] text-[17px]"
          />
          {mode !== "forgot" ? (
            <Input
              value={password}
              onChangeText={setPassword}
              placeholder={mode === "signup" ? "Password (at least 8 characters)" : "Password"}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              textContentType={mode === "signup" ? "newPassword" : "password"}
              accessibilityLabel="Password"
              className="min-h-[56px] text-[17px]"
            />
          ) : null}
        </View>

        {notice ? (
          <View className="mt-inset rounded-control bg-secondary p-inset">
            <Text className="text-[17px] leading-[24px] text-foreground">{notice}</Text>
          </View>
        ) : null}
        {error ? <Text className="pt-inset text-[17px] leading-[24px] text-destructive">{error}</Text> : null}

        <View className="pt-inset">
          <BigButton
            label={busy ? "Please wait..." : mode === "signup" ? "Sign Up" : mode === "login" ? "Log In" : "Send reset link"}
            disabled={!ready || busy}
            onPress={submit}
          />
        </View>

        <View className="items-center pt-stack">
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setError(null);
            }}
            className="min-h-[48px] justify-center active:opacity-60"
          >
            <Text className="text-[17px] font-semibold text-primary-deep">
              {mode === "signup" ? "I already have an account" : "Create a new account"}
            </Text>
          </Pressable>
          {mode === "login" ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode("forgot");
                setError(null);
              }}
              className="min-h-[48px] justify-center active:opacity-60"
            >
              <Text className="text-[17px] font-semibold text-primary-deep">Forgot password?</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" onPress={onPrivacy} className="min-h-[48px] justify-center active:opacity-60">
            <Text className="text-[15px] text-muted-foreground">Privacy policy</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
