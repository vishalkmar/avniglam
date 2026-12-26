"use client";

import { createContext, useContext, useMemo } from "react";

import { makeT } from "@/lib/texts/defaults";

/**
 * Site texts for client components (docs/cms phase 7). SiteShell passes the owner's changed texts once;
 * useT() returns t(key, vars). <T k="..." /> lets a server component place a text inside client UI.
 */
const TextsContext = createContext(makeT());

export function TextsProvider({ texts, children }) {
  const t = useMemo(() => makeT(texts), [texts]);
  return <TextsContext.Provider value={t}>{children}</TextsContext.Provider>;
}

export const useT = () => useContext(TextsContext);

export function T({ k, vars }) {
  return useT()(k, vars);
}
