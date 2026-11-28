// Отговори от нашия бекенд за /api/youtube/*

export interface SuggestedMeta {
  title: string;
  artist: string;
}

export interface OEmbedResult {
  youtubeId: string;
  rawTitle: string;
  channel: string;
  thumbnailUrl: string;
  suggested: SuggestedMeta;
}

export interface YouTubeSearchResult {
  youtubeId: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
  suggested: SuggestedMeta;
}
