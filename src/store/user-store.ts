import { create } from "zustand";
import type { Tables } from "@/types/database.types";

type Profile = Tables<"profiles">;

interface UserState {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
