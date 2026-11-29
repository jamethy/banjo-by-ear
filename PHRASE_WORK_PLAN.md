# Phrase construction work plan

Work sequentially and run relevant automated checks. James will test the combined work locally after implementation; commits and pushes are authorized, but publishing is not. Keep this plan updated as decisions or implementation details change.

## 1. Capture the current position and sort phrases

Implemented as a copyable current-position display with Start and End inputs; automated browser coverage includes copying from local audio. Manual YouTube and local-audio checks remain.

- Show playback position to tenths of a second with a copy icon. Copy the actual player position at the moment of the click so it can be pasted into Start or End.
- Keep the existing minimum loop length and valid source bounds. Sort saved phrases by start time within each source, including the practice screen.
- Local check: copy and paste the position on paused and playing YouTube and local audio; verify the displayed position and resulting bounds. Check saved order in both lists.

## 2. Timeline zoom

Implemented with zoom and earlier/later controls; manual long-source and mobile checks remain.

- Provide a way to zoom the time axis and navigate the visible window; preserve precise seeking and dragging both handles. Make the visible time range and return to the full timeline clear.
- Check a long YouTube video and local audio, short selections, keyboard handles, seek, and zoom near the beginning and end.

## 3. Playback preferences, buffer, and gap feedback

Implemented; manual buffer and gap checks remain. The deployed Firestore rules do not yet allow the new buffer preference, so signed-in cloud persistence requires the updated rules to be deployed when publishing is authorized. Until then, rejected saves keep the buffer usable for the current account session and show that it is not saved; Firebase emulator coverage checks both the old and updated rules.

- Keep speed as an account/browser preference, independent of phrase saves and loads. Continue reading old records, remove speed from newly saved phrase data and saved-phrase display, and update Firestore rules and tests without breaking old records.
- Add a global account/browser buffer control next to speed. Play and repeat from max(0, A − buffer) to min(duration, B + buffer), without changing saved phrase boundaries. Apply it to selected child ranges too.
- Show nonnumeric progress during the gap; handle pause, seek, loop off, and changing settings cleanly.
- Check speed across phrase changes and reload/sign-in, both source types, buffers at source boundaries, and all gap interruptions; run Firebase emulator tests for rules/preferences.

## 4. One-level child phrase model

Implemented: one-level parent and split metadata, atomic guest/cloud updates, parent cropping, and parent deletion. Manual children outside the new parent bounds (or reduced below the player's 0.3-second minimum) are deleted only after confirmation; automatic splits block parent edits that would make a part shorter than 0.3 seconds. The rules changes are local and must be deployed before signed-in child records can be saved.

- Design a backward-compatible parent relationship for existing guest and cloud records, retaining individual phrase IDs and bookmark URLs. A parent may have children; a child may not have children. Account switches must clear private state.
- Define an atomic or recoverable update strategy for parent/children, including cloud failures. When a parent is cropped, crop manual children to the new bounds; determine how to handle children entirely outside the new bounds with clear user feedback. Auto-split children adjust with their parent. Deleting a parent deletes its children after a clear confirmation.
- Add rules, data validation, and meaningful tests for old records, private ownership, edits, deletion, refresh and history, delayed account loading, and local-file reupload.
- Local check: create/open/edit/delete a parent and child, refresh child links, change accounts, and test guest and signed-in libraries.

## 5. Child editing and progressive playback

Implemented with a child list, neighbor snap controls, and From/Through selection; selecting a range prepares it for playback and does not change the saved boundaries. Manual usability testing remains.

- Add manual children inside a parent, show their order, and make adjacent non-overlapping boundaries easy to achieve: highlight neighbors and offer snapping without requiring adjacency. Clamp child edits to the parent.
- Allow selection of consecutive children, playing continuously from the first selected start through the last selected end (including any gaps). Individual children have bookmarkable URLs; the temporary multi-child selection need not have one. Gap remains phrase-specific.
- Local check: make adjacent, gapped, and overlapping children; test snapping, first + second + third playback, loop and buffer behavior, and navigation.

## 6. Automatic splits

Implemented. Conversion applies to the entire split group, preserving IDs, and requires confirmation. Re-splitting replaces existing automatic splits after confirmation and retains manual or converted children. Clear children removes all children of a parent after confirmation, while keeping the parent.

- A user explicitly requests an integer count; replace existing automatic splits with equally spaced children after confirmation, preserving manual and converted children. Preserve enough information to update each generated group when the parent bounds change.
- Generated children remain linked to the split until the user presses a button to convert the entire split group to adjustable children. Maintain stable IDs and avoid rounding drift.
- Local check: split into ten, split again to replace those children, change parent boundaries, convert and manually adjust, then reload and repeat with a signed-in account.

## Verification and release

Run `npm test` and `npm run build` as appropriate; run affected Playwright flows against a temporary Vite server. Account/data changes require `npm run test:firebase` when its prerequisites are available. Stop temporary servers. Deployment is separate and requires an explicit request.
