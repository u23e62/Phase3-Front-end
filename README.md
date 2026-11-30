# TutorConnect frontend export

Double-click **Open Frontend.cmd** to open TutorConnect in your default browser. Keep the launcher window open while browsing. Close it to stop the preview.

The preview uses Node.js and runs locally. The export already contains the production build, so opening it needs no npm install or VM. You can move this whole folder and launch it from its new location.

The export was built from `Repo/application/frontend` on `main` at `b37a84f`. The database diagnostic is available at `/db-test`.

The search page opens with three fictional tutors. Use the subject filter or search by course, tutor, or professor, then select **View** to inspect a profile and try the booking screens. Availability and booking are for preview only. The legacy database test requires the application backend and database.

The bundled frontend includes the changes in `footer.patch` and `preview-selection.patch`. To rebuild, make a temporary copy of `Repo/application/frontend`. In that copy, apply `footer.patch` and then `preview-selection.patch` with `git apply --ignore-whitespace <patch-path>`, then run `npm ci`, and `npm run build`. Replace `site/` with the contents of the resulting `dist/`.
