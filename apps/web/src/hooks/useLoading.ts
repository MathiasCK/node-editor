"use client";

import { atom, useAtomValue } from "jotai";
import { store } from "~/lib/store";

const loadingAtom = atom(false);

export const startLoading = () => store.set(loadingAtom, true);

export const stopLoading = () => store.set(loadingAtom, false);

export const useLoading = () => useAtomValue(loadingAtom);
