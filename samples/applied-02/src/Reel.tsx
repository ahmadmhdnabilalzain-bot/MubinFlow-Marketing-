import React from 'react';
import { useCurrentFrame } from 'remotion';
import copy from './copy.json';
import { loadFonts, LATIN } from './fonts';
import { C, H, SC, T, W } from './theme';
import { HideCtx, Lang, TextBlock } from './Text';
import { Grain, Vignette } from './draw/Shared';
import { S1 } from './scenes/S1';
import { S2 } from './scenes/S2';
import { S3, dayOf } from './scenes/S3';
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
  const lab = s2 ? C.cream : C.black;
  const t0 = s2 ? SC.s2[0] + 3 : SC.s3[0] - 30;
  const dayLocal = f - SC.s3[0];
  const n = s2 ? 1 : dayOf(dayLocal);
  const start = s2 ? SC.s2[0] + 3 : SC.s3[0] + (n - 2) * 18;
  const out = s2 || n === 5 ? undefined : start + 18;
  return (
    <>
      <TextBlock
        lang={lang}
        f={f}
        hide={hide}
        id="day"
        lines={[c.day]}
        size={T.dayLabel}
        color={lab}
        y={528}
        inF={t0}
        x0={190}
        x1={890}
      />
      <TextBlock
        lang="en"
        f={f}
        hide={hide}
        id={`num${n}`}
        lines={[String(n)]}
        size={T.numeral}
        color={col}
        y={640}
        inF={n === 2 ? SC.s3[0] - 30 : start}
        outF={out}
        x0={190}
        x1={890}
        pitch={1.1}
      />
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
        size={170}
        color={C.cream}
        y={520}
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
        y={742}
        inF={s - 30}
        ls={9}
        pitch={1.2}
      />
      <TextBlock
        lang="en"
        f={f}
        hide={hide}
        id="pilltext"
        lines={[c.link]}
        size={T.pill}
        color={C.black}
        y={993}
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
        y={1118}
        inF={s + 12}
        weight={400}
        pitch={1.32}
        stagger={3}
      />
    </>
  );
};
