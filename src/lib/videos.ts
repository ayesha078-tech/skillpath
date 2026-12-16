import { useEffect, useState } from "react";
import type { Lang } from "./skillpath";

/** One direct YouTube video for a lesson: [video id, title, channel, length]. */
export type Video = [id: string, title: string, channel: string, length: string];
export type VideoMap = Record<string, Partial<Record<Lang, Video | null>>>;

let cache: Promise<VideoMap> | null = null;
/** The video list is large, so it is loaded only on pages that show videos. */
export const loadVideos = () => (cache ??= import("@/data/videos.json").then((m) => m.default as unknown as VideoMap));

export function useVideos(): VideoMap {
  const [v, setV] = useState<VideoMap>({});
  useEffect(() => {
    let on = true;
    loadVideos().then((m) => { if (on) setV(m); }).catch(() => {});
    return () => { on = false; };
  }, []);
  return v;
}

export const directVideo = (v: VideoMap, key: string, lang: Lang) => v[key]?.[lang] ?? null;
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
