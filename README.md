# aBBi – AI-generated image descriptions

aBBi (“AI-bildbeskrivningar”) is a web app for generating alt texts for images and transcribing text in images using AI. It can also TEI ([Text Encoding Initiative](https://tei-c.org/)) XML encode the transcriptions. It currently supports OpenAI and Google models with vision capabilities. You need an OpenAI or Google Gemini API key to use the tool. It is a frontend app without the need of a backend.

You can create OpenAI API keys on the [OpenAI API Platform](https://platform.openai.com/api-keys) and Google Gemini API keys in [Google AI Studio](https://aistudio.google.com/). The app does not currently support Vertex AI.

Data use depends on your provider, API usage tier, region and data-sharing settings:

- **OpenAI:** API data is not used for model training unless you explicitly opt in. See [OpenAI’s data controls](https://developers.openai.com/api/docs/guides/your-data).
- **Google Gemini:** Free-tier data may be used for product improvement, including model training. Use a key for a Cloud project with active billing to receive the data protections for paid services: prompts, images and responses are not used to improve Google’s products by default. Google also applies these protections to free-tier users in the EEA, Switzerland and the UK. See the [Gemini API terms](https://ai.google.dev/gemini-api/terms).

The app is built on [Angular][angular] and uses [Angular Material][material] web components.

<p>
  <a href="https://github.com/angular/angular"><img alt="Angular version badge" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fslsfi%2Fabbi-ng-ai-image-descriptor%2Fmain%2Fpackage-lock.json&query=%24%5B'packages'%5D%5B'node_modules%2F%40angular%2Fcore'%5D%5B'version'%5D&prefix=v&logo=angular&logoColor=%23fff&label=Angular%20Core&color=%23dd0031"></a>
</p>

Author: Sebastian Köhler (2024)

<hr>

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

## Development Setup

### Prerequisites

1. Install [Node.js][node.js] which includes [npm][npm]. The app requires Node `^24.15.0` and npm `>=11.16.0`; Docker and CI are configured to use Node `24`. Check both versions with:

```
node --version
npm --version
```

2. Install the [Angular CLI][angular_cli] globally:

```
npm install -g @angular/cli
```

3. [Clone][clone_repository] the repository locally and `cd` into the folder. On Windows you can use [GitHub Desktop][github_desktop] or [Git Bash][git_bash] (see [tutorial on Git Bash][git_bash_tutorial]).

4. Install dependencies:

```
npm install
```

### Run local development server

To build and serve the application on a development server, run:

```
npm start
```

Open your browser on http://localhost:4200/. The app will automatically rebuild and reload if you change any of the source files.

See [Development notes][development] for architecture and testing guidance.

## Building and deployment

On each commit in the `main` branch a Docker image with the tag `main` is automatically built using GitHub Actions and stored in the [GitHub Container Registry][abbi_ghcr].

On each release a Docker image with the chosen release tag and the tag `latest` is automatically built using GitHub Actions and also stored in the [GitHub Container Registry][abbi_ghcr].

To deploy the latest image, you can clone the repository or just [`compose.yaml`][compose.yaml] and run:

```
docker compose up -d
```

## Keeping the app up-to-date

### Dependencies

Most of the dependencies are part of the Angular framework (`@angular/`). These should be updated with the command:

```
ng update @angular/cli @angular/core @angular/cdk @angular/material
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
npm test -- --watch=false
npm run build
```

`npm ci` removes the existing `node_modules` directory automatically. Commit the reviewed `package-lock.json` changes and, when approvals changed, the corresponding `package.json` changes. Deleting and regenerating the lockfile should only be necessary when repairing a broken dependency tree.

### Node.js and nginx Docker images

[Node.js][node.js] and [nginx][nginx] Docker images are used in the build process. To update these, change the default tags specified in [`Dockerfile`][dockerfile]. The [`docker-build-and-push.yml`][docker_build] workflow uses these defaults, keeping local and CI builds aligned.

### Modifying available AI-models, languages and prompt types

The available AI-models are defined in [`src/assets/config/models.ts`][models.ts]. Currently, OpenAI and Google (Gemini) models are supported.

The prompts for the various tasks supported by the app are defined in separate plain text files in [`src/assets/prompts/`][prompts-folder]. The prompts are imported by [`src/assets/config/prompts.ts`][prompts.ts] In the prompts, there are some hard-coded strings like `{{FILENAME}}` and `{{DESC_LENGTH}}` which are replaced by UI settings on runtime.



[abbi_ghcr]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/pkgs/container/abbi-ng-ai-image-descriptor
[angular]: https://angular.dev/
[angular_cli]: https://angular.dev/cli
[angular_version_compatibility]: https://angular.dev/reference/versions
[changelog]: CHANGELOG.md
[clone_repository]: https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository
[compose.yaml]: compose.yaml
[development]: docs/DEVELOPMENT.md
[docker_build]: .github/workflows/docker-build-and-push.yml
[dockerfile]: Dockerfile
[git_bash]: https://gitforwindows.org/
[git_bash_tutorial]: https://www.atlassian.com/git/tutorials/git-bash
[github_desktop]: https://desktop.github.com/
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
