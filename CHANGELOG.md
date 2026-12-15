# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).



## [Unreleased]



## [4.9.0] – 2026-12-15

### Changed

- Disable prompt cache reads and writes for all OpenAI requests, including transcription and TEI encoding. ([bea5b3a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bea5b3ae80324a629f9e3dfa3907a3161c86dc61), [089bbd4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/089bbd4efb9e5d60ade694a22d31a5e30a87eb12))
- Opt out of prompt cache writes for Gemini 4 through per-model settings. ([089bbd4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/089bbd4efb9e5d60ade694a22d31a5e30a87eb12))
- Restructure the single-page TEI prompt layout to send the shared instructions first, followed by the raw transcription and page image. ([089bbd4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/089bbd4efb9e5d60ade694a22d31a5e30a87eb12))
- Clarify README.md. ([108cffd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/108cffd17ab2142eea485d18493783afac2e9f9f))
- Update `nginx` to 1.30.9. ([918c8b7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/918c8b7a6be0ef1dc55d2a4cf3e5b5a2af62c827))
- Deps: update `@angular/core`, `@angular/cdk`, and `@angular/material` to 22.3.3, and `@angular/cli` to 22.3.1. ([affb190](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/affb1901558b263cb709e5d086afe82b99197268))
- Deps: update `@google/genai` to 3.9.0. ([089bbd4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/089bbd4efb9e5d60ade694a22d31a5e30a87eb12))
- Deps: update `fflate` to 0.8.4. ([dfaf00b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dfaf00b89dc4a45babc6d960f6e39c44fc35cdb3))
- Deps: update `openai` to 7.74.1. ([d443620](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d4436207c7ae16bfa88ff390ee5ebf417e17e2a4))
- Deps (dev): update `jsdom` to 31.3.0. ([2c5d5de](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2c5d5deacc0b983f392a7ec3666e42baf6dab730))
- Deps: update transitive dependencies. ([8534ffe](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8534ffe0ece7b1f86a2e2e1bf3491a92c784f622))

### Fixed

- Show the Google Files API error message in the snackbar when an image upload fails before transcription, including billing details when prepaid credits run out. ([673b0f5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/673b0f5ead83b12904ff62fc55347c62c9de891c))
- Use prompt token counts to select the output pricing tier in the API cost estimate. ([c2d605c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c2d605c70201fce207054e4d50504c963a0628e2))

### Removed

- The `gemini-4-argon` model since it has been deprecated by Google. `gemini-4-neon` replaces it as the default model for transcription tasks. ([e27517e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e27517eb1a0b785e6f892766e0c2e0ba6d6ad19b))
- The `gpt-4.1` model. ([e0a11a8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e0a11a82e38f0eae6fb55756adf0a21d0e81645c))



## [4.8.0] – 2026-11-30

### Added

- Edit description dialog: a button for rotating the image preview 90° clockwise on each click. ([9ad14c9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9ad14c9d474b78651e01540460e187f625a7cc2a), [9b65d07](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9b65d07bae2dd5070eccc043777d4bbb4df65b91))
- A parallel processing slider for bulk generation. The slider adapts to the number of images or TEI batches available and defaults to 1. ([ded0e25](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ded0e25ad5595f49f99a029ed2a623c842acea80))
- A reset button for the session API cost estimate. The button is disabled at zero, and its tooltip remains available. ([8b3191c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8b3191ce69ffc3ba89ff4058cddf4cc0722075e0))
- A postprocessing setting, enabled by default, that adds or replaces `xml:id` on footnotes and endnotes in per-image and batched TEI transcription. Note numbering starts at 1 for each image or batch. IDs use `ftn1` for the first note in a single image or batch, and include the 1-based image or batch position when there are several (for example, `ftn2-1`). ([bf2d915](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bf2d915d4dc49781bd7b9c80cc1f0e220181ba8e))
- A postprocessing setting, enabled by default, that wraps a `<del>` followed by an `<add>` in `<subst>` for per-image and batched TEI transcription. The two elements must be adjacent or separated by one ordinary space, which is removed when wrapping. ([c1ba50a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c1ba50a7c8a85d74f65c5e02d615939569ff04cf))
- New screenshots of the app to README.md. ([96efe10](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/96efe10dded879c4e87caf3ccf959304de329aff))

### Changed

- Edit description dialog: reduce image zoom steps from 25 to 10 percentage points. ([baecdab](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/baecdabe3e3340de63df3a1497ee0ee234477515))
- Edit description dialog: reset button resets both zoom and rotation. ([cc16326](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cc16326f934b6993e9f70865d56bdffba38c1d40))
- Replace the general character normalisation switch with four default-on options for converting spaced hyphens and em dashes to en dashes, replacing likely fractions, and inserting Swedish no-break spaces. The spacing option covers spaced ellipses and the abbreviations `o. s. v.` and `t. o. m.`. ([0bb4375](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0bb4375b92f63fb199241a44d4db08ba3bfd6f00))
- Always normalise quotation marks and apostrophes, remove soft hyphens, and convert incoming no-break spaces to ordinary spaces before applying the optional spacing rules. ([0bb4375](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0bb4375b92f63fb199241a44d4db08ba3bfd6f00))
- Update Gemini 4 Carbon and Argon pricing. ([16e0a47](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/16e0a47916b8b1d2a239ac836bacf29f5d338fa4))
- Update `nginx` to 1.30.8. ([5bdffbe](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5bdffbe4984fb990e696cd038dd3d4cf825df7a0))
- Deps: update `docx` to 9.16.2. ([f20f27c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f20f27c9de309d63ac7804e112c5dfbd14a13adf))
- Deps: update `openai` to 7.65.0. ([cceb25f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cceb25f00e7f4e4693ffd320297896a21c58f258))
- Deps (dev): update `vitest` to 5.1.2. ([1980aa8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1980aa8e952ff1ed7117d9da6aae5a9ae1db7b25))

### Fixed

- Keep `&`, `<`, and `>` literal in plain text. Escape them in TEI XML text and attribute values, including when exporting plain transcriptions as XML. Preserve TEI markup and existing entity references. ([0bb4375](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0bb4375b92f63fb199241a44d4db08ba3bfd6f00))

### Removed

- The fixed requests-per-minute (RPM) limiter for bulk generation. The provider SDKs handle retries, and any rate-limit error they return appears in the snackbar. ([78c3893](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/78c3893960bbe78163d3eb378161c90157401241))



## [4.7.0] – 2026-11-20

### Added

- Support for the Google [`gemini-4-neon`](https://aistudio.google.com/docs/models/gemini-4-neon) model. ([cfc43e7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cfc43e716db642e0864c2378f677c09afe6aa6f7))

### Changed

- Deps: update `openai` to 7.62.0. ([b3703d7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b3703d7797a2c68f0f1309d2dda25d15d4471a80))

### Fixed

- Clarify that the TEI setting removes `<hi rend="italics">` tags around short text and keeps the enclosed text. ([2ea2c34](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2ea2c343b7c842d81f03fb20fffa8d22c7ae9737))



## [4.6.0] – 2026-11-19

### Added

- Support for the OpenAI [`gpt-6.2-sol`](https://developers.openai.com/api/docs/models/gpt-6.2-sol) model. It replaces `gpt-6.1-sol`. ([cd89565](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cd89565c02e27abe45caef5c58ca79af3fef9154))

### Changed

- Update `nginx` to 1.30.7. ([3afdf3d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3afdf3d290736d770c3b69fc957b3eacb73036e0))
- Deps: update `@angular/core`, `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.3.0. ([759fb8c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/759fb8c20a6453951a6fc3ae935e27867e4e6d59))
- Deps: update `@google/genai` to 3.6.1. ([e6c8690](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e6c8690e05f87ceda84b69a4b5d4cd637870fcd9))
- Deps: update `docx` to 9.16.0. ([4fac04f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4fac04f6aca9bb120487a92f659e65fb57c5425e))
- Deps: update `openai` to 7.60.0. ([89aae8b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/89aae8ba1d51e15f2f69237eb6b9d70f601ef3f8))
- Deps (dev): update `vitest` to 5.1.1. ([847ce83](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/847ce83f1159cd6b5c436e6e26a664ed6062fd46))
- Deps: update transitive dependencies. ([9a3e9ef](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9a3e9ef5ab092124935481465c7d855ffebdd111))

### Removed

- The `gpt-6.1-sol` model. ([cd89565](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cd89565c02e27abe45caef5c58ca79af3fef9154))



## [4.5.0] – 2026-11-13

### Added

- Support for the Google [`gemini-4-carbon`](https://aistudio.google.com/docs/models/gemini-4-carbon) and [`gemini-4-hydrogen`](https://aistudio.google.com/docs/models/gemini-4-hydrogen) models. Note that both Gemini 4 Argon and Carbon are available for an introductory price through 30 Nov 2026. Starting 1 Dec 2026 the pricing of both models will double. ([d2f6783](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d2f678333c61d040985deb83b5ee9789c951b140), [b6772b3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b6772b3f5b48302803c2ea8e6bab7bacc518981d))
- A postprocessing setting, enabled by default, to control removal of `<hi rend="italics">` tags around plain text of up to 30 characters in transcription tasks when TEI encoding is enabled. Turning it off preserves any italic highlighting in the AI’s response; existing results are unchanged. ([6c0bea7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6c0bea7cc9dc917a0aaa2acf3ab5bedfc1096f07))
- A "Normalise characters" postprocessing setting, enabled by default, to control punctuation, fraction and spacing normalisation and soft-hyphen removal for new results. Exports retain each result’s character setting. Correction of `¬` before a newline to a hyphen remains automatic as it's likely always a transcription artifact. ([5ea3bf7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5ea3bf7c5e3d2000ff20b5a68933822005c62de6))
- A "Repair paragraph breaks across pages" postprocessing setting, enabled by default, to control merging of apparent paragraph continuations across page breaks in TEI transcription. ([5ea3bf7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5ea3bf7c5e3d2000ff20b5a68933822005c62de6))

### Changed

- Google: migrate image and text generation from `generateContent` to the Interactions API in the Google GenAI SDK. Set `store: false` on all Interactions API requests to disable response storage. ([c9b258d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c9b258d46f4edf8a7d35fd176c3bfb7a6061771e))
- Alt text generation: remove explicit output-token caps from OpenAI and Google requests; alt text length remains controlled by the prompt. ([aa76a19](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/aa76a199a846e2100920e72836123e4aa90c5bff))
- Translations: use the selected temperature setting for both OpenAI and Google when supported by the model. ([824735b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/824735b00a0730eba5d4e65f572de4f7a8aacb6e))
- Model details: remove RPM. ([04a977a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/04a977a37181b942d7926780f47f1c3b8c67aae3))
- OpenAI: set `store: false` on all Responses API requests to disable response storage. ([ca09823](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ca098235cbde55de8b491d5610b2954da3c8a6e5))
- Deps: update `@angular/core` to 22.2.6 and `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.2.7. ([df85711](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/df857112b2ff3224b43519aab522632f220b59d0))
- Deps: update `@google/genai` to 3.3.0. ([c9868c2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c9868c2af41049a14dd7a12f52c464ba922e418a), [77c14aa](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/77c14aab453eb03d36a6fff499cb154925094c51))
- Deps: update `openai` to 7.56.0. ([1d32d19](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1d32d193e9c5db5080b9d5e39dbaa6fb07a7c3da))
- Deps (dev): update `jsdom` to 31.0.1. ([8042ad7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8042ad762ce17a86113a9aae1657c3ab5bd1f462))
- Deps: update transitive dependencies. ([cdded41](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cdded41325ec231fc4b6c37736746b136e69e19f))

### Fixed

- Settings: improve semantics and accessibility of the three column help buttons. ([698a8bf](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/698a8bfc11fa01368e307a81774e8403777a0639))



## [4.4.0] – 2026-11-10

### Added

- An output setting, enabled by default, to control `@break` encoding on `<lb/>` elements in batched TEI transcription and in Transcribe when TEI encoding is enabled. Turning it off preserves the AI's `@break` attributes. ([c4007f5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c4007f5f19edc5017284b2bad03df2a7a8c12057))

### Changed

- Deps: update `@angular/core` to 22.2.5. ([e8671a0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e8671a016d16c67809efa9675f776d456f9ae1d9))
- Deps: update `docx` to 9.15.3. ([1304403](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1304403ddedc62ddad65cf004813b300d299bdf8))
- Deps: update `openai` to 7.55.0. ([d98ade1](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d98ade1339dd9117b541123f8c37dc2f8746ec88))
- Deps (dev): update `jsdom` to 31.0.0. ([50e4ad1](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/50e4ad12210a0efb3e1626662261238f9442dc59))

### Fixed

- Correct `@break` encoding on `<lb>` elements with attributes, preserve XML attribute quotes, and keep the per-image TEI-encoding toggle synchronized with its setting. ([c4007f5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c4007f5f19edc5017284b2bad03df2a7a8c12057))



## [4.3.0] – 2026-11-06

### Added

- Support for the OpenAI [`gpt-6.1-terra`](https://developers.openai.com/api/docs/models/gpt-6.1-terra) model. It replaces `gpt-4.1` as the default model for alt text generation, as `gpt-4.1` is deprecated and will be removed in an upcoming release. ([b3ddc6b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b3ddc6ba4356f4336ee802f790ee580ef283fd6f))

### Changed

- Clarify API key requirements and data-use policies in the app and README. ([ab627a0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ab627a0f1ce1a7cdf454e125ab27a11c5047174c))
- Deps: update `@angular/core` to 22.2.4 and `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.2.6. ([523c9a5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/523c9a51e3c294fcc999edd04901f4ee232cde5b))
- Deps: update `@google/genai` to 2.32.0. ([336425e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/336425e95090a98e0c72bd30aaba827bf08e787e))
- Deps: update `docx` to 9.15.2. ([a630bc1](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a630bc1deef50b7703ae418fb5f7d08f918a66d6))
- Deps: update `openai` to 7.53.0. ([6b70860](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6b70860ebabfb49dd77e59551b252d9d7c9b3c5a))
- Deps: update `tslib` to 2.9.1. ([3a4a10d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3a4a10d403e73ab964ce0c59839359d6f6a941d5))
- Deps (dev): update `vitest` to 5.1.0. ([bff7e9c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bff7e9c49bd8194f72e1975d4a7a37a0dbfbcd84))
- Deps: update transitive dependencies. ([9267d02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9267d020496aa4398ec1b321043705f8e925a0bf))

### Removed

- The `gemini-2.5-flash` and `gemini-2.5-pro` models (deprecated by Google). Use `gemini-3.8-flash` instead. ([72abf67](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/72abf67b7f4b0db45f140d5f93e15e1279c6118f))
- The `gpt-5.6-sol` model. Use `gpt-6.1-sol` instead. ([306c8ff](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/306c8ff3c3f6eaf54e4a52110136f2be471c4389))



## [4.2.1] – 2026-10-26

### Changed

- Docker: upgrade Alpine packages and log versions. ([4afe62a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4afe62a2a3afc17fec5a5f60539853f85552ddb2))
- Update `nginx` to 1.30.6. ([7182b19](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7182b1923a7ea8d85a0f534e6aaf4bf537bc7b8d))
- Deps: update `@angular/core` to 22.2.3 and `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.2.4. ([248a2a5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/248a2a5500c36bcb0cfb5a0079e60efe5f842996))
- Deps: update `@google/genai` to 2.31.0. ([940e53f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/940e53f84ea235385de735c1ca184b824784ef68))
- Deps: update `docx` to 9.14.0. ([e30f6f8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e30f6f8a32f985091bc92c6641ec8d83f0e657cf))
- Deps: update `openai` to 7.43.0. ([a143eee](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a143eee7d197d242e988e6acc50034b446983ade))
- Deps (dev): update `jsdom` to 30.1.3. ([808785c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/808785c78849b72abd8ce4b85c96fe68dd23c512))
- Deps (dev): update `vitest` to 5.0.5. ([d1a25a3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d1a25a3774d80a92a3b9788a2e5e0af346762897))
- Deps: update transitive dependencies. ([b9b95ea](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b9b95eac1b728eb4566513f2683a288c4081fd4a))



## [4.2.0] – 2026-10-13

### Added

- Support for the Google [`gemini-4-argon`](https://ai.google.dev/gemini-api/docs/models/gemini-4-argon) model. The model is the new default for transcription tasks. ([b809ff2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b809ff2c72097d956ff87aca851f981c4a7e9e50))

### Changed

- Deps: update `@google/genai` to 2.29.1. ([25e3120](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/25e31200d0383319e4d2800eb0bcf80f52a7f959))
- Deps: update `docx` to 9.11.0. ([829d1c5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/829d1c5b931c297a7b4d69761e63adf1d7662d04))
- Deps (dev): update `vitest` to 5.0.4. ([0adb2ff](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0adb2ff2dac335d5003f501f875bcc9a76cb836c))



## [4.1.1] – 2026-10-12

### Changed

- Deps: update `@angular/core`, `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.2.2. ([0c38412](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0c38412d2eaba4441758b804ef7f0a0f9de95f1b))
- Deps: update `@google/genai` to 2.28.0. ([4277c18](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4277c18764498f655a747545352b7950a92bc1c1))
- Deps: update `docx` to 9.10.0. ([ddb548b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ddb548b408007255a0547db57094d441c1f4d1fd))
- Deps: update `openai` to 7.32.0. ([9c7920c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9c7920cd9213773cba9ec6b96aa8825f23e8828e))
- Deps (dev): update `jsdom` to 30.1.2. ([3eba5f3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3eba5f3a1ef947df1d4f3726a6ee588158e07806))

### Fixed

- Add `test:ci` npm command. ([4d9c559](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4d9c5590c6a7906365c1a17b33141c85244d9caa))

### Removed

- The `gemini-3.7-flash` model. Use `gemini-3.8-flash` instead. ([c8da960](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c8da960e42bb771eadd93c09832a155ccdc11988))



## [4.1.0] – 2026-10-02

### Added

- `AGENTS.md` with instructions for Codex. ([283b5df](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/283b5df3a3dfe990a5bb1cf911a04bc19e537662))
- Support for the Google [`gemini-3.8-flash`](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash) model. ([d3e6c3b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d3e6c3bd5f15a080d9158028769516d8bb622919))
- Support for the OpenAI [`gpt-6.1-sol`](https://developers.openai.com/api/docs/models/gpt-6.1-sol) model. ([dc3158f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dc3158fb8a918e908b7f990ba5ae24665d8c5af8))

### Changed

- Docker: use the `Dockerfile` as the single source of truth for Node.js and nginx base-image tags. ([b0c3f22](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b0c3f22d233dac445a22af39aa679f50859cd788))
- Migrate to Angular zoneless and default-`OnPush` APIs, remove `zone.js`. ([2fdc284](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2fdc284287b66bb027588815986205ef78c7c9b5), [db35039](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/db35039c6ed67c1abdcdaa49cfc13c84cab129a5), [d038870](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d038870730d4d853ad46791fdc604cec0e2d1799), [2ee21f1](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2ee21f167d5a21326ee9c2d883d79fcddea12e5b), [a6c23f3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a6c23f330537c6d42bea98b7da3e1ced7775b7f1), [816286a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/816286a670307cd9e3488e212ba857fca6a930bc), [7257b77](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7257b7723e4a0e6621563d4d50c54c01825129ff), [1b35023](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1b35023b465ede9104cd75e253c9911945dc01a6))
- Migrate the remaining `@Input` properties in the file-input component to Angular signal inputs and update their template bindings. ([75be862](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/75be86246afbc341b63cc99e6399c2c299c1595e))
- Migrate the remaining `@Output` events in the file-input, add-images, and API-key form components to Angular's `output()` function. ([683fde0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/683fde0012c02644a0986894e3e746cbc9344054))
- Migrate the remaining `@ViewChild` queries in the edit-description dialog to Angular signal queries and update their references. ([9e4efa0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9e4efa0db055b6116eda66d6a57e5c9aca84ea04))
- Edit description dialog: use the component's `host` property for resize listener. ([8ecb1cc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8ecb1cca581af26f5f6326ffb7753cb0b8bd17c0))
- Edit description dialog: use signals for zoom and pan state and computed signals for the image transform and zoom status. ([4c0f154](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4c0f1545336160fcfc21ab5420097f9336917dc3))
- Deps: update `@angular/core`, `@angular/cdk`, `@angular/material`, and `@angular/cli` to 22.2.1. ([26dafb8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/26dafb82f22d227656771f6998d3b967504b4858), [df69efb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/df69efbda3633e2fc0f8f3c7883376ab582ffad7))
- Deps: update `@google/genai` to 2.26.0. ([b4c6ac7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b4c6ac7815b5ed776ae1d5b9878c3940083c261d))
- Deps: update `docx` to 9.8.1. ([eb23e32](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/eb23e32f0e45caded9d72496848eefb8170f77fe))
- Deps: update `openai` to 7.27.0. ([bfbbe8d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bfbbe8dfad89736cdff56d71033902cd4cbfa3f2))
- Deps (dev): update `vitest` to 5.0.3. ([236968d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/236968d47c6bf6f065b90d6095a0f277c522f610))
- Deps: update transitive dependencies. ([c73d491](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c73d4917428d09e5b516c535dac44dc171c6c059))

### Fixed

- Prevent batch regeneration from interrupting an automatic generate-all run. Keep regenerate buttons visible and disabled only during the automatic run, while allowing concurrent manual regenerations afterward. ([0c61ab3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0c61ab364840fece2e0196d8746f647c96247030))

### Removed

- The `gpt-5.6-terra` model. ([dc3158f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dc3158fb8a918e908b7f990ba5ae24665d8c5af8))



## [4.0.1] – 2026-09-22

### Changed

- Disable Dependabot's default cooldown period for version updates. ([5ab895b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5ab895bd9877da67f1c88ad15c9d7ce655e2adbf))
- Update `nginx` to 1.30.5. ([d44f6a0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d44f6a08e2df2cd445081ed793068b3b2e1ced93))
- Deps: update `@angular/core`, `@angular/cdk` and `@angular/material` to 22.1.7, and `@angular/cli` to 22.1.8. ([6d8e3c9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6d8e3c9457d956d587b80ad4661194f0fdedaf40))
- Deps: update `@google/genai` to 2.24.0. ([8a9d987](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8a9d987576f68b10f8355560949ba9a0ee877f1b), [78620f8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/78620f864a99a2ac2d180790599b3d631be0db06))
- Deps: update `openai` to 7.21.0. ([8147d8d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8147d8d467e775f3f6d279a11af93600792a7fef))
- Deps: update `zone.js` to 0.16.3. ([69490f8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/69490f8d3c1e1f95ed8d4883d505aa102bf34b9f))
- Deps (dev): update `jsdom` to 30.1.1. ([ce6f5d2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ce6f5d2a273637db79e86e1135f02fd8aacf42dd))
- Deps: update transitive dependencies. ([f97f7c5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f97f7c5d5ce6e6f4e8f32e2a84265a8d1cdcb827))

### Fixed

- Complement TEI-transcription prompts with an example of list encoding. ([6e74d7f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6e74d7fd7d6b815c170df05dc0f912c36d01e2e5))



## [4.0.0] – 2026-08-21

### BREAKING CHANGES

- Node `^24.15.0` and npm `>=11.16.0` required. ([c5fec02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c5fec0208cc1c9861e44a446675bd6e545f1ca1a))

### Changed

- Upgrade the required Node.js runtime and Docker build image to Node 24 with npm 11. ([c5fec02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c5fec0208cc1c9861e44a446675bd6e545f1ca1a))
- Upgrade `actions/checkout` in Docker build action workflow to v7. ([00dda0c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/00dda0cbe368a0ed4db14d53fa26ecc74da4f7c3))
- Add version-pinned npm install-script approvals and document the transitive dependency update workflow. ([667e388](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/667e3880b11d964d823407449d6ea6e5eac2411e))
- Deps: update `@angular/core`, `@angular/cdk` and `@angular/material` to 22.1.3, and `@angular/cli` to 22.1.5. ([68df339](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/68df3396fe08d1bc1eee56ae188992b60fff7387))
- Deps: update `@google/genai` to 2.18.0. ([f9e81c8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f9e81c85a24a158386fdbf61b45c75f480c13cdb))
- Deps: update `openai` to 7.5.0. ([0d51cdb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0d51cdb06c45403258843bcf2ac319e04a70c984))
- Deps (dev): update `vitest` to 4.1.11. ([408794f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/408794fd6dc1c7162d67e69a8f5c4acd9abe7003))
- Deps: update transitive dependencies. ([de6fb81](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/de6fb81f40b47fe7df63cd2df912fcb6689f00b0))

### Fixed

- Restore Dependabot dependency updates by removing the incompatible `devEngines.packageManager` range and treating npm 11.16.0 as a minimum version. ([1d2e3a8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1d2e3a8dec1a420a7b1dafeb868f097d82539d5a))



## [3.1.0] – 2026-08-17

### Added

- Support for the Google [`gemini-3.7-flash`](https://ai.google.dev/gemini-api/docs/models/gemini-3.7-flash) model. It replaces `gemini-3.6-flash`. ([b522f1f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b522f1f40a50fe352ad97346ddede43a5f3d6d88))

### Changed

- Deps: update `@angular/core`, `@angular/cdk` and `@angular/material` to 22.1.2, and `@angular/cli` to 22.1.4. ([155d071](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/155d0713eab12b7f334d76db51fea53d372838bc))
- Deps: update `@google/genai` to 2.17.1. ([f4a9568](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f4a95683857cd2484054fc3f456b30a4382cfc35))

### Fixed

- UI copy. ([2efdf5a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2efdf5aaf1008c03f1277db7896ea3064ae0f08f))

### Removed

- Deprecated dependency `@angular/platform-browser-dynamic`. ([dfe6ce9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dfe6ce9bb2e9fd5dbca4e51708361cb29a19e0f2))
- `gemini-3.6-flash` model (replaced by `gemini-3.7-flash`). ([b522f1f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b522f1f40a50fe352ad97346ddede43a5f3d6d88))



## [3.0.0] – 2026-08-10

### BREAKING CHANGES

- Node `^22.22.3` or newer required. ([abe7382](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/abe7382e09dfc04f0ffeaeddc2688dc7c7e4575c), [4380d02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4380d0257b36b09f08955a633b1cdbbabb774302))

### Added

- Support for the Google [`gemini-3.6-flash`](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) model. It replaces `gemini-3.5-flash`. ([fb2dc44](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/fb2dc441b694c92b420e04bf75cc7f586b5c6ab8))
- Support for the OpenAI [`gpt-5.6-terra`](https://developers.openai.com/api/docs/models/gpt-5.6-terra) and [`gpt-5.6-sol`](https://developers.openai.com/api/docs/models/gpt-5.6-sol) models. They replace `gpt-5.4` and `gpt-5.5` respectively. ([dd90c76](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dd90c7690292dce9bf14310a302b414b9b2d4e34))
- Model-config aware temperature support rules: the temperature setting is disabled/omitted when generally unsupported by the model. ([fb2dc44](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/fb2dc441b694c92b420e04bf75cc7f586b5c6ab8))

### Changed

- Migrate unit testing from Karma/Jasmine to Vitest. ([4380d02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4380d0257b36b09f08955a633b1cdbbabb774302))
- Update `nginx` to 1.30.4. ([6dd35f9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6dd35f9c44eb4af8cb089408089883d170e5ac3a))
- Deps: update `@angular/core`, `@angular/cdk` and `@angular/material` to 22.1.1, and `@angular/cli` to 22.1.3. [765761d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/765761d5f0bd672202052618f66618ca1bfab290), [4380d02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4380d0257b36b09f08955a633b1cdbbabb774302)
- Deps: update `@google/genai` to 2.16.0. ([f95c28e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f95c28e474cc33fed3bf73078b3350d1607d27c7))
- Deps: update `openai` to 7.4.0. ([86629566](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6629566a131262a17cf069fe1506a44f6cfb5f75), [abe7382](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/abe7382e09dfc04f0ffeaeddc2688dc7c7e4575c))
- Deps: update transitive dependencies. ([59c7532](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/59c7532660c1205b297182108d2ef6889d39f950))

### Removed

- Deprecated dependency `@angular/animations`. ([4380d02](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/4380d0257b36b09f08955a633b1cdbbabb774302))



## [2.5.0] – 2026-06-23

### Added

- Support for the OpenAI [`gpt-5.5`](https://developers.openai.com/api/docs/models/gpt-5.5) model. ([0793d30](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0793d30d9a9805e07f0ca682833af525a4219dd3))
- Selected model settings and session API cost above the workflow stepper. ([94ff29b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/94ff29b39052865077fe8d57b47d043a26354727))
- Prompt editing for the batched transcription + TEI encoding task, including restore-to-original support and a run-context indicator when the selected prompt is customised. ([23c63b6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/23c63b6e506d6b1abfca44eccb5b03bd98785976))

### Changed

- Group AI-model select options by provider. ([09ec89d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/09ec89db76dcf33ee65d918007298cf058cbdf3f))
- Refine header and footer layout. ([f325000](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f32500026a816a1d103549dad18388bc7a025d64))
- Increase Angular build budgets to remove build size warnings. ([2dbb4c7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2dbb4c731abccbeb50407f4e0abc33718ee162a0))
- Update description of batched transcription and TEI-encoding task. ([446e43b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/446e43be13ea007ed0ccb71bdb5020cf756d8218))
- Use "Cascade Mono" as the default font for prompt and batch result views for improved glyph support. ([f58222a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f58222a4287d0b2dbd3461ef62fbe4923226f9a1))
- Action buttons alignment and styling in edit description dialog. ([fb97405](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/fb97405a3221828e9501936dfa3f368a9baedd68))
- Refactor generate descriptions component. ([8044cfb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8044cfb52d3d763d97ffefdb6ff8d32ef8e1a243))
- Update `nginx` to 1.30.3. ([5fce55f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5fce55fe1be108f687633d6a189a6e99b021f4f8))
- Deps: update `@angular/core` to 21.2.17, `@angular/cli` to 21.2.16, and `@angular/cdk` and `@angular/material` to 21.2.14. ([b651aae](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b651aae48410ce9de58333360231da507bb428f6))
- Deps: update `@google/genai` to 2.9.0. ([af98ad6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/af98ad693800526a0a4bc8044d27b88c18c41869))
- Deps: update `docx` to 9.7.1. ([cf7007b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cf7007b51bf08e646d8a0f6ca210571cbedadd70))
- Deps: update `openai` to 6.44.0. ([88e82d4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/88e82d455eba7527d0bf78a2eb601ee379797f04))
- Deps (dev): update `jasmine-core` to 6.3.0. ([7608e26](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7608e26a6abbff7de7fa4681baf560e0ce6536ec))
- Deps: update transitive dependencies. ([00853fd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/00853fd82eff0b3ec8676b6f3ec7e5c2ed7d2f45))



## [2.4.0] – 2026-05-21

### Added

- Support for the `gemini-3.5-flash` model. It replaces `gemini-3-flash-preview`. ([927cbcc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/927cbccbd4bcabcee6c3b4da62d521874f0a9ba8))

### Changed

- Update `nginx` to 1.30.1. ([73dc471](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/73dc471d94bb083740d6637724699c322a4d232b))
- Deps: update `@angular/core` to 21.2.14, and `@angular/cli` `@angular/cdk`, and `@angular/material` to 21.2.12. ([c5b14f0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c5b14f06a8673394482d1c62422e62481bfce1e3))
- Deps: update `@google/genai` to 2.5.0. ([ca54adb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ca54adb2a50ab6936f32961ad4c9f2feeb245262))
- Deps: update `fflate` to 0.8.3. ([ef18e9e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ef18e9e7f9fff1e007f8d485350beece18c3f712))
- Deps: update `openai` to 6.38.0. ([3501913](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/350191378dd0bf8ad5b2f25b1be229ca04465393))
- Deps: update `zone.js` to 0.16.2. ([972b795](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/972b7951730ef268cfa394cebc9ecf14bbeb6942))
- Deps (dev): update `jasmine-core` to 6.2.0. ([faba9be](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/faba9bed4084126b30ec03210e6a99732b66a54c))
- Deps: update transitive dependencies. ([cee70b1](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cee70b13d63a00b42479492ecd1d785c0c101d3f))

### Fixed

- Transcription prompts: remove superfluous comma. ([bfe6c1d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bfe6c1d3b96b6a74018f20174044b2fe8be74860))

### Removed

- The `gemini-3-flash-preview` model. ([927cbcc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/927cbccbd4bcabcee6c3b4da62d521874f0a9ba8))



## [2.3.1] – 2026-03-30

### Changed

- Update `nginx` to 1.28.3. ([54e3273](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/54e327310ea8edbe84d239fe31e2c631b92c7885))



## [2.3.0] – 2026-03-30

### Added

- Model-config aware temperature support rules: the temperature setting is disabled/omitted when unsupported with reasoning effort or thinking level enabled. ([51c2d5e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/51c2d5ea00df9b85a638802049e555d5ebe6ce9e))
- Support for the OpenAI [`gpt-5.4`](https://developers.openai.com/api/docs/models/gpt-5.4) model. ([971b73f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/971b73f4f739ca617e9b4dda8be87f9f38f6dd66))
- Support for batched transcription + TEI encoding with OpenAI models, including OpenAI Files API uploads with 48-hour expiry and cleanup. ([be06988](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/be06988d6b3af0487a8eed3fe0891d43ef07c25d))
- Tooltips to slider settings. ([6bed796](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6bed796a27454ab15a0f9c64f606938014144297))

### Changed

- CI: update GitHub Actions in the Docker build-and-push workflow. ([2131aa9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2131aa9d3147c7969c10fdc699bb310e5ab3101a))
- OpenAI image input detail is configured per model via `parameters.imageDetail` instead of being hard-coded in the service. ([6508f75](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6508f75b95ab9262ac8c251714656248923a498d))
- Refactor shared upload and payload helpers in AI services. ([16a4616](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/16a4616615c7002143e610c655c8ab76eca1548b))
- Improve prompts for transcribing and TEI-encoding. ([28ef882](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/28ef8821aefcb3ae1b6fc1524f958fc8c4b318ca))
- Preserve the selected temperature when switching task type instead of resetting it to task-specific defaults. ([398eb79](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/398eb7928ae1793c9b57cdc367a908f78dc81e3f))
- Improve onboarding text and layout on the start page. ([5652c78](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5652c78c912cb2ff43f772e27357a2ce8b9da214), [dc4b61b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dc4b61bd801d456a7a55b207613bce0abf4e9b00))
- Switch order of temperature and reasoning/thinking level setting. ([466ac0d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/466ac0d9684d821f864d87251a2dc33b5639aefb))
- Deps: update `@angular/cli` to 21.2.5, `@angular/cdk`, and `@angular/material` to 21.2.4, and `@angular/core` to 21.2.6. ([ed4f228](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ed4f22848c0255da791c81f0292bc32c5041ece4), [67c52bc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/67c52bc0fa79a22da35a5197b8e43e244446063c), [730507d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/730507d16eaba0e73340700c4b59a1b56e7ba7e2))
- Deps: update `@google/genai` to 1.47.0. ([15a010a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/15a010af4153e20508a1d946e6760cabb379ecf9), [5007e95](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5007e95383d1f24dc3bfddebc0d02dd6ccdbfbc7))
- Deps: update `docx` to 9.6.1. ([3d6e91c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3d6e91c07d80c07778e8d1e1999438fda655934c))
- Deps: update `openai` to 6.33.0. ([613b719](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/613b719a3e11c1d0b484e79eea7c8f6f30a816fd), [56cb997](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/56cb9975bda48a723f0861fe8ca5c23448bd038f))
- Deps: update transitive dependencies. ([7cc85d0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7cc85d0ab5c3f3395c03ab33664c4367658d43cb), [5fdb180](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5fdb18032aaef2e489913941c457bbd9334ec50f), [484e011](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/484e011c2ae6d665d561028e9f068e094577c907))

### Fixed

- Repair misplaced TEI paragraph breaks around `<pb/>` elements so continued paragraphs are preserved across page breaks during export normalization. ([e014c17](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e014c177419f735546221e25c8c01af5e33c9999), [0049a37](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0049a3751e569827640cd2ad1cd0ef353b816089))
- Strip short plain-text `<hi rend="italics">...</hi>` tags during TEI export normalization while preserving cases with nested markup. ([ac31f93](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ac31f9340807ae1b6b7de77c73996ce8a1805b9d))

### Removed

- The `gpt-5.2` model. It has been replaced by `gpt-5.4`. ([971b73f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/971b73f4f739ca617e9b4dda8be87f9f38f6dd66))
- The `gpt-4.1-mini` model. ([260dc35](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/260dc3587b5820ac3bf1fbe10baa27fac82d8bac))



## [2.2.1] – 2026-03-05

### Changed

- CI: harden Docker image build pipeline. ([cafa919](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cafa91915fa659f1442b04819d34a431881609d1), [355c3ec](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/355c3ec15bc1059f1cc30f7dc4ad07da15ed395d))
- Update `nginx` to 1.28.2. ([8214748](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8214748ada615a7d4528cdc8540727167575a64b))
- Deps: update `@angular/cli`, `@angular/core`, `@angular/cdk` and `@angular/material` to 21.2.1. ([5142691](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/51426919b992d581bd2567cf0ead8d3276865225))
- Deps: update `@google/genai` to 1.44.0. ([57cdeed](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/57cdeed949da9b6ac6c5197706ca3abdc3cfe8b3))
- Deps: update transitive dependencies. ([bb4227b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bb4227bc6dd3bda563e14c69433020789a24745c))

### Removed

- The `gemini-3-pro-preview` model. It has been replaced by `gemini-3.1-pro-preview`. ([1817ce2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1817ce2c8852a85dc24402e280c54730d259ac25))



## [2.2.0] – 2026-02-26

### Added

- Support for the Google [`gemini-3.1-pro-preview`](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview) model. ([bc6e93f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bc6e93f288da7abb4e5e4010d2a3d78768c26559))
- Option to adjust reasoning effort/thinking level in the UI for models that support it. ([cdcff07](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cdcff07791a83bab52bd958852879e9b92767365))

### Changed

- Update `.gitignore` and `.dockerignore`. ([04dd67e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/04dd67e19c78db861d3581212671e792b4150778))
- Deps: update `@angular/cli`, `@angular/core`, `@angular/cdk` and `@angular/material` to 21.2.0. ([d98089e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d98089e27d225970fe1479ceab8baf3072f8bfde))
- Deps: update `@google/genai` to 1.43.0. ([08172a5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/08172a5aaa069b5afaafa06c0895ae134cc95572))
- Deps: update `docx` to 9.6.0. ([c777c21](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c777c21cf7c5d24cbddaedbca7319a6fd92fb989))
- Deps: update `openai` to 6.25.0. ([9fd57ca](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9fd57caa01d010d5f9c33194c315b45bcd7b5b75))
- Deps: update `zone.js` to 0.16.1. ([a6dd476](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a6dd47622c269cbce6631f7b2296ba317c6651f2))
- Deps (dev): update `@types/jasmine` to 6.0.0. ([9546a0c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9546a0c8a28c901a0df07b0762670039d1518a13))
- Deps (dev): update `@types/prismjs` to 1.26.6. ([cf2b434](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cf2b434f9fec596721885b24ea0c4935d5c45bc7))
- Deps (dev): update `jasmine-core` to 6.1.0. ([185fc5a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/185fc5a6dec0241c117a53febdc969f885b63768))
- Deps (dev): update `karma-jasmine-html-reporter` to 2.2.0. ([b506e5a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b506e5a895cdb5a20d4e8a7ad84e036bba595737))
- Deps: update transitive dependencies. ([030231e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/030231ef471d4763881edc43fff9d7f01bace086))

### Removed

- Deps: removed `buffer`. ([05c48be](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/05c48be81c640399dc48d6a6278f0b1d626dc7c4))



## [2.1.0] – 2026-01-29

### Added

- Option to cancel batch TEI-transcription requests in progress and pending. ([bae9fa8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bae9fa897d5a3c2ab4ff0e5803865e185b2a17c1))
- Button for hiding TEI-transcription below preview. ([3c19030](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3c1903074d9674baf1cf77b9b812c13f92c4bc5c))
- Preview with syntax highlighting of TEI-transcriptions in the edit description dialog. ([c375c38](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c375c38416654b14b36eb8d0a5df1f45e5b3bff0), [b124239](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b12423901f4ed8408351a52d1593377a4b3bab5a))
- Support for Files API image uploading in non-batched transcription and TEI-encoding. ([6639788](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/66397883adda63cac1c365876be47ded123e97f7))

### Changed

- Deps: update `@angular/cli`, `@angular/core`, `@angular/cdk` and `@angular/material` to 21.1.2. ([8a475a0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8a475a023c5f286709cd3b8cbfb7617f7772c345))
- Deps: update `openai` to 6.17.0. ([e91f759](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e91f759eea11818f7e782d95bf225fce2bd34d71))
- Deps: update transitive dependencies. ([b9ac56b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b9ac56b4fc8a7343da25d75ea30e4c2a718b29d5))

### Fixed

- Improve TEI encoding prompts. ([6498408](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/649840853ec26c72c9bcca8c79775e3976bab8de), [e9fcc33](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e9fcc3313709a2bdeee6c6f6ef32d80ae614ea93), [a510f98](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a510f984f624904c8e00762cee14d0af56152609))
- Include temperature setting in Google API requests. ([9dd78dc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9dd78dc11f4d36aa6ea6014d44a5f637bd183dd8))
- Increase thinking level/budget of `gemini-3-flash-preview`, `gemini-2.5-flash` and `gemini-2.5-pro`. ([496f622](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/496f6224d7a8092455bb7d8b86bb25201b5aeeb7))
- Max-height of transcriptions. ([a6da097](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a6da097e29ce57cac80fc4d695e073feddd11f6f))



## [2.0.0] – 2026-01-27

### Added

- Support for the OpenAI [`gpt-5.2`](https://platform.openai.com/docs/models/gpt-5.2) model. ([83f995c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/83f995c56c3ae3cda34f39768819539dd6a6ccd5))
- Option to export generated descriptions as separate plain text (txt) files that are zipped for downloading. ([204f4fa](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/204f4fa7a369aec8ab6a1dbd9eec181450e90961))
- Option to export generated descriptions in TEI XML format, either with line beginning encoding or not. Replaces the previous XML export option. ([5cf1a4e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5cf1a4ebac06df27bf6e7d9d1ed246564ec5b328))
- Normalisation of characters in descriptions. ([d397342](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d397342854e09d0b8e933a31d07e217ea39904eb))
- Ability to zoom image when editing generated description. ([46f0d05](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/46f0d05a21ad814bed1ed4f58232af659f90c98b))
- Property `parameters.maxImageShortsidePx` to the model object to allow configuration of the size of images in prompts. The value defaults to `768` if omitted. Setting the value to `null` means that the images are not resized. ([6398482](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/63984821c7a0d92fee0f4626be960832e885d6ac))
- Support for Google GenAI models: [`gemini-3-flash-preview`](https://ai.google.dev/gemini-api/docs/models#gemini-3-flash), [`gemini-3-pro-preview`](https://ai.google.dev/gemini-api/docs/models#gemini-3-pro), [`gemini-2.5-flash`](https://ai.google.dev/gemini-api/docs/models#gemini-2.5-flash) and [`gemini-2.5-pro`](https://ai.google.dev/gemini-api/docs/models#gemini-2.5-pro). ([0b92f41](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0b92f418b789aa5aa0b6a38cc1c6eb55a94a1365), [b6ef2b8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b6ef2b886db207a5e59e4201ee098e8b7d2ffaa2), [3b53a97](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3b53a97145536b382ba3e732b73ec55dd4dc7303))
- Enforcement of model rate-per-minute limit when generating descriptions for all images. ([9b14537](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9b1453752778a5aba84e422adc59807c57c2d2b3))
- Selected model details to the settings form view. ([d65bf3b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d65bf3b77b7286f1597d7591d6e51a699356bae6))
- Option to TEI XML encode transcriptions. ([7ec5479](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7ec5479ad9f37aad62decea7617313d1894fbe8c))
- Support transcription and TEI XML encoding of sequences of images in batches. ([94bb9c9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/94bb9c9e02f92bc7d9ee4f15072611c9e6687790))
- Task descriptions. ([7685a52](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7685a52d3fcaa0cdc983de9222c959f6d94e87eb))
- Support for tiered model pricing. `inputPrice` and `outputPrice` of models can be expressed as either flat prices per 1 million tokens (old behaviour), or as ordered tiers. Each tier defines a price per one million tokens up to a given token limit; the final tier (upToTokens: null) applies to all higher token counts. There must be at least one tier – the `upToTokens: null` – tier, and the tiers must be ordered according to the `upToTokens` value. The "null-tier" must be the last tier. ([275ebda](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/275ebdad4dc0b350fe0b6f7ee86b4119c07490a6)) Example:

```typescript
  inputPrice: { tiers: [{ upToTokens: 200000, per1M: 2.00 }, { upToTokens: null, per1M: 4.00 }] },
  outputPrice: { tiers: [{ upToTokens: 200000, per1M: 12.00 }, { upToTokens: null, per1M: 18.00 }] },
```

### Changed

- Move export format selection to dialog. ([aaeb0cc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/aaeb0cc40b628b3aac5057fd19845d5cff57cba1))
- Migrate to new Angular Material button directives. ([c161e00](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c161e0049a6740e51a3198718ad9e9f2ffee5ae3))
- Migrate constructor-based injection to the `inject` function. ([7003269](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7003269425695da4e052f6b8c36316b1800918fb))
- Replace general “image description” term in the UI with term for actual task, e.g. “alt text” or “transcription”. ([7cca624](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7cca624df3f177c73a5175f57b2ecdfbf11b70c6), [8272a03](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8272a033d1ff6fe6c28263995d76280b0056dd74))
- Improve settings UX. ([8bb865b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8bb865bf9b6f8434652f17023c7cf8d31d602c87))
- Normalise indentation. ([76f60ba](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/76f60ba40007a438f60482fd80bf7dfe4514becc))
- Improve image handling. ([d53b560](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d53b5608bfd9af28491d08b05a1cfe2977d2117e))
- Improve alt text prompt structure. ([41b955d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/41b955da6ffd0f0083156c211354e1e1004351ed))
- Decouple prompts by task type, move model compatibility to models, and replace BehaviorSubjects with signals. ([8b7c885](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8b7c885fd78d8061cec21dde1a6a2f764dcfecd0))
- Moved prompts to separate text files, which are imported by `prompts.ts`. ([32271f6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/32271f6a133f735c6dae1e8e8fd2ec11df7f5a80))
- Deps: update `@angular/cli`, `@angular/core`, `@angular/cdk` and `@angular/material` to 21.1.1. ([1af877c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1af877c844d34b31e7bd573eafb9fdbe2ea27f5c), [b67b073](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b67b0730e210e846a5d895d9e08a390dd937777b), [46f3c32](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/46f3c326bb1af3b029c2f4c6aaa4e0228eaade34), [ab4cbf0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ab4cbf03fc80c0f25aad30398f73972ea4e96517))
- Deps: update `openai` to 6.16.0. ([c59e27c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c59e27cffcd6d9b9ff886873b88233e1db3c9971), [bb53aa8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bb53aa83e1ce20e99c28a20fad31009fd0ae5dc0))
- Deps: update `zone.js` t0 0.16.0. ([271cd23](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/271cd23fde161084f59667621ebe180be265d197))
- Deps (dev): update `@types/jasmine` to 5.1.15. ([8354cbd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8354cbd0bde7b8fb55705c7bbe6ea3b3d0927842))
- Deps: update transitive dependencies. ([fccea6a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/fccea6aef76b2b00873464edf8cf321bc7131c94), [741dc65](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/741dc6593be2570179f3767ea85f17c7719c8462))

### Fixed

- Ensure exported text files end with newline. ([93c975d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/93c975d1bf02a111367e12dab102907596bfaac7))
- Button label. ([765212a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/765212aa6fe9e9d470422a0f6a95345e069a8b5d))
- Persistent subscription to image list. ([a559169](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a55916957e0e96ecae7c09f15f799a3b37d981ce))
- Increase description text area width in edit description dialog. ([6db3540](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6db354013af11a5289a6498e14f4cbe8bc40d630))
- API key form reset on model provider change as part of task change. ([b749961](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b749961ff0d95d796e83208d2bc6a5cad345e2e6))
- Improve TEI encoding prompts. ([0d1043f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0d1043fba454cbdd855fcb60759bd81eb060c54d))

### Removed

- Deprecated `provideAnimationsAsync()` from `app.config.ts`. ([5e5ba95](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5e5ba95b6726ccf99e6adac81c9415943593f487))
- The `gpt-5.1` model. ([83f995c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/83f995c56c3ae3cda34f39768819539dd6a6ccd5))

### BREAKING CHANGES

- The `reasoning` property of model objects has been replaced with `parameters.reasoningEffort`. ([c118ab6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c118ab6c00066673310c9747f39d60075c97ac43))
- The shape of AI model and prompt definitions in `src/assets/config/models.ts` and `src/assets/config/prompts.ts` has been updated.



## [1.5.0] – 2025-12-08

### Added

- Support for the OpenAI [`gpt-5.1`](https://platform.openai.com/docs/models/gpt-5.1) model. ([8f306a4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8f306a42f2052bd9927c1a24e3e978619398e08d))
- Screenshot of the app to the README. ([1d59167](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1d591678de57df234ddda47b2d34077dbd4c529a))

### Changed

- Migrate to the OpenAI Responses API. ([28ce6d3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/28ce6d38a74856704a8e53bb6f67c82085a66903))
- Deps: update `@angular/cli` to 20.3.13, `@angular/core` to 20.3.15, `@angular/cdk` to 20.2.14 and `@angular/material` to 20.2.14. ([f9e8578](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f9e8578d7d0f96e2943413a68aca340ab4b660dc))
- Deps: update `openai` to 6.10.0. ([a8f8c25](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a8f8c25abab2690afbccc2b99ea406db280ea21d), [9412dba](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/9412dba1bc0aa2ce7431d3aa6f76fc09d01b664a))
- Deps (dev): update `@types/jasmine` to 5.1.13. ([f44f416](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f44f4167de9d4bb7d64ea7de2290bd3a939ec2fa))
- Deps (dev): update `jasmine-core` to 5.13.0. ([eec8408](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/eec84084aebd8b961e462c030fa364ed7e5cba56))
- Deps (dev): update `typescript` to 5.9.3. ([5bdc3e7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5bdc3e7e6035da5285a50af5a72df3d26dd7b336))
- Deps: update transitive dependencies. ([b61182d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b61182dce4c3f48cf5ce7bb94a24615fddd4cc7a))

### Fixed

- Translation prompts. ([568b3bf](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/568b3bf953f3987ae496e94e06060a9556656910))

### Removed

- The `gpt-5` model. ([8f306a4](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8f306a42f2052bd9927c1a24e3e978619398e08d))



## [1.4.0] – 2025-08-13

### Added

- Support for the OpenAI [`gpt-5`](https://platform.openai.com/docs/models/gpt-5) model. ([590f9dd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/590f9dd0b74de63efebfe9a0109913e64f75407e))

### Changed

- Update `nginx` to 1.28.0. ([18d1334](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/18d1334ef52a46771deefcbc8b035a0eadc0d36e))
- Deps: update `@angular/cli` to 20.1.5, `@angular/core` to 20.1.6, `@angular/cdk` to 20.1.5 and `@angular/material` to 20.1.5. ([67d1148](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/67d11485f0e81889a4eaa475d20cdee1e22c93cd), [17ca2c8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/17ca2c869f6bd47b51bc19aadb21c8c2916a56d6))
- Deps: update `docx` to 9.5.1. ([a7368dd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a7368dde783dd9850db5c5516a1d6f937cd97a44))
- Deps: update `openai` to 5.12.2. ([e0c8f9f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e0c8f9fd7e00a25303201ef9a167e6f64bd1d2b0))
- Deps: update `zone.js` to 0.15.1. ([c58137a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/c58137ab5e6a05d7b75e1b5a270182dc2c20f36d))
- Deps (dev): update `@types/jasmine` to 5.1.8. ([ce5e9f2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ce5e9f25e67cfadad0877ea0e53e885eaed1e0c8))
- Deps (dev): update `jasmine-core` to 5.9.0. ([5598fe2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5598fe2c712ae8fb7aba8fb607f4a636ab251cb5))
- Deps: update transitive dependencies. ([e8c2e31](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e8c2e31856b758752ea36c7c158ce75bba26be34))

### Fixed

- Add the `buffer` package as a direct dependency since it’s required but not included by `docx`. ([7c660b3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7c660b341cadfa4cf20203f22c111e3b1e9ee572))
- Set template app version to 0.0.0. ([00d5af9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/00d5af92af90e031f1a9ae07e0cb24fd27896b47))

### Removed

- The `gpt-4o`, `gpt-4o-mini` and `gpt-4.5-preview` models. ([590f9dd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/590f9dd0b74de63efebfe9a0109913e64f75407e))



## [1.3.0] – 2025-04-28

### Added

- Support for OpenAI [`gpt-4.1`](https://platform.openai.com/docs/models/gpt-4.1) and [`gpt-4.1-mini`](https://platform.openai.com/docs/models/gpt-4.1-mini) models. `gpt-4.1` set as the new default model. ([b06e6a2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/b06e6a2f01a0301744131917fdc40399efbec8e6))
- Option to export generated descriptions in plain text format (txt). ([d8d4f2a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d8d4f2a05af41b7c0b33d0bd5ed3735d5dc7651f))

### Changed

- Default image description length set to 175 characters. ([cdb4583](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cdb458325136f207c46b1dbfa67632f19dcf4f19))
- Deps: update `@angular/cli` to 19.2.9, `@angular/core` to 19.2.8, `@angular/cdk` and `@angular/material` to 19.2.11. ([a0d3d91](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a0d3d9156ff81e5452daa9e7d7af1798ab618986))
- Deps: update `docx` to 9.4.1. ([2b9db52](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2b9db5296b5335d1a2c74a5f1d4c9d9175bd2564))
- Deps: update `openai` to 4.96.0. ([0ae0e08](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0ae0e083342dec150131150848c9a1572feab882), [f1a0cea](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f1a0cead0db9987b948e23ad9689c3550ed7b24e))
- Deps: update `rxjs` to 7.8.2. ([02efa5f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/02efa5f28e0278e0a453cc08415e4f9ff27289a9))
- Deps (dev): update `jasmine-core` to 5.7.0. ([ea76910](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ea7691066bf0cdfb770b60ab8771d65f60bae35a))
- Deps (dev): update `typescript` to 5.8.3. ([72a9118](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/72a911831c3b10f435aaa2069d0d05d41f4f1fa8))



## [1.2.0] – 2025-03-26

### Added

- Prompt template for transcribing the text in an image using the `gpt-4.5-preview` model. Option to export generated descriptions in XML format. ([5c38ffb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5c38ffbdbab8a0bc3e4a3d724004aee05f43d15b))

### Changed

- Deps: update `@angular` packages to 19.2.x. ([73dbc68](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/73dbc687ef2004a28fe6979a61e0c5cd590ff93e))
- Deps: update `docx` to 9.3.0. ([baf7ff6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/baf7ff6a69472fc93acb49d4f109cb50c3a1c267))
- Deps: update `openai` to 4.89.0. ([81690a2](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/81690a2a25784d9ebdb73418fe19f46a02409a03))
- Deps (dev): update `@types/jasmine` to 5.1.7. ([91e6ad7](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/91e6ad7c85d5cbe88d19c8270edaa3278aa5ea55))
- Deps (dev): update `typescript` to 5.8.2. ([86b00fd](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/86b00fdc104412d593df3625119d17a8cd9861eb))



## [1.1.4] – 2025-02-18

### Changed

- Remove RouterOutlet from AppComponent imports as it is not used. ([3810b97](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3810b971f98cb7c41e3ff3a53b8782d9c8dadd7f))
- Update major version of Angular in Dockerfile. ([07ffeec](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/07ffeec3202d0b46b4b94b5b5bf520d3cafd71af))
- Update `nginx` to 1.27.4 and `Node.js` to 22. ([2ca0fec](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2ca0fec36a704f0a141b213a99ed1dfc49dc8694))
- Update README. ([a050e6c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/a050e6cab7d59a9b3ef58170723992c931a7340c))
- Deps: update `@angular/cli` to 19.1.7, `@angular/core` to 19.1.6, `@angular/cdk` to 19.1.4 and `@angular/material` to 19.1.4. ([ac05cb3](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ac05cb3c63c3143795a3109186408533b106b010))
- Deps: update `docx` to 9.2.0. ([491327d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/491327db682419247c3ef5c2290772108c99e937))
- Deps: update `openai` to 4.85.1. ([7441e27](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7441e271461cc2313e3c8baf3ca20e137c01a5b0))
- Deps (dev): update `@types/jasmine` to 5.1.6. ([054c76d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/054c76dee7d4216dba616cc35e56fbac740d1624))
- Deps (dev): update `jasmine-core` to 5.6.0. ([0debf4a](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/0debf4a5ebfd3f1df6e3778debd4b6d0be25fc0f))
- Deps (dev): update `typescript` to 5.7.3. ([d33b70c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d33b70ce566b5bfede0360df3ef5727f5cfac21c))
- Deps: update transitive dependencies. ([f3cc22d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f3cc22da1b71fed4ba62054753c22a022560b236), [ab78c54](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ab78c54c5c9636f72c203dd406e378dd69dc0811))

### Fixed

- Style breaks due to Angular major version update. ([27a77ab](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/27a77ab2ef3c83ddaf33898ceba724ea84a93ccf))



## [1.1.3] – 2024-11-22

### Changed

- The app version in the page footer is dynamically updated from `package.json` during the build process. ([93cdd30](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/93cdd30258c0c411f240107d630576716bd211d2))
- Update `nginx` version to 1.26.2 in build workflow config. ([6594c99](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6594c9938b82636532ebf7f88a7f59dfdae78f39))
- Deps: update `@angular` to 18.2.12. ([3cbaa6f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3cbaa6f94619147b6f9f9306a41543da39c7016e))
- Deps: update `openai` to 4.73.0. ([55631c5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/55631c56ef30ee6a516b07e1c71d0768d3777247))
- Deps: update `tslib` to 2.8.1. ([1ae91c6](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/1ae91c64e48251b80d09c2a6c2194adb68d9f708))
- Dev-deps: update `jasmine-core` to 5.4.0. ([224ef2c](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/224ef2cafa37e71a576c333ea51e702c4a5253aa))
- Deps: update transitive dependencies. ([2b00c26](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2b00c26b358ba53f503f853fafd2183026838884))



## [1.1.2] – 2024-10-10

### Changed

- Update `gpt-4o` model pricing. ([378b084](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/378b0840783627ad1f604c23644658e5ddd36663))
- Deps: update `@angular` to 18.2.8. ([bd1095f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/bd1095fa4e537ca1f54cad83da537f4029b61081))
- Deps: update `openai` to 4.67.3. ([7b6b90b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/7b6b90b13b6e2b953878d54dc35c9e4687a95f60))
- Deps: update transitive dependencies. ([e09beab](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e09beab159251ebb01e497a45dceb60aa330be4f))
- Dev-deps: update `jasmine-core` to 5.3.0. ([ba90cd5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ba90cd5c65f6230dfb997b064e26631f761c5bf6))



## [1.1.1] – 2024-08-30

### Added

- Configuration file for Dependabot version updates of packages. ([ab254df](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/ab254dff55c162b3484ce0ae080fdc20331fbd63), [d5e278d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/d5e278dca87e15fe1d65be24526dd0ae096cd121))

### Changed

- Update `nginx` to 1.26.2. ([5d82b89](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/5d82b89a0cc16c3c0c9f1df4b1023788d5a011c2))
- Deps: update `@angular` to 18.2.2. ([33cef42](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/33cef42070c686d585cf304b5bbf156953cc709c))
- Deps: update `openai` to 4.57.0. ([8a3d6dc](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/8a3d6dce630e914900d88bb946b01c9d82dbe0aa))
- Deps: update `tslib` to 2.7.0. ([6b2f86b](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6b2f86b064b15ba7a23b4e30a6e0768e3d23b371))
- Deps (transitive): update `micromatch` to 4.0.8. ([6c9d256](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6c9d2560e188d9aa67f0dc9a87b6383a536e20fd))



## [1.1.0] – 2024-08-01

### Added

- Support for OpenAI [`gpt-4o-mini`](https://platform.openai.com/docs/models/gpt-4o-mini) model. ([6c4c1f0](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6c4c1f0478c018808e21abcbf633f222e40b68f4))
- New export format: DOCX file with the data (image filenames and generated descriptions) structured as a table. This new format has been set as the default export format. ([f7af2cb](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/f7af2cb5ac78705cd4acba27e06316de3e27fe4a))
- App version to page footer. ([e2da6c5](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e2da6c5381207bbf0d859fc09315aa5c8d9ac398))
- Option to translate individual descriptions to other languages. ([89c7866](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/89c7866c52ad9e557d94c1e56d2dbd36a8b1f49d))

### Changed

- Pin Docker image version and set port number. ([3aae4c9](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/3aae4c94f79a6fd48f33684b38d90e0889bc99d0))
- Default approximate length of description reduced to 200 and max value of slider to 300 characters. ([2f4a34f](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2f4a34f6183142909287131c7e9fd77db402e69f))
- Deps: update `@angular` to 18.1.3. ([83d77ad](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/83d77adfe46bcaa233f34d75dc0369b553737148), [2498300](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/2498300655d458e7ee429adfa9d24d8379dcadc6), [54fc1ad](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/54fc1ad63d0f6c1b2a9fb109aa3010888940f551))
- Deps: update `openai` to 4.53.2. ([6ea52ae](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/6ea52ae4605f24b0391ba009f052dc7add5cba84), [52ac756](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/52ac75643437a070074d7f2b7fab6ff7d759c121))
- Deps: update `tslib` to 2.6.3. ([761aa25](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/761aa252bab2e6e1952ba6ae3c1b99585871d213))
- Deps: update `zone.js` to 0.14.8. ([964ea1d](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/964ea1d61c6f39eec6257e8aa3b014b277d07dc5), [22e4314](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/22e4314321d666d07a61403974dfa34da2316515))
- Deps (dev): update `jasmine-core` to 5.2.0. ([e6308da](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/e6308da4cea5ce490f5b3062876177282a9607ad))
- Deps (dev): update `karma` to 6.4.4. ([16828f8](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/16828f87fd853790e4dbb0d0eacad07359aa3b42))
- Deps (dev): update `typescript` to 5.5.4. ([dcb33ce](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/dcb33cef8961e386851b3029093a01bf49565e1f))
- Deps (transitive): update `braces` to 3.0.3. ([56b3d5e](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/56b3d5e7f1832711ab9c28954867def5f1855e86))
- Deps (transitive): update `ws`, `engine.io` and `socket.io-adapter`. ([cc2c7ed](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/cc2c7edacf89058e30255e19376d4695deb84ab9))

### Removed

- Support for legacy OpenAI `gpt-4-turbo` model. ([569fa30](https://github.com/slsfi/abbi-ng-ai-image-descriptor/commit/569fa3053630052f94269dc25285478ec8b64d85))



## [1.0.0] – 2024-06-03

Initial release.



[unreleased]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.9.0...HEAD
[4.9.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.8.0...4.9.0
[4.8.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.7.0...4.8.0
[4.7.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.6.0...4.7.0
[4.6.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.5.0...4.6.0
[4.5.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.4.0...4.5.0
[4.4.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.3.0...4.4.0
[4.3.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.2.1...4.3.0
[4.2.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.2.0...4.2.1
[4.2.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.1.1...4.2.0
[4.1.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.1.0...4.1.1
[4.1.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.0.1...4.1.0
[4.0.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/4.0.0...4.0.1
[4.0.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/3.1.0...4.0.0
[3.1.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/3.0.0...3.1.0
[3.0.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.5.0...3.0.0
[2.5.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.4.0...2.5.0
[2.4.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.3.1...2.4.0
[2.3.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.3.0...2.3.1
[2.3.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.2.1...2.3.0
[2.2.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.2.0...2.2.1
[2.2.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.1.0...2.2.0
[2.1.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/2.0.0...2.1.0
[2.0.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.5.0...2.0.0
[1.5.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.4.0...1.5.0
[1.4.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.3.0...1.4.0
[1.3.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.2.0...1.3.0
[1.2.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.1.4...1.2.0
[1.1.4]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.1.3...1.1.4
[1.1.3]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.1.2...1.1.3
[1.1.2]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.1.1...1.1.2
[1.1.1]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.1.0...1.1.1
[1.1.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/compare/1.0.0...1.1.0
[1.0.0]: https://github.com/slsfi/abbi-ng-ai-image-descriptor/releases/tag/1.0.0
