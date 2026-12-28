Read AGENTS.md and inspect the existing project before implementation.

Act as a senior motion designer, creative developer and SVG animation specialist. Create a premium, precisely choreographed landing-page preloader for MH Studio.

REFERENCE
https://dribbble.com/shots/20556676-Logo-Animation

LOGO
Use my attached MH monogram as the exact final shape.

MANDATORY REFERENCE ANALYSIS

Open the reference and inspect the actual animation frame by frame before writing code. Study its dot trajectories, acceleration, deceleration, liquid connections, separation, motion blur, color inversion, timing and final shape transformation.

Reproduce the reference's motion as accurately as possible, adapting its geometry to my MH monogram.

The most important requirement is that THE DOTS THEMSELVES MUST PHYSICALLY TRANSFORM INTO THE MH LOGO through continuous vector morphing.

ANIMATION CHOREOGRAPHY

Phase 01 — Orbital movement (0–500ms)
- Begin with four circular dots positioned around an invisible circular path.
- Use two slightly larger and two slightly smaller dots.
- Rotate them around a shared center with organic acceleration.
- Introduce subtle differences in velocity and spacing.
- Apply restrained directional motion blur during fast movement.

Phase 02 — Liquid interaction (500–1200ms)
- Bring the dots closer together along curved trajectories.
- Create realistic metaball connections when they approach.
- Allow them to stretch, merge, develop narrow connecting necks and separate naturally.
- Synchronize foreground and background color inversion with their movement.
- Match the reference's fluid elasticity and rhythm.

Phase 03 — Convergence (1200–2500ms)
- Accelerate the orbital movement.
- Gradually compress the formation.
- Merge the four dots into one dominant circular mass.
- Let the remaining circle travel along the curved trajectory with a controlled change in scale.
- Preserve momentum throughout the sequence.

Phase 04 — Dot-to-MH transformation (2500–3200ms)
THIS IS THE MOST IMPORTANT PART.

- Accelerate the dominant circle through a sweeping arc.
- Redistribute its mass into four connected animated shapes.
- Progressively morph each shape into a corresponding geometric section of the actual MH monogram.

Suggested mapping:
1. First dot → Left vertical stem of M.
2. Second dot → Central angular valley and diagonal structure of M.
3. Third dot → Tall shared vertical stem and upper extension.
4. Fourth dot → Right shoulder, diagonal connection and vertical leg of H.

Adapt the mapping according to the actual SVG geometry.

Each dot must continuously evolve through:

Circle → Stretched liquid form → Rounded geometric block →
Angular vector shape → Exact logo segment.

- Stagger the transformations by approximately 60–100ms.
- Allow neighboring shapes to influence each other visually.
- Gradually reduce corner radii as the geometry resolves.
- Maintain continuous movement of every contour.
- Make the negative spaces and internal cuts emerge naturally.
- Finish with perfectly sharp, mathematically aligned edges.
- All four segments must join seamlessly into the original MH logo.

Phase 05 — Logo settlement (3200–3700ms)
- Allow a subtle, controlled settling movement.
- Use minimal overshoot if necessary.
- Hold the completed monogram briefly.
- Maintain its exact original proportions and silhouette.

Phase 06 — Website reveal (3700–4400ms)
- Transition smoothly from the completed logo into the homepage.
- Use a refined expanding mask or synchronized curtain reveal.
- Begin the existing hero entrance animation during the final transition.
- Ensure visual continuity without a blank frame or abrupt cut.

VISUAL DIRECTION

- Primary background: #090909.
- Primary logo: #FFFFFF.
- Accent: Existing MH Studio burnt-orange brand color.
- Use burnt-orange and white color inversion inspired by the reference.
- Center the animation horizontally and vertically.
- Desktop logo width: approximately 140–180px.
- Mobile logo width: approximately 100–125px.
- Preserve generous negative space.
- No additional typography, loading percentages, progress bars, particles, glow or decorative elements.

TECHNICAL IMPLEMENTATION

- Use inline SVG, GSAP and MorphSVGPlugin or an equivalent precise vector interpolation technique.
- Convert the attached raster logo into a clean, manually refined SVG if an original SVG is unavailable.
- Preserve every angle, internal cut, proportion and negative space.
- Divide the exact logo silhouette into four compatible closed vector paths.
- Normalize path points, winding direction and anchor correspondence.
- Use custom intermediate SVG paths for controlled morphing.
- Use Bézier trajectories for orbital movement.
- Use dynamic metaball geometry or an SVG gooey filter during the liquid phase.
- Gradually eliminate the liquid filter before the final geometric transformation.
- Build everything inside one synchronized master GSAP timeline.
- Use custom easing curves for acceleration, inertia and smooth settlement.
- Target stable 60fps performance across desktop and mobile.
- Support prefers-reduced-motion and proper animation cleanup.

STRICTLY FORBIDDEN

- Fading out dots and fading in a separate logo.
- Hiding the transformation behind opacity.
- Replacing moving circles with a static image.
- Revealing a logo underneath a circular mask as a substitute for morphing.
- Generic bouncing dots or loading spinners.
- Random particle movements.
- Excessive elastic or cartoon-like effects.
- Distorting or redesigning the original monogram.
- Visible seams, snapping, flickering or sudden geometry changes.

QUALITY ASSURANCE

Inspect the finished animation at normal speed, 0.5x speed and 0.25x speed.

Compare intermediate frames against the Dribbble reference and overlay the final vector silhouette against my original MH logo to verify accuracy.

Every frame should look intentionally designed. Even when paused halfway through the transformation, the shapes should appear coherent, smooth and professionally constructed.

Implement the animation directly into the existing website. Preserve unrelated functionality and design.

Do not stop after creating a plan. Implement, preview, test and refine the animation until it achieves professional motion-design quality.