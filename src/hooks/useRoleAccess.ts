import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Role = Database["public"]["Enums"]["app_role"];

/** Server-checked access: true only when the signed-in account holds one of the roles. */
export const useRoleAccess = (roles: Role[]) => {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const key = roles.join(",");
  useEffect(() => {
    let active = true;
    let revision = 0;
    const check = async () => {
      const current = ++revision;
      const { data, error } = await supabase.auth.getUser();
      let ok = false;
      if (data.user && !error) {
        const results = await Promise.all(key.split(",").map(role =>
          supabase.rpc("has_role", { _user_id: data.user.id, _role: role as Role })));
        ok = results.some(result => !result.error && result.data === true);
      }
      if (!active || current !== revision) return;
      setSignedIn(Boolean(data.user) && !error);
      setAllowed(ok);
      setLoading(false);
    };
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => { if (active) void check(); }, 0);
    });
    void check();
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [key]);
  return { loading, allowed, signedIn };
};
