import { boardKeys, boards, text } from "./boards";
import type { Locale } from "./i18n/config";

export const topics = ["giveaways","requests","events", ...boardKeys] as const;
export type Topic = typeof topics[number];
export const defaults: Topic[] = ["events","giveaways"];
export function isTopic(key: string): key is Topic {
  return topics.some(t => t === key);
}
export function topicPath(topic: Topic) {
  return (boardKeys.some(k => k === topic) ? "community/" : "") + topic;
}
export function topicName(topic: Topic, lang: Locale) {
  const t = text(lang);
  switch(topic) {
    case "giveaways": return t("Giveaways","هدايا","Dons");
    case "requests": return t("Looking for","طلبات","Demandes");
    case "events": return t("Events","الفعاليات","Événements");
    default: return boards[topic].name[lang];
  }
}
