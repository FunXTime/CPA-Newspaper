# Documentation for Issuing Newspapers

To create a newspaper issue, two things need to be done…

1. Create newspaper data for this issue in the `/data/issues/` folder
2. Update the last issue number in the `/data/latest.json` file

## Things to Note

The **landing page** displays the homepage of the newspaper. This is the very first page on the newspaper that indexes the other pages.

Subsequent pages are simply classified as **regular pages**, or just **pages**.

Each page has a `type` (`landing` or `regular`), which decides the base image the page is drawn on.

## Creating Newspaper Data

Newspaper data is versioned in the Army Times. Create a file `issue-[x].json` in `/data/issues/`, where `[x]` is the new issue number ("id" or "newspaper id"). Please use the number which is one greater than the last issue's.

An issue has this shape:

```json
{
  "issue": 1,                  // The issue number
  "published": 0,              // Publish time, in Unix seconds
  "schema": "v1",              // The schema version (a file in /data/schemas/)
  "navigationMenu": {          // Landing page links: display text → global action
    "Featured Story": "page-2" // To add more pages, add more key-value pairs
  },
  "pages": [
    {
      "type": "landing",       // "landing" or "regular"
      "left_title": { "content": "", "align": "center" },   // Page titles (regular pages only), see "Page Titles"
      "right_title": { "content": "", "align": "center" },
      "elements": {
        "Headline": { "type": "heading", "content": "Hello" }
      }
    }
  ]
}
```

Each key inside `elements` is a unique name for that element within its page.

## Page Titles

Regular pages have two page titles, `left_title` and `right_title`, written next to `type`. They are part of the page itself (like folds and flip areas), not elements, so they are not listed under `elements`. Their position, size and color are set by the schema's `pageTitles`, and they are drawn like headings. An empty title is not shown. In the editor, click a title to select it; only its text and alignment can be edited, not its position.

Each title is an object: `content` is the text and `align` is the alignment (`left`, `center`, `right`). Text wrapped in { } is shown in a darker color without the braces.

```json
"left_title": { "content": "Featured Story", "align": "center" }
```

## Elements

The `pages` property is an array of objects, containing an inner object `elements`. The `elements` object will contain all elements associated to a page. The complete list of available elements for the **v1 schema** are shown below. Each element has its own properties, plus the global properties listed after. The defaults for each property are defined by the schema's `elements` key. Any property an element leaves out (or leaves empty) uses the schema's default.

Sizes (`size`) are in `cqw` units, which are relative to the width of the page. Positions and dimensions (`x`, `y`, `width`, `height`) are percentages of the page.

### Heading
Creates a heading with written content. A line break in content is stored as `\n`. In the editor, press Enter in the content field to insert one; it appears as ↵.

```json
{
  "content": "",               // The display text
  "size": 4,                   // The font size
  "color": "dark",             // "dark", "light", or any CSS color
  "textAlign": "left"          // "left", "center" or "right"; needs a width to be visible
}
```

### Text
Creates a textbox with written content. A line break in content is stored as `\n`. In the editor, press Enter in the content field to insert one; it appears as ↵.

```json
{
  "content": "",               // The display text
  "size": 1.75,                // The font size
  "width": 50,                 // The width of the text box
  "color": "dark"              // "dark", "light", or any CSS color
}
```

### Image
Creates an image. Images are loaded as-is from their URL (Next.js image optimization is off), so any host works.

```json
{
  "src": "",                   // The image source link
  "objectFit": "cover",        // How the image fits its box: "cover", "contain", etc.
  "width": 10,                 // The width of the image
  "height": 10                 // The height of the image
}
```

### Input
Creates a text input. Inputs are disabled on issues that are not the latest.

```json
{
  "key": "",                   // A unique identifier for this input within the issue
  "placeholder": "",           // The placeholder for this input
  "size": 1.75,                // The font size
  "width": 10,                 // The width of the input
  "height": 2                  // The height of the input
}
```

### Button
Creates a visible button that can be clicked to run an action.

```json
{
  "label": "",                 // The display text
  "size": 1.75,                // The font size
  "action": "",                // A global action to run
  "width": 10,                 // The width of the button
  "height": 5                  // The height of the button
}
```

### Clickbox
Creates an invisible area that can be clicked to run an action.

```json
{
  "action": "",                // A global action to run
  "width": 10,                 // The width of the box
  "height": 10                 // The height of the box
}
```

### List of Global Properties for Elements
These properties can be used across all elements. The defaults for each property are defined by the schema.

**`className`:** Sets class names for the element; Tailwind classes are supported
**`x`:** Sets the position along the x-axis in percentage
**`y`:** Sets the position along the y-axis in percentage
**`width`:** Sets the width in percentage of the page
**`height`:** Sets the height in percentage of the page
**`aspectRatio`:** Optional; when set together with `width`, the height is calculated from the width and this ratio (width divided by height), overriding `height`
**`rotation`**: Sets the rotation of an element in degrees, added on top of the newspaper's base angle. 0 (the default) means the element sits at the same angle as the newspaper

### List of Global Actions for Elements
These actions may be used in the `action` property where applicable.

**`"(url)"`:** Opens the link in a new tab for the user
**`"nextPage"`:** Navigates the user to the next page; on the last page, it returns to the first page
**`"page-[n]"`:** Navigates the user to the nth page
**`"saveInput-[key1],[key2],…"`:** Accepts input(s) from the keyed inputs and sends it to the database
**`"popup-<tone>-[text]"`:** Creates a popup of an optional tone (`blue` (default) or `orange`) displaying the specified text
**`"inputPopup-<tone>-[key]-[text]"`:** Creates a popup with a text box, displaying the specified text. Its Submit button saves what the reader typed under `[key]` (same as an input element's `key`). The tone is optional (`blue` (default) or `orange`); `[key]` must not contain a hyphen (`-`)

## Schemas

Schemas live in `/data/schemas/` and are referenced by an issue's `schema` property. A schema is a flat object; its keys, in order, are:

```json
{
  "version": "v1",
  "baseRotation": -1,
  "pageTypes": { "landing": { "width": 1178, "height": 830 }, "regular": { "…": "…" } },
  "pageTitles": { "left_title": { "…": "…" }, "right_title": { "…": "…" } },
  "navigationMenu": { "…": "…" },
  "fold": {
    "forwardLanding": { "hitbox": { "…": "…" }, "indicator": { "idle": { "…": "…" }, "hover": { "…": "…" } } },
    "forward": { "…": "…" },
    "backward": { "…": "…" }
  },
  "pageSeparator": { "x": 47.415, "y": 0, "width": 5.17, "height": 100, "gray": "…", "darkGray": "…", "veryDarkGray": "…" },
  "elements": {
    "heading": { "content": "Heading", "size": 4, "…": "…" }
  }
}
```

**`version`:** The schema's version name
**`baseRotation`**: Rotates the entire newspaper (base image and everything on it) around its centre, in degrees. Elements keep their placement and size; their own `rotation` is added on top. Nothing is drawn beyond the page image's own edges
**`pageTypes`:** The pixel dimensions (`width`, `height`) of the `landing` and `regular` page images; their ratio is the aspect ratio of the newspaper
**`pageTitles`:** The `size`, `x`, `y`, `width`, `height`, `rotation` and `textAlign` of `left_title` and `right_title`. Only regular pages have titles
**`fold`:** The page-flip folds: `forwardLanding` (next page, on the landing page), `forward` (next page) and `backward` (previous page; not available on the first page). Each has a `hitbox` (`x`, `y`, `width`, `height`, in percentages of the page) that takes the reader to the other page when clicked (on the last page, forward returns to the first page), and an `indicator` with `idle` and `hover` sizes (`width`/`height` in `cqw`, `strokeWidth`). Indicators sit in the bottom corner. Fold colors come from the palette (see below)
**`pageSeparator`:** The shadow over the middle of regular pages, where the two pages meet. `x`, `y`, `width` and `height` are percentages of the page (the drawing's aspect ratio is 72:810), and `gray`, `darkGray` and `veryDarkGray` are the CSS colors of its outer band, inner band and center crease line

Layers, from top to bottom: popups (z-index 1000), folds (999), the page separator (998), then elements. Folds and the page separator are disabled in the editor.

### Palette Colors

Text colors, heading outline colors and fold colors depend on the issue's palette and are hard-coded per palette in `PALETTE_THEMES` in `/lib/palette.js`:

**`text`:** The fill for `"dark"` and `"light"` text (Text elements, headings, page titles)
**`headingOutline`:** The outline around heading text for `"dark"` and `"light"`
**`fold`:** `paperColor`, `behindColor` and `strokeColor` of the folds

### Navigation Menu

The landing page shows a navigation menu, a stack of text links, defined per issue by the issue's top-level navigationMenu key. Each key is the display text and each value is an action from the list of global actions.

```json
"navigationMenu": {
  "Riddles": "page-2",
  "Next Page": "nextPage"
}
```

Its position and design are set in the schema's `navigationMenu`:

**`x`, `y`:** The position of the menu, in percentages of the page
**`width`:** The width of the menu; the height grows with the number of entries
**`size`:** The font size
**`color`:** The text and border color
**`rotation`:** Rotation in degrees, relative to the base angle

In the editor, click a shortcut to select it, then edit its `label` and `action` in the toolbar. The "Add shortcut" and "Remove shortcut" buttons sit at the end of that same settings area: "Add shortcut" inserts a new shortcut after the selected one, and "Remove shortcut" deletes it. On an empty menu, click "No shortcuts" to show just those two buttons. The menu's position and design cannot be moved there; edit them in the schema. The page folds are shown with a highlight but cannot be selected or moved either.

### Elements

Each key inside `elements` is an element type, and its value holds the default for every property of that type. The editor and "Copy JSON" always output every property with its value filled in.

## Updating the Last Issue

To make the latest newspaper issue live, change the value of `lastIssue` to the new current issue number, in the `/data/latest.json` file. The same file also holds the `palette` for the issue.

```json
{
  "lastIssue": 1,
  "palette": "DEFAULT"
}
```

Only the latest issue accepts responses from readers; older issues show a "closed" message instead.

## URL Options

These options can be added to the newspaper's address as query parameters.

**`?issue=[n]`:** Opens issue `n` instead of the latest issue
**`?page=[n]`:** Opens page `n` of the issue
**`?angle=[n]`:** Rotates the whole newspaper by `n` degrees, overriding the schema's `baseRotation`
**`?embed=[source]`:** Marks the newspaper as embedded in an iframe on another site. It uses a base angle of -1, like `?angle=-1`, unless `?angle` is also given. `source` is `cpab`, `cpa-popup` or `cpa`, and is saved with each telemetry session (`null` if missing or unknown). `cpab` and `cpa-popup` also make the page background transparent. The settings are at the top of `/lib/embed.js`
**`?palette=[name]`:** Shows the newspaper in the given palette (`DEFAULT`, `MM`, `LC`, `HW` or `CC`, in any letter case) for this visit. Unknown names are ignored
**`?highlight`:** Outlines every element, which helps with finding them
**`?editor`:** Opens the editor: drag elements to move them, edit their properties from the toolbar, and use "Copy JSON" to copy the finished issue data
