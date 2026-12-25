import { useCallback, useEffect, useState } from "react";

const parse = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);

/** Minimal hash router, so the built single file works from anywhere (and back/forward work). */
export function useRoute() {
  const [path, setPath] = useState<string[]>(parse);
  useEffect(() => {
    const on = () => setPath(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const navigate = useCallback((to: string) => {
    window.location.hash = `#/${to.replace(/^\//, "")}`;
  }, []);
  return { path, navigate };
}
