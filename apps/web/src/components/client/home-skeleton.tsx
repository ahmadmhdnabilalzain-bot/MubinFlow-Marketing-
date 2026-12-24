"use client";
// The home waits in its own shape: the leading picture, the column
// beside it, the month's row. Other client pages keep theirs.
import { usePathname } from "next/navigation";
import "../../styles/home-look.css";

const ROW = [4 / 5, 9 / 16, 4 / 5, 9 / 16, 4 / 5];

function HomeShape({ label }: { label: string }) {
  return <div className={"home-look home-wide"} role="status"
    data-testid="home-skeleton" aria-label={label}>
    <div className="home-top">
      <div className="home-side">
        <span className="home-bone h-24" />
        <span className="home-bone h-28" />
      </div>
      <div className="home-beside">
        <span className="home-bone h-28" />
      </div>
      <div className="order-first min-w-0 lg:order-none lg:col-start-1
        lg:row-start-1">
        <span className="home-bone" style={{ aspectRatio: 16 / 9 }} />
      </div>
      <div className="home-under home-row">
        {ROW.map((r, i) => <span key={i} className="home-bone"
          style={{ aspectRatio: r,
            flex: `${r} 1 calc(${r} * var(--row))` }} />)}
      </div>
    </div>
  </div>;
}

export function RouteSkeleton({ label, other }: { label: string;
  other: React.ReactNode }) {
  return usePathname() === "/client" ? <HomeShape label={label} />
    : other;
}
