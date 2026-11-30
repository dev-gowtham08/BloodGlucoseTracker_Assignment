import React from 'react';

export default function Intro() {
  return (
    <section className="intro" aria-labelledby="intro-title">
          <span className="eyebrow"><span aria-hidden="true">✦</span> A LITTLE CARE, EVERY DAY</span>
          <h1 id="intro-title">A clearer picture of <em>your health.</em></h1>
          <p>Keep your glucose readings together, understand your patterns, and take each day one step at a time.</p>
          <div className="intro-note"><span className="note-icon" aria-hidden="true">♡</span><span><strong>Made for everyday moments</strong><br />Simple tracking, at your own pace.</span></div>
          <div className="illustration" aria-hidden="true"><div className="illustration-orbit orbit-one"></div><div className="illustration-orbit orbit-two"></div><div className="illustration-card"><span className="illustration-label">YOUR DAILY CHECK-IN</span><span className="illustration-heart">♥</span><span className="illustration-caption">A little progress adds up.</span></div><div className="sparkle">✳</div></div>
        </section>
  );
}
