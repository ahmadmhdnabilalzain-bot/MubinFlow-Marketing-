import React from 'react';
import { useCurrentFrame } from 'remotion';
import copy from './copy.json';
import { loadFonts, LATIN } from './fonts';
import { C, H, SC, T, W } from './theme';
import { HideCtx, Lang, TextBlock } from './Text';
import { Grain, Vignette } from './draw/Shared';
import { S1 } from './scenes/S1';
import { S2 } from './scenes/S2';
import { S3 } from './scenes/S3';
import { S4 } from './scenes/S4';
import { S5 } from './scenes/S5';

export type ReelProps = { lang: Lang; hideText?: string[] };

export const Reel: React.FC<ReelProps> = ({ lang, hideText = [] }) => {
  loadFonts();
  const f = useCurrentFrame();
  const ar = lang === 'ar';
  return (
    <div
      style={{
        width: W,
        height: H,
        position: 'relative',
        background: C.black,
        overflow: 'hidden',
      }}
    >
      {f < SC.s1[1] && <S1 f={f} />}
      {f >= SC.s2[0] && f < SC.s2[1] && <S2 f={f - SC.s2[0]} glyph="" />}
      {f >= SC.s3[0] && f < SC.s3[1] && <S3 f={f - SC.s3[0]} ar={ar} />}
      {f >= SC.s4[0] && f < SC.s4[1] && <S4 f={f - SC.s4[0]} />}
      {f >= SC.s5[0] && (
        <S5
          f={f - SC.s5[0]}
          hidePill={hideText.includes('*') || hideText.includes('pill')}
        />
      )}
      <Grain frame={f} opacity={0.045} />
      <Vignette />
      <HideCtx.Provider value={hideText}>
        <Texts f={f} lang={lang} hide={false} />
      </HideCtx.Provider>
    </div>
  );
};

const Texts: React.FC<{ f: number; lang: Lang; hide: boolean }> = ({
  f,
  lang,
  hide,
}) => {
  const c = copy[lang];
  const base = { lang, f, hide };
  return (
    <>
      {f < SC.s1[1] && (
        <>
          <TextBlock
            {...base}
            id="hook1"
            lines={[c.hook[0]]}
            size={T.hook}
            color={C.black}
            y={lang === 'ar' ? 380 : 404}
            inF={-30}
          />
          <TextBlock
            {...base}
            id="hook2"
            lines={[c.hook[1]]}
            size={T.hook}
            color={C.orangeLo}
            y={lang === 'ar' ? 545 : 406 + T.hook * 1.1}
            inF={-30}
          />
        </>
      )}
      <Days f={f} lang={lang} hide={hide} />
      {f >= SC.s2[0] && f < SC.s2[1] && (
        <TextBlock
          {...base}
          id="loc"
          lines={[c.loc]}
          size={T.support}
          color={C.cream}
          y={1110}
          inF={SC.s2[0] + 18}
          weight={400}
        />
      )}
      {f >= SC.s4[0] && f < SC.s4[1] && (
        <TextBlock
          {...base}
          id="door"
          lines={c.door}
          size={T.hero}
          color={C.black}
          y={276}
          inF={SC.s4[0] + 6}
          stagger={6}
        />
      )}
      {f >= SC.s5[0] && <Card f={f} lang={lang} hide={hide} />}
    </>
  );
};

// Numeral schedule (global frames): [digit, frame the change starts].
// A change takes 4 frames; each digit is whole for at least 17 frames.
const NUMS: [number, number][] = [
  [1, 77],
  [2, 126],
  [3, 150],
  [4, 171],
  [5, 193],
];

const Days: React.FC<{ f: number; lang: Lang; hide: boolean }> = ({
  f,
  lang,
  hide,
}) => {
  const c = copy[lang];
  const s2 = f >= SC.s2[0] && f < SC.s2[1];
  const s3 = f >= SC.s3[0] && f < SC.s3[1];
  if (!s2 && !s3) return null;
  const col = s2 ? C.cream : C.black;
  const scene = s2 ? SC.s2 : SC.s3;
  return (
    <>
      <TextBlock
        lang={lang}
        f={f}
        hide={hide}
        id="day"
        lines={[c.day]}
        size={T.dayLabel}
        color={col}
        y={528}
        inF={s2 ? SC.s2[0] + 3 : SC.s3[0] - 30}
        x0={190}
        x1={890}
      />
      {NUMS.map(([d, t], i) => {
        const next = NUMS[i + 1]?.[1];
        const inScene = t < scene[1] && (next === undefined || next > scene[0]);
        if (!inScene) return null;
        return (
          <TextBlock
            key={d}
            lang="en"
            f={f}
            hide={hide}
            id={`num${d}`}
            lines={[String(d)]}
            size={T.numeral}
            color={col}
            y={640}
            inF={t <= scene[0] ? scene[0] - 30 : t}
            outF={next !== undefined && next < scene[1] ? next : undefined}
            inLen={4}
            outLen={2}
            rise={0.5}
            x0={190}
            x1={890}
            pitch={1.1}
          />
        );
      })}
    </>
  );
};

const Card: React.FC<{ f: number; lang: Lang; hide: boolean }> = ({
  f,
  lang,
  hide,
}) => {
  const c = copy[lang];
  const s = SC.s5[0];
  const base = { lang, f, hide };
  return (
    <>
      <TextBlock
        {...base}
        lang="ar"
        id="logoAr"
        lines={['رمال']}
        size={150}
        color={C.cream}
        y={436}
        inF={s - 30}
        pitch={1.1}
      />
      <TextBlock
        lang="en"
        f={f}
        hide={hide}
        id="logoEn"
        lines={['RIMAL ROASTERY']}
        size={T.wordmark}
        color={C.cream}
        y={636}
        inF={s - 30}
        ls={9}
        pitch={1.2}
      />
      <TextBlock
        {...base}
        id="action"
        lines={c.action}
        size={T.action}
        color={C.cream}
        y={742}
        inF={s + 2}
        stagger={6}
      />
      <TextBlock
        lang="en"
        f={f}
        hide={hide}
        id="pilltext"
        lines={[c.link]}
        size={T.pill}
        color={C.black}
        y={1002}
        inF={s + 6}
        pitch={1.1}
        x0={140}
        x1={940}
        stagger={0}
      />
      <TextBlock
        {...base}
        id="terms"
        lines={c.terms}
        size={T.terms}
        color={C.cream}
        y={1124}
        inF={s + 9}
        weight={400}
        pitch={1.32}
        stagger={3}
      />
    </>
  );
};
