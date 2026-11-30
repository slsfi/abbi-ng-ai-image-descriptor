import { GeminiThinkingLevel, Model, OpenAiReasoningEffort } from "./model.types";
import { PromptVariant } from "./prompt.types";
import { LanguageCode, TaskTypeId } from "../../assets/config/prompts";

export interface PostprocessingSettings {
  normaliseHyphensToEnDashes: boolean;
  normaliseEmDashesToEnDashes: boolean;
  replaceLikelyFractions: boolean;
  insertSwedishNoBreakSpaces: boolean;
  repairParagraphBreaksAcrossPages: boolean;
  encodeLineBreakTypes: boolean;
  stripShortPlainItalicHiTags: boolean;
  addNoteIds: boolean;
  wrapDelAddInSubst: boolean;
}

export interface RequestSettings extends PostprocessingSettings {
  model: Model;
  language?: LanguageCode;
  taskType: TaskTypeId;
  temperature: number | null;
  reasoningEffort: OpenAiReasoningEffort | null;
  thinkingLevel: GeminiThinkingLevel | null;
  descriptionLength: number;
  promptVariant: PromptVariant;
  includeFilename: boolean;
  teiEncode: boolean;
  batchSize: number;
};
