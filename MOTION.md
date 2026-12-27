# Motion in the design, and how it is rebuilt

**Where this comes from.** `design/source/` was not in the folder. The full source was packed inside `design/rodood.ai - Landing page.html`, so the animation code was read from there. The running page was also captured every 0.5 s at 390×844 and 1440×900 in both languages: 19 s of playing, then a full scroll, then each "Try it" question.

**How the design moves.** One timer ticks every 620 ms. Each tick changes CSS classes, and CSS transitions do the movement. Nothing in the design is linked to scrolling. The scroll-linked motion below comes from the brief.

## Part 1. What the design does

| # | Animation | Starts | What moves, in order | Timing and easing | How it ends |
|---|---|---|---|---|---|
| D1 | Hero: messages drop | Page load | 7 messages, one per tick. Each falls 240px, turning from 18° to its resting angle, while fading in | 0.5 s each, 0.62 s apart, `cubic-bezier(.3,1.5,.5,1)` (overshoots). Fade 0.3 s | Piled over the phone by 4.3 s |
| D2 | Hero: bar bends | Each message landing | Plates on both sides tilt 1.5° per message, up to 11° | 0.5 s, `cubic-bezier(.3,1.6,.5,1)` | Straightens as messages are answered |
| D3 | Hero: phone shakes | From 3rd message | Phone moves ±2px and turns ±0.6° | 0.5 s loop, linear | Stops when the first answer is sent (6.2 s) |
| D4 | Hero: messages answered | 6.2 s | In arrival order, text changes to the reply, bubble turns lime, dot turns dark | One per tick, 0.3 s colour change | All 7 answered by 10.5 s |
| D5 | Hero: answers leave | 3 ticks after each answer | Bubble slides 60px down and inward, shrinks to 25%, fades | 0.5 s move, 0.3 s fade | Gone |
| D6 | Hero: rows tick | From 3rd answer | Row bar turns lime, tick fades in, one row per tick | 0.3 s | 4 of 4 ticked |
| D7 | Hero: counter | Every tick | Red badge counts 1 to 7, then down to 0 | Instant. Red to lime 0.3 s | 0, lime |
| D8 | Hero: the lift | 11.8 s | Arms and bar rise 252px, overhead | 1.1 s, `cubic-bezier(.5,.05,.2,1)` | Holds 5 s |
| D9 | Hero: status label | With D8 | "All answered" rises 20px and fades in | 0.4 s ease | Holds, then the **whole hero loops** every 17.4 s |
| D10 | Hero B: clock hand | Every tick | Barbell hand turns 45°, each hour turns lime and grows 6% | 0.55 s, `cubic-bezier(.4,1.5,.5,1)` | Loops every 6.2 s |
| D11 | Two losses: scale | Page load | Beam rocks from -9° to 9° and back | 5 s, ease-in-out, rests at each end | Never ends |
| D12 | Try it: question | Tapping a question | Bubble rises 16px, scales from 0.94, fades in | 0.4 s, `cubic-bezier(.3,1.5,.5,1)` | Stays |
| D13 | Try it: typing dots | With D12 | 3 dots fade 0.2 to 1, 0.2 s apart | 0.9 s, alternating | Removed after 0.85 s |
| D14 | Try it: reply | After dots | Same pop as D12 | 0.4 s | Stays |
| D15 | Try it: knee question | After dots | Screen turns yellow, raised hand and "Not one for the AI" pop in | 0.3 s colour, 0.4 s pop | Stays |
| D16 | Questions: plus sign | Tap | Plus turns 45° into a cross | 0.25 s | Stays |
| D17 | Buttons | Hover, press | Main button sinks 3px on press. Question buttons slide 4px on hover | 0.15 s | Returns |
| D18 | "Try it" link | Tap | Page glides to the section | Browser smooth scroll | Arrives |
| D19 | "Book" note | Tap | A note says a booking link will open here | Instant, 2.6 s | Disappears |
| D20 | Stop motion | Tap, or reduced motion | Everything freezes, showing a half-answered hero | Instant | Not remembered after leaving |
| - | Steps, limits, control, first coaches, final | - | **Still in the design.** No motion exists for them | - | - |

## Part 2. What is being built

Seconds are from the start of each animation. "Final state" is also what appears with motion stopped, reduced motion, or no JavaScript.

| # | Animation | Starts | What moves, in order | Timing and easing | Final state |
|---|---|---|---|---|---|
| M1 | Hero: messages drop | Page load, once | 6 messages fall 300px with weight, land, squash slightly, settle | 0.4 to 3.0 s, one every 0.45 s. Fall `power2.in`, settle `back.out` | Leads into M4 |
| M2 | Hero: bar bends | Each landing | Plates tilt further per message, then straighten per answer | 0.45 s, `back.out(2.5)` | Straight |
| M3 | Hero: phone shakes | Each landing | Short knock, stronger every time, then a steady shake when full | 0.3 s knocks, 3.1 to 3.7 s shake | Still from 3.7 s |
| M4 | Hero: 5 answered | 3.7 s | Message flips to its lime reply, then drops into its row on the phone | One every 0.5 s | Off the pile |
| M5 | Hero: 1 for the coach | After the 5th answer | Knee message turns yellow, "To the coach", then moves to the coach row | About 0.8 s | Yellow row, coach mark |
| M6 | Hero: rows and counter | With each arrival | Row lights up and its tick pops. Badge counts up to 6, down to 1 | 0.25 s | 5 ticks, 1 coach mark, badge 1 |
| M7 | Hero: the lift | About 7 s | Bar goes overhead, label rises in | 1.1 s, `power3.inOut` | "5 answered · 1 for the coach" by about 8 s. No loop |
| M8 | Two losses: scale | Scroll-linked | Tips to one side, then the other, less each time. Then the rodood.ai mark lands and it levels. Kettlebell goes from sad to happy | Follows the scroll, 0.5 s smoothing | Level, happy |
| M9 | Try it: question, dots, reply | First view, then each tap | As D12 to D14 | 0.4 s pop, 0.85 s dots, 0.4 s pop | Question, reply, "AI reply" |
| M10 | Try it: knee question | Tap | Dots start, then freeze and are knocked away. Phone jolts, screen turns yellow, hand slaps up. The question slides across to the coach's side and gets a "To the coach" tag | About 2 s | Yellow screen, question on the coach's side |
| M11 | Three steps | Scroll-linked | A weight plate rolls down one line through all three steps. Each medal rolls in from the start side as it arrives, and the plate takes that medal's colour | Follows the scroll | Full line, medals upright |
| M12 | Final | Section in view, once | One last message is answered and drops into the phone, the bar goes up, the label rises | About 3 s | Same as the end of the hero. Everything still |
| M13 | Small entrances | Section in view, once | Reply bubbles pop from their own sides. Kettlebell hops and its bubble pops. Sign swings on its pins, "To the coach" tapes are slapped on. Phone screenshot slides up | 0.3 to 0.7 s each | As designed |
| M14 | Questions: plus sign | Tap | As D16 | 0.25 s | As D16 |
| M15 | Buttons | Hover, press | As D17, mirrored in Arabic | 0.15 s | Returns |
| M16 | "Try it" link | Tap | As D18, only from a tap | Browser smooth scroll | Arrives |
| M17 | Stop motion | Tap | Everything jumps to its final state. Remembered on this device | Instant | Final states |

## Part 3. Decided against, and why

- **D10, the clock hero.** You asked for the hero used in the full-page phone design, which is the barbell.
- **D19, the booking note.** It was a stand-in. The button now opens WhatsApp.
- **D9, "All answered".** Your rule: never say this. The label is "5 answered · 1 for the coach".
- **D9, the loop.** Your rule: play once.
- **Colour fades in D4, D6, D7 and D15.** Only opacity and transform may animate, so two layers cross-fade. It looks the same.

Nothing in the design was impossible to reproduce.

## Part 4. Result

Checked against the code, the browser tests and the screen recordings in `delivery/recordings/`.

### The design's animations

| # | Animation | Result | What is different |
|---|---|---|---|
| D1 | Messages drop | Changed | 6 messages, not 7. They fall 300px, faster and heavier, and squash on landing |
| D2 | Bar bends | Changed | 1.7° per message instead of 1.5°, and it straightens as answers land |
| D3 | Phone shakes | Changed | A knock on every landing, each stronger, then the steady shake |
| D4 | Messages answered | Changed | 5 are answered. The sixth turns yellow, "To the coach" |
| D5 | Answers leave | Changed | Each flies into its own row on the phone instead of fading out |
| D6 | Rows tick | Changed | 6 rows, not 4: 5 ticks and 1 coach mark. Ticks pop in |
| D7 | Counter | Changed | Counts to 6 and ends at 1 in yellow, not 0 in lime |
| D8 | The lift | Changed | Same height and 1.1 s. Slightly different easing. It stays up |
| D9 | Label | Changed | Same movement. Says "5 answered · 1 for the coach". No loop |
| D10 | Clock hero | **Missing, on purpose** | It belongs to the design's other hero |
| D11 | Scale rocks | Changed | Follows the scroll and ends level, instead of rocking forever |
| D12 | Question pops in | Same | |
| D13 | Typing dots | Changed | Same length. The dots also bob, and pulse faster |
| D14 | Reply pops in | Same | |
| D15 | Knee question | Changed | Now a full stop and hand-over, see M10 |
| D16 | Plus sign | Same | |
| D17 | Buttons | Changed | Same movement, mirrored in Arabic. Hover colours change at once |
| D18 | Glide to "Try it" | Same | |
| D19 | Booking note | **Missing, on purpose** | The button opens WhatsApp |
| D20 | Stop motion | Changed | Shows the finished state, not a half-answered hero. Remembered. With reduced motion the button is hidden, as nothing moves |

### The build plan

| # | Animation | Result | What is different from the plan |
|---|---|---|---|
| M1 | Messages drop | Same | |
| M2 | Bar bends | Same | |
| M3 | Phone shakes | Same | |
| M4 | 5 answered | Same | |
| M5 | 1 for the coach | Changed | 0.9 s, not 0.8 s |
| M6 | Rows and counter | Same | |
| M7 | The lift | Same | |
| M8 | Scale | Same | |
| M9 | Question, dots, reply | Same | |
| M10 | Knee question | Changed | 2.3 s, not 2 s |
| M11 | Three steps | Same | |
| M12 | Final | Same | |
| M13 | Small entrances | Same | |
| M14 | Plus sign | Same | |
| M15 | Buttons | Same | |
| M16 | Glide to "Try it" | Same | |
| M17 | Stop motion | Same | |

Nothing in the build plan is missing.

## Part 5. Changes after the first version

- The "We're starting with 5 coaches" section was removed, and the price tag swing in M13 went with it.
- The weights now run from smallest outside to biggest inside. The bend (M2) and the lift (M7, M12) are unchanged.
- The phones are drawn as an iPhone 17 Pro Max and the tablet as an iPad Pro. Messages still land in their own rows, and the "Try it" jolt moves the whole phone.
- The hero is at least as tall as the screen, and its scene is larger on big screens.
