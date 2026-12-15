# aBBi – AI-generated image descriptions

aBBi (from Swedish “AI-bildbeskrivningar”: AI image descriptions) is a web app for generating alt texts for images and transcribing text in images using AI. It can also TEI ([Text Encoding Initiative](https://tei-c.org/)) XML encode the transcriptions. It currently supports OpenAI and Google models with vision capabilities. You need an OpenAI or Google Gemini API key to use the tool. It is a frontend app without the need of a backend.

You can create OpenAI API keys on the [OpenAI API Platform](https://platform.openai.com/api-keys) and Google Gemini API keys in [Google AI Studio](https://aistudio.google.com/). The app does not currently support Google’s Vertex AI.

Data use depends on your provider, API usage tier, region and data-sharing settings:

- **OpenAI:** API data is not used for model training unless you explicitly opt in. See [OpenAI’s data controls](https://developers.openai.com/api/docs/guides/your-data).
- **Google Gemini:** Free-tier data may be used for product improvement, including model training. Use a key for a Cloud project with active billing to receive the data protections for paid services: prompts, images and responses are not used to improve Google’s products by default. Google also applies these protections to free-tier users in the EEA, Switzerland and the UK. See the [Gemini API terms](https://ai.google.dev/gemini-api/terms).

The app is built on [Angular][angular] and uses [Angular Material][material] web components.

<p>
  <a href="https://github.com/angular/angular"><img alt="Angular version badge" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fslsfi%2Fabbi-ng-ai-image-descriptor%2Fmain%2Fpackage-lock.json&query=%24%5B'packages'%5D%5B'node_modules%2F%40angular%2Fcore'%5D%5B'version'%5D&prefix=v&logo=angular&logoColor=%23fff&label=Angular%20Core&color=%23dd0031"></a>
</p>

Author: Sebastian Köhler (2024–)

<hr>

## Try aBBi locally with Docker

With [Docker][docker] installed and running, you can try the latest release without cloning the repository or installing Node.js. Run this command in a terminal:

```sh
docker run --rm --pull=always --platform linux/amd64 -p 127.0.0.1:8082:80 ghcr.io/slsfi/abbi-ng-ai-image-descriptor:latest
```

1. Open [http://127.0.0.1:8082/](http://127.0.0.1:8082/) in your browser.
2. Choose a task and model, then select **Next**.
3. Enter the provider’s API key in **Add API key**, add an image and generate your first result.

Docker serves the app locally. Your browser sends images and prompts directly to the selected AI provider, so generation requires an internet connection.

Press **Ctrl+C** in the terminal to stop and remove the container.

To run a specific release in the background, see [Docker Compose](#deploy-with-docker-compose). To work on the source code, see [Development notes](#development-notes).

## Screenshots of the app

### Alt text generation

<img src="docs/images/abbi-alt-text-screenshot.png" alt="Screenshot of the app when generating alt text.">

Images in the screenshot: Library of Congress public domain.

### Transcription and TEI-encoding (non-batch mode)

<img src="docs/images/abbi-tei-transcription-screenshot.png" alt="Screenshot of the app when transcribing handwritten text and TEI-encoding it.">

Images in the screenshot: Zacharias Topelius Skrifter, SLS.

<hr>

## Changelog

[Learn about the latest improvements][changelog].

## Deploy with Docker Compose

Install and run [Docker][docker]. Download [`compose.yaml`][compose.yaml] into its own folder and run the following command from that folder:

```sh
docker compose up -d
```

Open [http://localhost:8082/](http://localhost:8082/). To stop and remove the container, run `docker compose down` from the same folder.

The Compose file pins a specific release. To upgrade, change the tag on the `image` line to the desired release and run `docker compose up -d` again.

GitHub Actions publishes images to the [GitHub Container Registry][abbi_ghcr]. Each release gets its version tag and `latest`. Each push to the `main` branch updates the `main` image.

## Development notes

### Run from source

Install [Node.js][node.js] `^24.15.0` and [npm][npm] `>=11.16.0`. Check your versions with `node --version` and `npm --version`. The project includes the Angular CLI as a development dependency.

[Clone the repository][clone_repository], install the dependencies from the lockfile and start the development server:

```sh
git clone https://github.com/slsfi/abbi-ng-ai-image-descriptor.git
cd abbi-ng-ai-image-descriptor
npm ci
npm start
```

Open [http://localhost:4200/](http://localhost:4200/). The app automatically rebuilds and reloads when you edit the source files. Press **Ctrl+C** to stop the server.

See [docs/DEVELOPMENT.md][development] for architecture and testing guidance.

### Update dependencies

Most of the dependencies are part of the Angular framework (`@angular/`). These should be updated with the command:

```
npm run ng -- update @angular/cli @angular/core @angular/cdk @angular/material
```

When updating to a new major version of Angular, check the update guide: <https://angular.dev/update-guide>.

Other dependencies can be updated by bumping the version number in [`package.json`][package.json] and running:

```
npm install
```

#### Transitive dependencies

Keep [`package-lock.json`][package-lock.json] when updating transitive dependencies so that the changes remain reproducible and reviewable. Update all dependencies to the newest versions permitted by their existing semver ranges with:

```
npm update
```

Some dependencies run lifecycle scripts during installation. The approved package versions are pinned in the `allowScripts` section of [`package.json`][package.json]. After updating, list packages whose scripts are not covered by an existing approval:

```
npm approve-scripts --allow-scripts-pending
```

Review each reported package and its changes before approving it. Approve packages individually, or list several package names in the same command:

```
npm approve-scripts <package> [<package> ...]
```

This updates the package's version-pinned entry in `allowScripts`. Do not replace it with an unversioned approval unless future versions of that package should be allowed to run install scripts without another review.

Finally, perform a clean installation from the updated lockfile and verify the app:

```
npm ci
npm run test:ci
npm run build
```

`npm ci` removes the existing `node_modules` directory automatically. Commit the reviewed `package-lock.json` changes and, when approvals changed, the corresponding `package.json` changes. Deleting and regenerating the lockfile should only be necessary when repairing a broken dependency tree.

### Update the Node.js and nginx Docker images

[Node.js][node.js] and [nginx][nginx] Docker images are used in the build process. To update these, change the default tags specified in [`Dockerfile`][dockerfile]. The [`docker-build-and-push.yml`][docker_build] workflow uses these defaults, keeping local and CI builds aligned.

### Configure AI models, languages and prompts

[`src/assets/config/models.ts`][models.ts] defines the available OpenAI and Google Gemini models.

[`src/assets/config/prompts.ts`][prompts.ts] defines the tasks and language variants and imports the prompt text from [`src/assets/prompts/`][prompts-folder]. At runtime, the app fills in placeholders such as `{{FILENAME}}` and `{{DESC_LENGTH}}` using the image filename and the selected settings.

[abbi_ghcr]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/pkgs/container/abbi-ng-ai-image-descriptor
[angular]: https://angular.dev/
[changelog]: CHANGELOG.md
[clone_repository]: https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository
[compose.yaml]: compose.yaml
[development]: docs/DEVELOPMENT.md
[docker]: https://docs.docker.com/get-started/get-docker/
[docker_build]: .github/workflows/docker-build-and-push.yml
[dockerfile]: Dockerfile
[material]: https://material.angular.io/
[models.ts]: src/assets/config/models.ts
[nginx]: https://nginx.org/
[node.js]: https://nodejs.org/
[npm]: https://www.npmjs.com/get-npm
[package.json]: package.json
[package-lock.json]: package-lock.json
[prompts-folder]: src/assets/prompts/
[prompts.ts]: src/assets/config/prompts.ts
[SLS]: https://www.sls.fi/en
