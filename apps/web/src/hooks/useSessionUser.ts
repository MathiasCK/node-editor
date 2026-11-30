"use client";

import { atom, useAtomValue } from "jotai";
import type { SessionUser } from "~/lib/session";

export const sessionUserAtom = atom<SessionUser | null>(null);

export const useSessionUser = () => useAtomValue(sessionUserAtom);
