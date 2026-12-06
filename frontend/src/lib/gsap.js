/**
 * One place to import GSAP from, so plugins are registered exactly once.
 * Import { gsap, ScrollTrigger, ... } from '../lib/gsap' everywhere else.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, useGSAP);

/** Media-query strings reused with gsap.matchMedia() in every section. */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 900px)',
  finePointer: '(hover: hover) and (pointer: fine)',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;

export { gsap, ScrollTrigger, Draggable, useGSAP };
