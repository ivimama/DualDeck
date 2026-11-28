// ГРУПИРАНЕ: песните се разпределят по жанр или настроение (на клиента)
// и всяка група се показва в MUI Accordion с брой и среден BPM.
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { Accordion, AccordionDetails, AccordionSummary, Chip } from '@mui/material';
import { useMemo } from 'react';
import type { Genre, Mood, Track } from '../../types/track';
import { genreColor, genreLabel, moodEmoji, moodLabel } from '../../utils/constants';
import { average, groupBy } from '../../utils/groupBy';
import { TrackTable } from './TrackTable';

interface TrackGroupedViewProps {
  tracks: Track[];
  groupByField: 'genre' | 'mood';
  onEdit: (track: Track) => void;
  onDelete: (track: Track) => void;
}

export function TrackGroupedView({ tracks, groupByField, onEdit, onDelete }: TrackGroupedViewProps) {
  const groups = useMemo(
    () =>
      groupBy(tracks, (t) => t[groupByField]).sort((a, b) => b.items.length - a.items.length),
    [tracks, groupByField],
  );

  const titleOf = (key: string) =>
    groupByField === 'genre' ? genreLabel(key as Genre) : `${moodEmoji(key as Mood)} ${moodLabel(key as Mood)}`;

  return (
    <div className="space-y-3">
      {groups.map((group, index) => (
        <Accordion
          key={group.key}
          defaultExpanded={index === 0}
          disableGutters
          className="overflow-hidden rounded-2xl border border-line before:hidden"
        >
          <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
            <div className="flex w-full flex-wrap items-center gap-3 pr-2">
              {groupByField === 'genre' && (
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: genreColor(group.key as Genre) }} />
              )}
              <span className="font-display text-base text-white">{titleOf(group.key)}</span>
              <Chip size="small" label={`${group.items.length} ${group.items.length === 1 ? 'песен' : 'песни'}`} />
              <span className="ml-auto font-mono text-xs text-zinc-400">
                ср. {average(group.items.map((t) => t.bpm))} BPM
              </span>
            </div>
          </AccordionSummary>
          <AccordionDetails className="p-0 sm:p-2">
            <TrackTable tracks={group.items} onEdit={onEdit} onDelete={onDelete} />
          </AccordionDetails>
        </Accordion>
      ))}
    </div>
  );
}
