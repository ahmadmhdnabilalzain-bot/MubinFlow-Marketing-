export type MarketingLink = { label: string; href: string };
export type MarketingAction = MarketingLink & {
  variant?: "primary" | "secondary" | "accent";
};
export type MarketingFeature = {
  title: string; body: string; icon?: IconName;
};
export type IconName = "arrow" | "check" | "plus" | "minus" | "close"
  | "menu" | "star" | "play" | "chevron" | "chat" | "pin" | "clock"
  | "spark" | "shield" | "chart" | "pen" | "phone" | "mail" | "user"
  | "globe" | "bolt" | "lock" | "calendar" | "building" | "search"
  | "heart" | "tag" | "link" | "download" | "bell" | "home" | "info"
  | "camera";
export type HeadingLevel = 1 | 2 | 3 | 4;
