// Shape returned by the API and stored in localStorage history.
export type CaptionResult = {
  clientId: string;
  caption: string;
  hashtags: string[];
  needsClarification: boolean;
  clarificationQuestion: string;
};

export type HistoryItem = CaptionResult & {
  brief: string;
  createdAt: number;
};
