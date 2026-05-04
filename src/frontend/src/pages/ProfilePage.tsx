import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetUserProfile, useSetDisplayName } from "@/hooks/useUserQueries";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { CheckCircle, LogIn, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card
        className="w-full max-w-sm shadow-md"
        data-ocid="profile.login_card"
      >
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <User className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-xl font-display">
            Sign in to view your profile
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Log in with Internet Identity to manage your display name and track
            your progress.
          </p>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={onLogin}
            data-ocid="profile.login_button"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Login with Internet Identity
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function ProfilePage() {
  const { isAuthenticated, login, identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();

  const { data: profile, isLoading } = useGetUserProfile(principal);
  const { mutate: saveDisplayName, isPending: isSaving } = useSetDisplayName();

  const [displayName, setDisplayName_] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile?.displayName) {
      setDisplayName_(profile.displayName);
    }
  }, [profile?.displayName]);

  const handleSave = () => {
    const trimmed = displayName.trim();
    if (!trimmed) return;
    saveDisplayName(trimmed, {
      onSuccess: () => {
        setSaved(true);
        toast.success("Display name updated!");
        setTimeout(() => setSaved(false), 2500);
      },
      onError: () => toast.error("Failed to update display name."),
    });
  };

  return (
    <Layout topicTitle="Profile">
      {!isAuthenticated ? (
        <LoginPrompt onLogin={login} />
      ) : (
        <div
          className="max-w-xl mx-auto px-4 py-10 space-y-6"
          data-ocid="profile.page"
        >
          <div>
            <h2 className="font-display font-bold text-2xl text-foreground">
              Your Profile
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your display name and view your stats.
            </p>
          </div>

          <Card className="bg-muted/40" data-ocid="profile.stats_card">
            <CardContent className="flex items-center gap-4 pt-5 pb-5">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Equations Solved
                </p>
                {isLoading ? (
                  <Skeleton className="h-7 w-16 mt-1" />
                ) : (
                  <p
                    className="font-display font-bold text-3xl text-foreground"
                    data-ocid="profile.solve_count"
                  >
                    {Number(profile?.solveCount ?? 0)}
                  </p>
                )}
              </div>
              <Badge
                variant="secondary"
                className="shrink-0 text-xs font-semibold"
              >
                {Number(profile?.solveCount ?? 0) === 1
                  ? "1 solve"
                  : `${Number(profile?.solveCount ?? 0)} solves`}
              </Badge>
            </CardContent>
          </Card>

          <Card data-ocid="profile.edit_name_card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Display Name
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="display-name">Name shown on leaderboard</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="display-name"
                    value={displayName}
                    onChange={(e) => setDisplayName_(e.target.value)}
                    placeholder="Enter your display name"
                    maxLength={32}
                    data-ocid="profile.display_name_input"
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  />
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleSave}
                  disabled={isSaving || isLoading || !displayName.trim()}
                  data-ocid="profile.save_button"
                  size="sm"
                >
                  {isSaving ? "Saving…" : "Save changes"}
                </Button>
                {saved && (
                  <span
                    className="flex items-center gap-1 text-xs text-emerald-600"
                    data-ocid="profile.success_state"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Saved
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
