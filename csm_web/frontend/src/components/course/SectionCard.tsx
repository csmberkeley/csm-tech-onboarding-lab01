import React, { useState } from "react";

import { formatSpacetimeInterval } from "../../utils/datetime";
import { useSectionUpdateMutation } from "../../utils/queries/sections";
import { Section } from "../../utils/types";

interface SectionCardProps {
  section: Section;
  courseId: number;
  userIsCoordinator: boolean;
}

/**
 * A card showing one section. Coordinators can edit the section's description in place.
 *
 * Problem 6: see onboarding/SPEC.md. The read-only part of the card is done for you.
 */
const SectionCard = ({ section, courseId, userIsCoordinator }: SectionCardProps): React.ReactElement => {
  // BEGIN PROBLEM 6a
  // Set up the mutation from Problem 5, the state you need for editing, and the handlers
  // for the Edit / Cancel / Save buttons.
  // END PROBLEM 6a

  const isFull = section.numStudentsEnrolled >= section.capacity;

  return (
    <section className="section-card" aria-label={`Section ${section.id}`}>
      <div className="section-card-header">
        <span className="section-card-mentor">{section.mentor.name}</span>
        <span className={`section-card-seats ${isFull ? "full" : ""}`}>
          {section.numStudentsEnrolled}/{section.capacity} enrolled
        </span>
      </div>
      <ul className="section-card-times">
        {section.spacetimes.map(spacetime => (
          <li key={spacetime.id}>
            {formatSpacetimeInterval(spacetime)}
            {spacetime.location && <span className="section-card-location"> · {spacetime.location}</span>}
          </li>
        ))}
      </ul>

      {/* BEGIN PROBLEM 6b */}
      {/* Show the textarea + Save/Cancel while editing; otherwise the description and,
          for coordinators only, an "Edit description" button. */}
      <p className="section-card-description">{section.description || "No description"}</p>
      {/* END PROBLEM 6b */}
    </section>
  );
};
export default SectionCard;
