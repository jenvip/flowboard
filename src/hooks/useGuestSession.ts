"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

interface GuestSessionState {
  userId: string | null;
  loading: boolean;
  error: string | null;
}

export function useGuestSession(): GuestSessionState {
  const [state, setState] = useState<GuestSessionState>({
    userId: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState({
        userId: null,
        loading: false,
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      });
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        const { data: existing, error: getError } =
          await supabase.auth.getSession();
        if (getError) throw getError;

        if (existing.session?.user) {
          if (!cancelled) {
            setState({
              userId: existing.session.user.id,
              loading: false,
              error: null,
            });
          }
          return;
        }

        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) throw error;

        if (!cancelled) {
          setState({
            userId: data.user?.id ?? null,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            userId: null,
            loading: false,
            error:
              err instanceof Error
                ? err.message
                : "Failed to start a guest session.",
          });
        }
      }
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setState((prev) => ({ ...prev, userId: session.user.id, error: null }));
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
