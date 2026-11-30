# TutorConnect frontend export

Double-click **Open Frontend.cmd** to open TutorConnect in your default browser. Keep the launcher window open while browsing. Close it to stop the preview.

The preview uses Node.js and runs locally. The export already contains the production build, so opening it needs no npm install or VM. You can move this whole folder and launch it from its new location.

The export was built from `Repo/application/frontend` on `main` at `b37a84f`. The database diagnostic is available at `/db-test`.

Live tutor search and the database check require the running application backend and database. The standalone preview responds to API requests with a service-unavailable message.
