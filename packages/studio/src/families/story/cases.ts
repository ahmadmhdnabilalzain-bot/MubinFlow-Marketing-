import type { Case } from '../../family';

const en = (text: string) => ({ text, lang: 'en' });

export const cases: readonly Case[] = [
  { name: 'story words', component: 'story-words', rest: 60, length: 90,
    start: true, props: { text: en('Is my car still covered?'),
      light: 'covered', exitFrames: 0 } },
  { name: 'story chat', component: 'story-chat', rest: 80, length: 100,
    start: true, props: { who: en('Client'), sides: 'them,us',
      messages: [en('Is my car still covered?'), en('Yes, until March.')],
      at: '8,40', exitFrames: 0 } },
  { name: 'story alerts', component: 'story-alerts', rest: 80, length: 100,
    start: true, props: { from: [en('Email'), en('Calendar')],
      body: [en('Renewal due today'), en('Call the client')], at: '6,36',
      urgent: 0, times: '09:00,09:05', exitFrames: 0 } },
  { name: 'story record', component: 'story-record', rest: 80, length: 100,
    start: true, props: { title: en('Motor policy'), tag: en('Example'),
      labels: [en('Cover'), en('Renewal')],
      values: [en('Active'), en('In March')], flag: 0, at: '8,24',
      exitFrames: 0 } },
  { name: 'story pile', component: 'story-pile', rest: 80, length: 100,
    start: true, props: { query: en('car cover'), at: '8,20,32',
      items: [en('quotes_v2.xlsx'), en('scan_0412.pdf'), en('Old notes')],
      exitFrames: 0 } },
  { name: 'story clock', component: 'story-clock', rest: 70, length: 90,
    props: { time: '17:40', day: en('Thursday'), exitFrames: 0 } },
  { name: 'story end', component: 'story-end', rest: 60, length: 90,
    props: { name: en('MubinFlow'),
      product: en('MubinFlow - Insurance Brokers') } },
  { name: 'story backdrop', component: 'story-backdrop', rest: 40,
    length: 60, noInk: true, props: { beats: '0,30', turn: 30 } },
];
