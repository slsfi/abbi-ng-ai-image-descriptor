export type FilesApiDescriptionOptions = {
  signal?: AbortSignal;
  rawTranscriptionSection?: string;
};

export type GoogleFilesApiUploadedFile = {
  name: string;
  uri: string;
  mimeType: string;
};

export type OpenAiFilesApiUploadedFile = {
  id: string;
  mimeType: string;
};
