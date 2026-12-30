// Made by `pnpm gen` from docs/api/client-v1.json: do not edit
// by hand. A test fails when this and that file disagree.
export interface Responses {
  "me": {
    client: string;
    name: string;
    role: string;
    business: string;
    email: string;
    phone: string | null;
  };
  "home": {
    firstName: string;
    waiting: number;
    openQuestions: number;
    setup: {
      done: number;
      of: number;
    };
    targets: Array<{
      key: string;
      measure: string;
      standing: string;
      actual?: number | null;
      pathLow?: number | null;
      pathHigh?: number | null;
      since?: string;
    }>;
  };
  "orders": {
    orders: Array<{
      id: string;
      tier: string;
      period: {
        start: string;
        end: string;
      };
      state: "awaiting-payment" | "payment-failed" | "paid";
      stage: "received" | "in-progress" | "delivered" | "closed";
      job: string | null;
    }>;
  };
  "order": {
    id: string;
    tier: string;
    period: {
      start: string;
      end: string;
    };
    state: "awaiting-payment" | "payment-failed" | "paid";
    stage: "received" | "in-progress" | "delivered" | "closed";
    job: string | null;
    title: string | null;
    openedAt: string | null;
    timeline: Array<{
      at: string;
      kind: string;
      label: string;
    }>;
  };
  "questions": {
    brief: 
      | {
      version: number;
      unanswered: number;
      groups: Array<{
        group: string;
        questions: Array<{
          field: string;
          ask: string;
          why: string;
          answer: string;
          waits: Array<string>;
        }>;
      }>;
    }
      | null;
  };
  "answer": {
    ok: true;
  };
  "reports": {
    today: string;
    span: 30 | 90;
    targets: Array<{
      key: string;
      platform: string;
      measure: string;
      unit: string;
      standing: "ahead" | "on-the-path" | "behind" | "not-read";
      actual: number | null;
      pathLow: number | null;
      pathHigh: number | null;
      reason: string;
      since?: string;
      series: Array<{
        day: string;
        low: number | null;
        high: number | null;
        actual: number | null;
      }>;
    }>;
    posts: Array<{
      post: string;
      title: string;
      platform: string;
      kind: string;
      postedAt: string;
    }>;
    alarms: Array<{
      kind: string;
      subject: string;
      raisedAt: string;
      words: string;
      open: boolean;
    }>;
    learning: 
      | {
      week: string;
      findings: Array<{
        label: string;
        says: string;
        direction: "better" | "worse";
      }>;
    }
      | null;
  };
  "accounts": {
    accounts: Array<{
      platform: string;
      state: string;
      label: string;
      lapsesOn: string | null;
    }>;
    links: Array<{
      platform: string;
      url: string;
    }>;
  };
  "messages": {
    entries: Array<{
      id: string;
      at: string;
      kind: 
        | "intake"
        | "adjust"
        | "delivery"
        | "reminder"
        | "site-live"
        | "site-waiting"
        | "piece"
        | "notice";
      from: "agent" | "you" | "system";
      text: {
        en: string;
        ar: string;
      };
      job: string | null;
      unread: boolean;
      link: string | null;
      download: 
        | {
        job: string;
        version: number;
        name: string;
        bytes: number;
        sha256: string;
        url: string;
      }
        | null;
    }>;
    unread: number;
    reply: 
      | {
<<<<<<< HEAD
      chat: "intake" | "adjust" | "readback" | "order";
||||||| merged common ancestors
      chat: "intake" | "adjust" | "readback";
=======
      chat: "intake" | "adjust";
>>>>>>> origin/claude/w-fourth-join
      job: string | null;
      jobs?: Array<string>;
    }
      | null;
    chat: 
      | {
      status: string;
      ready: boolean;
      notice: string | null;
      turns: Array<{
        from: string;
        text: string;
      }>;
    }
      | null;
  };
  "say": {
    ok: true;
  };
  "read": {
    ok: true;
    marked: number;
  };
  "confirm": {
    ok: true;
  };
  "concepts": {
    order: string;
    job: string | null;
    state: "none" | "ready" | "picked" | "more-asked";
    more: "available" | "asked" | "used" | "unavailable";
    concepts: Array<{
      id: string;
      headline: {
        en: string;
        ar: string;
      };
      image: string;
      print?: string;
    }>;
    pick: 
      | {
      concept: string;
      comments: string;
      at: string;
      by: string;
      changeUntil: string;
      secondsLeft: number;
    }
      | null;
  };
  "pick": {
    ok: true;
  };
  "concepts-more": {
    ok: true;
  };
  "concepts-chat": {
    turns: Array<{
      from: string;
      text: string;
    }>;
    pending: 
      | {
      concept: string;
      change: string;
    }
      | null;
  };
  "concepts-say": {
    say: string;
    adjusted: boolean;
  };
  "brief": {
    state: "none" | "drafting" | "ready" | "approved";
    make: Array<string>;
    pages: Array<string>;
    languages: Array<string>;
    vision: string;
    approvedAt: string | null;
    list: string;
  };
  "brief-approve": {
    ok: true;
  };
  "support-form": {
    email: string;
    topics: Array<"complaint" | "payment" | "delivery" | "account" | "other">;
    orders: Array<string>;
  };
  "support": {
    ok: true;
    ref: string;
  };
  "notes": {
    where: string;
    notes: string;
  };
  "push-key": {
    key: string;
  };
  "push-save": {
    ok: true;
    id: string;
  };
  "push-remove": {
    ok: true;
  };
  "notifications": {
    unread: number;
    items: Array<{
      id: string;
      kind: string;
      title: string;
      body: string;
      url: string;
      at: string;
      read: boolean;
    }>;
  };
  "notifications-read": {
    ok: true;
  };
  "code": {
    ok: true;
    devCode?: string;
  };
  "token": {
    tokenType: "Bearer";
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
    refreshExpiresIn: number;
    device: string;
  };
  "refresh": {
    tokenType: "Bearer";
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
    refreshExpiresIn: number;
    device: string;
  };
  "revoke": {
    ok: true;
  };
  "devices": {
    devices: Array<{
      id: string;
      name: string;
      createdAt: string;
      lastUsedAt: string;
      current: boolean;
    }>;
  };
  "device-end": {
    ok: true;
  };
}

export interface Bodies {
  "answer": {
    answers: Record<string, string>;
  };
  "say": {
    text: string;
<<<<<<< HEAD
    chat?: "intake" | "adjust" | "readback" | "order";
||||||| merged common ancestors
    chat?: "intake" | "adjust" | "readback";
=======
    chat?: "intake" | "adjust";
>>>>>>> origin/claude/w-fourth-join
    job?: string;
  };
  "confirm": {
    text: string;
    shown?: string;
  };
  "pick": {
    concept: string;
    comments?: string;
    print?: string;
  };
  "concepts-more": {
    why?: string;
  };
  "concepts-say": {
    text: string;
  };
  "brief-approve": {
    shown?: string;
  };
  "support": {
    topic: "complaint" | "payment" | "delivery" | "account" | "other";
    order?: string;
    message: string;
    lang?: "en" | "ar";
  };
  "push-save": {
    kind: "web" | "mobile";
    lang?: "en" | "ar";
    endpoint?: string;
    keys?: {
      p256dh: string;
      auth: string;
    };
    platform?: "ios" | "android";
    token?: string;
  };
  "code": {
    email: string;
  };
  "token": {
    email: string;
    code: string;
    device?: string;
  };
  "refresh": {
    refreshToken: string;
  };
  "revoke": {
    refreshToken: string;
  };
}
