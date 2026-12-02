import { memo } from 'react';
import CalendarDoor from './CalendarDoor';
import { TOTAL_DAYS } from '../lib/dates';

function CalendarGrid({ getDoorState, onOpen, openingDay, surprises }) {
  return (
    <section className="grid" aria-label="Calendrier de l'Avent">
      {Array.from({ length: TOTAL_DAYS }, (_, i) => {
        const day = i + 1;
        return (
          <CalendarDoor
            key={day}
            day={day}
            state={getDoorState(day)}
            isOpening={openingDay === day}
            emoji={surprises[i]?.doorEmoji}
            onOpen={onOpen}
          />
        );
      })}
    </section>
  );
}

export default memo(CalendarGrid);
