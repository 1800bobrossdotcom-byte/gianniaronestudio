# Visual foundations

Use these principles to express the chosen direction. They are not a substitute for project tokens or an existing design system.

## Composition

Start with information relationships:

- Group what is understood together.
- Separate changes in task, topic, or mode.
- Give the primary action a stable location.
- Let comparison items share an axis.
- Keep reading order valid without visual positioning.

Build a macro rhythm before tuning gaps. Vary section depth according to content instead of repeating one vertical interval mechanically.

Use grids to create relationships, not to fill every cell. Controlled asymmetry works when the reading order and alignment anchors remain clear. Overlap must survive zoom, localization, and narrow screens.

Check the page as a silhouette. One area should lead, supporting areas should have distinct weight, and repeated elements should not flatten the hierarchy.

## Typography

Assign roles before choosing faces:

- Display voice for the strongest ideas
- Reading face for sustained text
- Interface face or treatment for controls and compact data
- Numeric behavior for tables, prices, timers, or measurements

One family can work when its optical sizes, widths, weights, and spacing create enough role separation. Multiple families can work when their contrast supports the concept. Do not add a second family merely to satisfy a formula.

Prefer:

- A fluid type scale with controlled minimum and maximum sizes
- Comfortable reading measure, usually narrower for prose than interface labels
- Line height based on size, width, and script
- Weight and size before color alone for hierarchy
- Real italics and intended variable axes
- Stable fallback metrics where layout shift matters

Test uppercase, long words, mixed numerals, punctuation, and the actual writing system. Avoid extreme tracking that damages word shape.

## Color

Give colors jobs:

- Text and subdued text
- Canvas and elevated surfaces
- Border or separation
- Primary action
- Semantic success, warning, danger, and information
- Selection, focus, and hover

A distinctive palette is a relationship, not a list of unusual values. Decide the dominant field, contrast model, accent scarcity, and temperature. Verify contrast in actual component states.

Avoid making low-contrast text the default expression of sophistication. Muted content still needs to be readable. Do not communicate state through hue alone.

If using perceptual color spaces such as OKLCH, provide compatible fallbacks when required by the project's browser support.

## Shape and depth

Radius, border, shadow, blur, and texture should describe hierarchy or material:

- Radius can distinguish object types or interaction affordances.
- Borders can organize dense systems more efficiently than shadow.
- Shadow should correspond to elevation, focus, or overlap.
- Blur and transparency need a readable fallback and measured performance.
- Texture should support the concept without reducing text clarity.

Avoid applying the same rounded container and shadow to every region. A layout made entirely of containers loses its larger composition.

## Imagery and graphics

Choose an image language:

- Documentary, product, diagrammatic, illustrative, typographic, data-driven, or abstract
- Cropping and focal behavior
- Color treatment
- Aspect-ratio rules
- Caption and attribution treatment

Use supplied or properly licensed assets. Do not silently hotlink random images. Ask before invoking an image-generation service or sending brand material to one.

Reserve space to prevent layout shift. Supply meaningful alternative text for informative images and empty alternative text for decorative images.

Icons should be recognizable at the rendered size and come from one coherent visual family. Prefer a familiar symbol plus a label over an ambiguous custom glyph.

## Content as a design material

Write or preserve concrete, plausible content. Hierarchy cannot be judged with repeated filler.

Include enough variation to expose problems:

- A short and a long title
- Optional metadata
- Empty and full collections
- Large and negative numeric values
- Error and recovery copy
- Localization expansion when relevant

Do not invent evidence. Use clearly marked examples when real content is unavailable.

## Optical finish

After the system works:

- Balance perceived, not only numeric, spacing.
- Align glyphs and icons optically where needed.
- Correct isolated widows without damaging responsive flow.
- Tune divider strength against the actual background.
- Check antialiasing and font rendering on the target platforms.
- Remove details that compete with the signature element.

Polish should clarify the thesis, not conceal a weak one.
