'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import SnitchCursor from './components/SnitchCursor';
import ElysiumLogoSvg from './components/ElysiumLogoSvg';

const CastleScene = dynamic(() => import('./components/CastleScene'), {
  ssr: false,
});

const TomRiddleDiary = dynamic(() => import('./components/TomRiddleDiary'), {
  ssr: false,
  loading: () => <div className="diary-loading">Summoning the Diary...</div>,
});

const FEST_EVENTS = [
  {
    id: 'sorting-of-words',
    category: 'Opening Ceremony',
    time: 'Day I • 10:00 AM',
    title: 'The Sorting of Words',
    venue: 'The Great Hall & Pitch Overlook',
    description:
      'As silver mist gathers beneath the enchanted ceiling, the Literary Prefects awaken the grand festival quills and summon all four houses to the parchment.',
  },
  {
    id: 'goblet-of-rhymes',
    category: 'Poetry Duel',
    time: 'Day I • 04:00 PM',
    title: 'The Goblet of Rhymes',
    venue: 'Quidditch Stadium Towers',
    description:
      'Four houses clash across the grand stands in a rapid-fire spoken-word tournament where rhythm, wit, and nerve claim the House Cup.',
  },
  {
    id: 'dark-drafts',
    category: 'Masterclass',
    time: 'Day II • 11:30 AM',
    title: 'Defense Against Dark Drafts',
    venue: 'Restricted Library Archives',
    description:
      'Banish the curse of the blank page, construct gothic mysteries, and sharpen atmospheric worldbuilding with master storytellers.',
  },
  {
    id: 'midnight-quill-gala',
    category: 'Closing Gala',
    time: 'Day II • 08:00 PM',
    title: 'The Midnight Quill Gala',
    venue: 'Astronomy Tower & Pitch Commons',
    description:
      'Lantern-lit fireside verse, acoustic ballads under the Highland moon, and the crowning of the Elysium Laureate.',
  },
];

export default function Home() {
  const [spellCast, setSpellCast] = useState(false);
  const [diaryReady, setDiaryReady] = useState(false);
  const [wandActive, setWandActive] = useState(false);
  const [wandVanished, setWandVanished] = useState(false);
  const [ignited, setIgnited] = useState(false);
  const [flashed, setFlashed] = useState(false);

  const audioCtxRef = useRef(null);
  const pageRef = useRef(null);
  const lumosBtnRef = useRef(null);
  const wandActorRef = useRef(null);
  const wandTipRef = useRef(null);
  const patronusStageRef = useRef(null);
  const castleProgressRef = useRef(0);

  const handleDiaryReady = useCallback(() => {
    setDiaryReady(true);
  }, []);

  // Register GSAP plugins client-side only & clean up audio/DOM nodes on unmount
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    const patronusStage = patronusStageRef.current;
    return () => {
      patronusStage?.replaceChildren();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  // Lock body scroll before Lumos is cast; unlock once landing page opens
  useEffect(() => {
    if (!spellCast) {
      document.body.classList.add('scroll-locked');
    } else {
      document.body.classList.remove('scroll-locked');
    }

    return () => {
      document.body.classList.remove('scroll-locked');
    };
  }, [spellCast]);

  // Choreographed GSAP ScrollTrigger animations (Hero exit + Text reveal + Diary sweeping from left corner)
  useEffect(() => {
    if (!spellCast || !diaryReady) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const smoother = ScrollSmoother.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 0.9,
          effects: false,
          smoothTouch: 0,
        });

        // Pin 3D Castle Stage cleanly inside ScrollSmoother & drive camera progress
        ScrollTrigger.create({
          trigger: '.castle-journey-section',
          start: 'top top',
          end: 'bottom bottom',
          pin: '.castle-sticky-stage',
          pinSpacing: false,
          scrub: 1.05,
          onUpdate: (self) => {
            castleProgressRef.current = self.progress;
          },
        });

        // 1. Hero Elysium lifts & dissolves into twilight mist early in the flight (GPU-only transform/opacity)
        gsap.to('.elysium-content', {
          y: -85,
          scale: 0.92,
          autoAlpha: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: '.castle-journey-section',
            start: 'top top',
            end: '28% top',
            scrub: true,
          },
        });

        gsap.to('.scroll-cue', {
          y: 25,
          autoAlpha: 0,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: '.castle-journey-section',
            start: 'top top',
            end: '16% top',
            scrub: true,
          },
        });

        // Storytelling whisper emerges in the mist mid-approach toward the castle tower
        const storyTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: '.castle-journey-section',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });

        storyTl
          .fromTo(
            '.castle-story-whisper',
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power2.out' },
            0.22
          )
          .to(
            '.castle-story-whisper',
            { y: -12, duration: 0.28, ease: 'none' },
            0.38
          )
          .to(
            '.castle-story-whisper',
            { autoAlpha: 0, y: -32, duration: 0.16, ease: 'power2.in' },
            0.66
          );

        // Seamless mist bridge into Quidditch & Diary section right as the whisper fades
        gsap.fromTo(
          '.castle-transition-mist',
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.castle-journey-section',
              start: '68% bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );

        // Pin Quidditch backdrop cleanly inside ScrollSmoother
        ScrollTrigger.create({
          trigger: '.quidditch-section',
          start: 'top top',
          end: 'bottom bottom',
          pin: '.quidditch-sticky-bg',
          pinSpacing: false,
        });

        // 2. Unified smooth GSAP ScrollTrigger timeline from Elysium -> Quidditch Header & Book
        const bookEntranceTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 90%',
            end: 'top 15%',
            scrub: true,
            fastScrollEnd: true,
          },
        });

        bookEntranceTl
          .fromTo(
            '.section-kicker',
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.section-heading',
            { autoAlpha: 0, y: 38, scale: 0.94 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' },
            0.08
          )
          .fromTo(
            '.section-desc',
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' },
            0.16
          )
          .fromTo(
            '.diary-flip-wrapper',
            {
              autoAlpha: 0,
              x: -80,
              y: 80,
              rotation: -6,
              scale: 0.78,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.75,
              ease: 'power3.out',
            },
            0.12
          )
          .fromTo(
            '.left-slot',
            { x: -24, scale: 0.8, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
            0.65
          )
          .fromTo(
            '.right-slot',
            { x: 24, scale: 0.8, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
            0.65
          )
          .fromTo(
            '.diary-pagination-bar',
            { y: 16, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' },
            0.7
          );

        return () => smoother.kill();
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(
          '.elysium-content, .section-kicker, .section-heading, .section-desc, .diary-flip-wrapper, .diary-arrow-slot, .diary-pagination-bar',
          {
            clearProps: 'all',
            autoAlpha: 1,
          }
        );
      });

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, [spellCast, diaryReady]);

  // Play crystal silver Lumos chime using Web Audio API
  const playSilverLumosSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.07;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + 1.0);
      });
    } catch (e) {
      console.warn('Audio not allowed yet:', e);
    }
  };

  const launchWandWhirlTrail = (centerX, centerY, radiusX, radiusY, duration = 0.64) => {
    const stage = patronusStageRef.current;
    if (!stage) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    stage.innerHTML = '';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'patronus-svg');
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);

    // Full ellipse path around the LUMOS button starting from right (angle 0)
    const d = [
      `M ${centerX + radiusX} ${centerY}`,
      `A ${radiusX} ${radiusY} 0 1 1 ${centerX - radiusX} ${centerY}`,
      `A ${radiusX} ${radiusY} 0 1 1 ${centerX + radiusX} ${centerY}`,
    ].join(' ');

    const whirlPath = document.createElementNS(svgNS, 'path');
    whirlPath.setAttribute('d', d);
    whirlPath.setAttribute('class', 'wand-whirl-path');
    svg.appendChild(whirlPath);
    stage.appendChild(svg);

    const len = whirlPath.getTotalLength();
    gsap.set(whirlPath, {
      strokeDasharray: `${len * 0.38} ${len}`,
      strokeDashoffset: len * 0.38,
      opacity: 0,
    });

    gsap.timeline()
      .to(whirlPath, { opacity: 0.85, duration: 0.14, ease: 'power1.out' }, 0)
      .to(whirlPath, { strokeDashoffset: -len * 0.95, duration, ease: 'power1.inOut' }, 0)
      .to(whirlPath, { opacity: 0, duration: 0.22, ease: 'power2.out' }, duration - 0.16);

    // Emit trailing silver-blue glitters along the oval whirl path
    const whirlGlitterCount = 34;
    for (let i = 0; i < whirlGlitterCount; i++) {
      const glitter = document.createElement('div');
      glitter.className = i % 3 === 0 ? 'patronus-glitter is-star' : 'patronus-glitter';
      stage.appendChild(glitter);

      const pt = whirlPath.getPointAtLength((i / whirlGlitterCount) * len);
      const spreadX = (Math.random() - 0.5) * 34;
      const spreadY = (Math.random() - 0.5) * 34 + 10;
      const delay = (i / whirlGlitterCount) * (duration * 0.92);
      const startScale = Math.random() * 0.85 + 0.45;

      gsap.fromTo(
        glitter,
        {
          x: pt.x,
          y: pt.y,
          scale: startScale,
          rotation: Math.random() * 180,
          opacity: 0,
        },
        {
          x: pt.x + spreadX,
          y: pt.y + spreadY,
          scale: 0,
          rotation: '+=90',
          duration: 0.68,
          delay,
          ease: 'power2.out',
          keyframes: [
            { opacity: 0.95, duration: 0.12 },
            { opacity: 0.7, duration: 0.22 },
            { opacity: 0, duration: 0.34 },
          ],
        }
      );
    }
  };

  const launchPatronusCharm = () => {
    const stage = patronusStageRef.current;
    const tipEl = wandTipRef.current;
    if (!stage || !tipEl) return;

    const tipRect = tipEl.getBoundingClientRect();
    const startX = tipRect.left + tipRect.width / 2;
    const startY = tipRect.top + tipRect.height / 2;
    const endX = Math.max(18, window.innerWidth * 0.045);
    const endY = Math.max(18, window.innerHeight * 0.055);

    // Control point creates a graceful upward-left Expecto Patronum arc
    const ctrlX = startX * 0.42 + endX * 0.58 - window.innerWidth * 0.08;
    const ctrlY = startY * 0.28 + endY * 0.72 + window.innerHeight * 0.06;

    const svgNS = 'http://www.w3.org/2000/svg';
    stage.innerHTML = '';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'patronus-svg');
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);

    const defs = document.createElementNS(svgNS, 'defs');
    const filter = document.createElementNS(svgNS, 'filter');
    filter.setAttribute('id', 'patronus-glow-filter');
    filter.setAttribute('x', '-40%');
    filter.setAttribute('y', '-40%');
    filter.setAttribute('width', '180%');
    filter.setAttribute('height', '180%');
    const blur = document.createElementNS(svgNS, 'feGaussianBlur');
    blur.setAttribute('stdDeviation', '9');
    blur.setAttribute('result', 'coloredBlur');
    filter.appendChild(blur);
    defs.appendChild(filter);
    svg.appendChild(defs);

    const pathD = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

    const mistPath = document.createElementNS(svgNS, 'path');
    mistPath.setAttribute('d', pathD);
    mistPath.setAttribute('class', 'patronus-mist-path');
    mistPath.setAttribute('filter', 'url(#patronus-glow-filter)');

    const corePath = document.createElementNS(svgNS, 'path');
    corePath.setAttribute('d', pathD);
    corePath.setAttribute('class', 'patronus-core-path');

    svg.appendChild(mistPath);
    svg.appendChild(corePath);
    stage.appendChild(svg);

    const orb = document.createElement('div');
    orb.className = 'patronus-orb';
    stage.appendChild(orb);

    const pathLen = corePath.getTotalLength();
    gsap.set([mistPath, corePath], {
      strokeDasharray: pathLen,
      strokeDashoffset: pathLen,
      opacity: 1,
    });

    const progress = { t: 0 };
    const tl = gsap.timeline();

    // Stream shoots from wand tip to top-left corner
    tl.to([mistPath, corePath], {
      strokeDashoffset: 0,
      duration: 0.62,
      ease: 'power2.inOut',
    }, 0);

    tl.to(progress, {
      t: 1,
      duration: 0.62,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pt = corePath.getPointAtLength(progress.t * pathLen);
        gsap.set(orb, {
          x: pt.x,
          y: pt.y,
          scale: 0.7 + progress.t * 1.15,
          opacity: 1,
        });
      },
    }, 0);

    // Emit abundant ethereal silver-blue Patronus glitters & sparks along the arc
    const sparkCount = 48;
    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement('div');
      spark.className = i % 4 === 0 ? 'patronus-glitter is-star' : 'patronus-spark';
      stage.appendChild(spark);

      const t = i / sparkCount;
      const pt = corePath.getPointAtLength(t * pathLen);
      const jitterX = (Math.random() - 0.5) * 16;
      const jitterY = (Math.random() - 0.5) * 16;
      const driftX = (Math.random() - 0.65) * 85;
      const driftY = (Math.random() - 0.65) * 85;
      const delay = t * 0.54;

      gsap.fromTo(
        spark,
        {
          x: pt.x + jitterX,
          y: pt.y + jitterY,
          scale: Math.random() * 0.95 + 0.45,
          rotation: Math.random() * 180,
          opacity: 0,
        },
        {
          x: pt.x + jitterX + driftX,
          y: pt.y + jitterY + driftY,
          scale: 0,
          rotation: '+=120',
          duration: 0.78,
          delay,
          ease: 'power2.out',
          keyframes: [
            { opacity: 1, duration: 0.14 },
            { opacity: 0.75, duration: 0.24 },
            { opacity: 0, duration: 0.4 },
          ],
        }
      );
    }

    // Dissolve the trail into silver mist after hitting top-left corner
    tl.to([mistPath, corePath], {
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
    }, 0.52);

    tl.to(orb, {
      scale: 3.4,
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
    }, 0.56);
  };

  const castLumos = () => {
    if (spellCast || wandActive) return;

    playSilverLumosSound();
    setWandActive(true);

    const btnEl = lumosBtnRef.current;
    const wandEl = wandActorRef.current;

    if (btnEl && wandEl) {
      const btnRect = btnEl.getBoundingClientRect();
      const wandW = wandEl.offsetWidth || 380;
      const wandH = wandEl.offsetHeight || 380;
      const btnCenterX = btnRect.left + btnRect.width / 2;
      const btnCenterY = btnRect.top + btnRect.height / 2;
      const baseLeft = btnCenterX - wandW * 0.055;
      const baseTop = btnCenterY - wandH * 0.03;
      const radiusX = Math.min(140, Math.max(96, btnRect.width * 0.58));
      const radiusY = Math.max(56, btnRect.height * 0.95);

      const swirlState = { angle: 0, scaleR: 0 };
      const tl = gsap.timeline();

      // 1. Elder Wand sweeps in to the edge of the LUMOS button
      tl.fromTo(
        wandEl,
        {
          left: window.innerWidth + 40,
          top: window.innerHeight + 40,
          rotation: 14,
          scale: 0.92,
          opacity: 0,
        },
        {
          left: baseLeft + radiusX,
          top: baseTop,
          rotation: -10,
          scale: 1.05,
          opacity: 1,
          duration: 0.42,
          ease: 'power3.out',
        }
      );

      // 2. Beat 1: Wand flicks in a full circle whirl around the LUMOS button (tip unlit)
      tl.call(() => launchWandWhirlTrail(btnCenterX, btnCenterY, radiusX, radiusY, 0.64), null, 0.42);

      tl.to(
        swirlState,
        {
          angle: Math.PI * 2.15,
          duration: 0.64,
          ease: 'power1.inOut',
          keyframes: [
            { scaleR: 1, duration: 0.1 },
            { scaleR: 1, duration: 0.38 },
            { scaleR: 0, duration: 0.16 },
          ],
          onUpdate: () => {
            const offsetX = Math.cos(swirlState.angle) * radiusX * swirlState.scaleR;
            const offsetY = Math.sin(swirlState.angle) * radiusY * swirlState.scaleR;
            const wristTilt = -14 + Math.sin(swirlState.angle) * 20;
            gsap.set(wandEl, {
              left: baseLeft + offsetX,
              top: baseTop + offsetY,
              rotation: wristTilt,
            });
          },
        },
        0.42
      );

      // 3. Beat 2: Wand settles on LUMOS and a little light glows at the tip
      tl.set(wandEl, { left: baseLeft, top: baseTop, rotation: -14 }, 1.08);
      tl.call(() => setIgnited(true), null, 1.1);

      // 4. Beat 3: After the little light glows, Expecto Patronum shoots to top-left corner
      tl.call(() => launchPatronusCharm(), null, 1.52);

      // 5. Top-left flash & wave bloom as the charm arrives
      tl.call(() => setFlashed(true), null, 1.96);

      // 6. Wand vanishes gracefully
      tl.to(
        wandEl,
        {
          opacity: 0,
          x: 45,
          y: 70,
          scale: 0.86,
          rotation: -8,
          duration: 0.5,
          ease: 'power2.out',
        },
        1.98
      );

      // 7. Darkness lifts away completely, revealing the landing page
      tl.call(() => setSpellCast(true), null, 2.42);
    } else {
      setTimeout(() => setIgnited(true), 420);
      setTimeout(() => launchPatronusCharm(), 480);
      setTimeout(() => setFlashed(true), 920);
      setTimeout(() => setWandVanished(true), 980);
      setTimeout(() => setSpellCast(true), 1420);
    }
  };

  return (
    <div ref={pageRef}>
      {/* Custom Flapping Golden Snitch Cursor (active once landing page opens) */}
      <SnitchCursor active={spellCast} />

      {/* =========================================================
          Monochrome Lumos Intro Spell Gate (Initial Blurred State)
          ========================================================= */}
      <div
        className={`lumos-overlay ${spellCast ? 'spell-cast' : ''}`}
        onClick={castLumos}
      >
        <div className="lumos-symbol-wrap">
          <img
            src="/hallows.webp"
            alt="Deathly Hallows Symbol"
            className="hallows-symbol"
            draggable="false"
          />
        </div>

        <button
          type="button"
          ref={lumosBtnRef}
          className="lumos-btn"
          aria-label="Cast Lumos Spell"
          onClick={(e) => {
            e.stopPropagation();
            castLumos();
          }}
        >
          <span className="lumos-btn-spark">✦</span>
          <span className="lumos-btn-text">LUMOS</span>
          <span className="lumos-btn-spark">✦</span>
        </button>

        <p className="lumos-hint">"Whisper the incantation to unveil the castle..."</p>
      </div>

      {/* Elder Wand Container & Actor */}
      {!spellCast && (
        <div className="wand-container">
          <div
            ref={wandActorRef}
            className={`wand-actor ${wandActive ? 'wand-strike' : ''} ${
              wandVanished ? 'wand-vanish' : ''
            }`}
          >
            <img
              src="/wand.webp"
              alt="The Elder Wand"
              className="wand-img"
              draggable="false"
            />
            <div ref={wandTipRef} className={`wand-tip-glow ${ignited ? 'ignite' : ''}`} />
          </div>
        </div>
      )}

      {/* Expecto Patronum Charm Stream Stage (Wand Tip -> Top-Left Corner) */}
      {!spellCast && <div ref={patronusStageRef} className="patronus-stage" aria-hidden="true" />}

      {/* Pure White/Silver Spell Flash & Wave */}
      <div className={`spell-flash ${flashed ? 'active' : ''}`} />
      <div className={`spell-wave ${flashed ? 'expand' : ''}`} />

      {/* =========================================================
          Main Scrollable Page Shell (GSAP ScrollSmoother)
          ========================================================= */}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className={`page-shell ${spellCast ? 'revealed' : ''}`}>
        {/* Section 1: Scroll-Driven 3D Hogwarts Castle Journey & Elysium Hero */}
        <section className="castle-journey-section">
          <div className="castle-sticky-stage">
            <CastleScene scrollProgressRef={castleProgressRef} />
            <div className="vignette-overlay" />
            <div className="hero-bottom-fade" />
            <div className="castle-transition-mist" />

            <div className="elysium-content">
              <div className={`elysium-badge ${spellCast ? 'animate' : ''}`}>
                ✦ Hogwarts Litfest MMXXVI ✦
              </div>

              <ElysiumLogoSvg active={spellCast} />

              <div className="elysium-divider">
                <span className="divider-line" />
                <span className="divider-spark">✦</span>
                <span className="divider-line" />
              </div>

              <p className="elysium-subtitle">
                "Where ancient spells take form in ink, stories awaken in the dark."
              </p>
            </div>

            <div className="castle-story-whisper">
              <span className="story-whisper-mark">✦</span>
              <p className="story-whisper-text">
                “Let the curious gather,
                <br />
                let the impossible unfold.”
              </p>
            </div>

            <a href="#quidditch-events" className="scroll-cue">
              <span>Scroll to Approach the Castle</span>
              <span className="scroll-cue-arrow">↓</span>
            </a>
          </div>
        </section>

        {/* Section 2: Quidditch Stadium Backdrop + Tom Riddle Diary */}
        <section id="quidditch-events" className="quidditch-section">
          {/* Dark Textured Cloud/Fume Bridge dissolving the Castle -> Quidditch seam */}
          <div className="section-fume-bridge" aria-hidden="true">
            <div className="fume-layer fume-layer-a" />
            <div className="fume-layer fume-layer-b" />
          </div>

          {/* Sticky Monochrome Quidditch Stadium */}
          <div className="quidditch-sticky-bg">
            <div className="quidditch-bg-img" />
            <div className="quidditch-vignette" />
            <div className="quidditch-mist" />
          </div>

          {/* Tom Riddle Diary Foreground */}
          <div className="diary-foreground">
            <header className="quidditch-header">
              <span className="section-kicker">✦ Chronicles of the Pitch ✦</span>
              <h2 className="section-heading">Tom Riddle’s Diary</h2>
              <p className="section-desc">
                Open the leather-bound ledger to turn its pages and reveal each event.
              </p>
            </header>

            <TomRiddleDiary events={FEST_EVENTS} onReady={handleDiaryReady} />
          </div>
        </section>

        {/* Monochrome Footer */}
        <footer className="elysium-footer">
          <div className="footer-emblem">✦</div>
          <p className="footer-text">
            "Mischief Managed" • Elysium Litfest MMXXVI
          </p>
        </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
