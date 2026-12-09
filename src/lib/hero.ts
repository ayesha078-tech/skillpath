import girl from "@/assets/hero.webp";
import boy from "@/assets/hero-boy.webp";
import { heroKind, type Gender, type Profile } from "./skillpath";

export const HERO: Record<Gender, string> = { girl, boy };
/** Character picture matching the learner's choice on the welcome page. */
export const heroImage = (p: Profile | null | undefined) => HERO[heroKind(p)];
