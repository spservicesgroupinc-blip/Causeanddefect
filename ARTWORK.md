# Cause & Defect artwork guide

**Make the bad idea visible in one frame.** Give an adult commuter a school desk with a steering wheel. Let him look as if this is a perfectly ordinary Tuesday.

Use this guide for article illustrations. For an exact match to an existing image, reuse the file in [assets](assets/). For a new story, open two references at full size, borrow their print treatment and staging, and invent a scene specific to the story.

## The reference shelf

| Published art | What to reproduce |
| --- | --- |
| [![A commuter steers his school desk in traffic](assets/single-file.webp)](assets/single-file.webp) | **Single file** · Start here for a human scene. The wheel and desk make the joke. The receding line repeats it. The bell against the red disc survives at a glance. |
| [![Sugar pours from a glass shaker onto money](assets/sugar.webp)](assets/sugar.webp) | **Sugar research** · For a money story, use a close-up. The sleeve, tilted shaker and stream lead the eye down to the cash. The flat red disc separates the white sugar from the paper. |
| [![A glum man wears a smiley pin under an umbrella](assets/fort-wayne.webp)](assets/fort-wayne.webp) | **Fort Wayne** · For a local story, pair a recognizable skyline with one face. The tiny yellow smiley pin contradicts the expression. That extra color is specific to this joke. |
| [![An owl family beside a working mother wearing stacked hats](assets/habitat.webp)](assets/habitat.webp) | **Human habitat** · For a comparison, put both subjects in the same scene. The calm nest on the left sets up the stack of hats on the right. Check the top crop. |

For a symmetrical composition, see [the assembly line](assets/traffic.webp). Older square illustrations show alternatives to the red disc, including [a diagonal stroke](assets/court.webp) and [a rising graph](assets/city.webp). Choose one red shape per composition.

## Build the visual joke

1. Read the headline, cause and defect in [stories.json](content/stories.json). Pick one physical object for each end of the chain.
2. Make the objects interact. Mount the wheel on the desk, pour the sugar onto cash, or wrap the [house in a receipt](assets/house.webp). Cut props until the connection reads without a caption.
3. Give people believable hands, ordinary clothes and deadpan expressions. Aim the joke at the incentive or institution. Use fictional people for invented scenes. Keep evidence and quotations in the article.
4. Place the essential action near the middle. Use the outer edges for atmosphere, distant buildings, repeated figures and torn paper. Shrink the art to roughly 100 pixels wide. If the joke vanishes, simplify the scene.

## Reusable image prompt

Replace the bracketed parts. If the image tool accepts references, attach the closest published illustration and specify which qualities to carry over. Generate one finished image per file.

```text
Full-bleed 3:2 landscape editorial photomontage for a deadpan investigative
newspaper. [Subject] is [one absurd but physically clear action connecting
the cause object to the outcome]. [Pose, expression and point of view.]
Keep [the two things that make the joke] together near the center, readable
in a square crop. [One supporting detail] recedes into the background.

1950s–60s photographic cutouts printed in dense black ink on warm ivory
newsprint. Strong silhouette, crisp cut edges, deep shadows, coarse halftone
dots in the midtones, dry ink speckle and subtle paper grain. One large flat
vermilion printed disc behind [focal detail]. A small strip of torn ledger
paper at the bottom edge. Keep faces, fingers and key objects distinct.

Opaque artwork edge to edge. Exclude headlines, lettering, legible document
text, numbers, logos, watermarks, borders, interface elements, glossy 3D,
smooth digital gradients and additional accent colors.
```

### Worked scene for Single File

Use this as the opening paragraph of the prompt above. Put the red disc behind the bell.

> A weary office worker in a white shirt and narrow black tie sits at a child's wooden school desk on a congested freeway. In the right foreground he grips a full-size steering wheel mounted directly on the desktop. Keep his face, both hands, the wheel and the desk together in the central band. Behind him, identical commuters at desks stretch away to the left in single file between vintage cars. An oversized school bell hangs at upper left. Factory smoke fades into the horizon. Everyone is taking this commute very seriously.

## Match the publication

Use the values from [the stylesheet](src/style.css) as color targets. Printed texture naturally varies them.

| Role | Color |
| --- | --- |
| Paper | `#F7F5F0` |
| Ink | `#111111` |
| Defect red | `#D61F26` |
| Supporting page colors | Manila `#EFECE4` and gray `#555555` |
| Live headline highlight | `#FFF066` |

Keep typography in the page. The site uses Newsreader, Inter and JetBrains Mono. Preserve the approved Option D split C/D mark, diagonal cut and red ampersand. Use the existing [wordmark SVG](assets/wordmark.svg), [transparent wordmark PNG](assets/wordmark.png), [monogram SVG](assets/monogram.svg) and [icon source PNG](assets/monogram.png). Never ask an image generator to redraw them.

## Export and integrate

- Export a single opaque landscape WebP, preferably **1536 × 1024**. Start at quality **84–88** and inspect the halftone dots and faces after compression. Aim for fewer than 750 KiB when practical. The PWA caches the artwork for offline reading.
- Save it directly in `assets/` with a unique lowercase hyphenated filename. Keep working files outside the repository.
- Set `image` and `alt` on the intended story in [content/stories.json](content/stories.json). Use the exact filename, including case, without the directory. Describe the visible action in one sentence.

```json
{
  "image": "single-file.webp",
  "alt": "An office worker grips a steering wheel at a school desk in a line of commuters."
}
```

Keep the story order intact during artwork changes. [The page templates](src/pages.mjs) reuse one asset across the lead, cards and article. [The build](src/build.mjs) generates app icons and separate 1200 × 630 typographic share cards. Article art stays off those cards. Leave `dist/` to the build.

## Check before handing off

Use Node.js 24.x. Run `npm.cmd ci` on a fresh checkout, then run these checks from the repository root.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run check:dist
```

Run `npm.cmd start` if the preview is stopped. Otherwise refresh the [local front page](http://127.0.0.1:4186/). Also check the relevant section, `/investigations/` and `/article/<slug>/`.

| Placement | Visual check |
| --- | --- |
| Desktop card, 1.88∶1 | Check the top and bottom. A centered 3∶2 original loses about 10% at each edge vertically. |
| Phone feed card, 1.05∶1 | Check both sides. About 15% disappears on each side. The action should read at thumbnail size. |
| Lead | Check the 1.55∶1 desktop, 1.65∶1 phone and 1.2∶1 short landscape crops. The focal position is `center 57%`. |
| Article | Check the full-size face, hands, paper edges and compression. Standard and commentary articles have different height rules. |

Try **320 × 568**, **390 × 844**, **844 × 390** and **1440 × 960**. If a crop fails, reframe the source first. For a single stubborn card, follow the scoped `human-habitat` position rule in [src/style.css](src/style.css). Keep shared crop rules intact. Report the asset path, story slug, checks run and any unverified views.
