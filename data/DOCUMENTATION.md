# Documentation for Issuing Newspapers

To create a newspaper issue, two things need to be done…

1. Create newspaper data for this issue in the `/data/` folder
2. Update the last issue number in the `/data/last-issue.json` file

## Things to Note

The **landing page** displays the homepage of the newspaper. This is the very first page on the newspaper that indexes the other pages.

Subsequent pages are simply classified as **subsequent pages**, or just **pages**.

## Creating Newspaper Data

Newspaper data is versioned in the Army Times. Create a file `issue-[x].json` in `/data/issues/`, where `[x]` is the new issue number ("id" or "newspaper id"). Please use the number which is one greater than the last issue's.

## Elements

The `pages` property is an array of objects, containing an inner object `elements`. The `elements` object will contain all elements associated to a page. The complete list of available elements for the **v1 schema** are shown below. Each element has its own properties, plus the global properties listed after. The defaults for each property is defined by the schema.

### Heading
Creates a heading with written content.

```json
{
  "content": "",               // The display text
  "size": "",                  // The font size; Tailwind value for "text-" class prefix
}
```


### Text
Creates a textbox with written content.

```json
{
  "content": "",               // The display text
  "size": "",                  // The font size; Tailwind value for "text-" class prefix
}
```

### Image
Creates an image.

```json
{
  "src": "",                   // The image source link
  "width": "",                 // The width of the image; leave empty to adjust by height
  "height": ""                 // The height of the image; leave empty to adjust by width
}
```

### Input
Create a text input.

```json
{
  "key": "",                   // A unique identifier for this input within the issue
  "placeholder": "",           // The placeholder for this input
  "size": "",                  // The font size; Tailwind value for "text-" class prefix
  "height": ""                 // The height of the image; leave empty to adjust by width
}
```

### Button
Creates a visible button that can be clicked to run a action.

```json
{
  "label": "",                 // The display text
  "action": ""                 // A global action to run
}
```

### Clickbox
Creates an invisible area that can be clicked to run a action.

```json
{
  "action": "",                // A global action to run
  "width": 0,                  // The width of the box
  "height": 0                  // The height of the box
}
```

### List of Global Properties for Elements
These properties can be used across all elements. The defaults for each property is defined by the schema.

**`className`:** Sets class names for the element; Tailwind classes are supported
**`x`:** Sets the position along the x-axis in percentage
**`y`:** Sets the position along the y-axis in percentage
**`rotation`:** Sets the rotation of an element in degrees

### List of Global Actions for Elements
These actions may be used in the `action` property where applicable.

**`"(url)"`:** Opens the link in a new tab for the user
**`"nextPage"`:** Navigates the user to the next page
**`"page-[n]"`:** Navigates the user to the nth page
**`"saveInput-[key1],[key2],…"`:** Accepts input(s) from the keyed inputs and sends it to the database
**`"popup-<tone>-[text]"`:** Creates a popup of an optional tone (`blue` (default) or `orange`) displaying the specified text
**`"inputPopup-<tone>-[key]-[text]"`:** Creates a popup with a text box, displaying the specified text. Its Submit button saves what the reader typed under `[key]` (same as an input element's `key`). The tone is optional (`blue` (default) or `orange`); `[key]` must not contain a hyphen (`-`)

## Updating the Last Issue

To make the latest newspaper issue live, change the value of `lastIssue` to the new current issue number, in the `last-issue.json` file.
