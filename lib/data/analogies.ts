export interface CuratedAnalogy {
  id: string;
  subjectId: string;
  concept: string;
  analogy: string;
  insight: string;
  limit: string;
}

/** Hand-written examples for the Analogies workspace. These are not AI-generated. */
export const CURATED_ANALOGIES: CuratedAnalogy[] = [
  {
    id: "an-bio-enzyme",
    subjectId: "biology",
    concept: "Enzyme active sites",
    analogy:
      "Think of an enzyme as a keyhole and its substrate as the key that fits it. Only the right key turns the lock, and the lock is not used up when the door opens.",
    insight:
      "The active site is complementary to the substrate. After the reaction, the enzyme is unchanged and can bind another substrate molecule.",
    limit:
      "A real enzyme is flexible. The active site can adjust slightly when the substrate binds (induced fit), which a rigid keyhole does not show.",
  },
  {
    id: "an-chem-limiting",
    subjectId: "chemistry",
    concept: "Limiting reactant",
    analogy:
      "You are making sandwiches with 10 slices of bread and 3 slices of cheese. Each sandwich needs 2 bread and 1 cheese. You can make only 3 sandwiches; the bread is left over.",
    insight:
      "The reactant that runs out first limits the amount of product. Leftover reactant is the excess.",
    limit:
      "In a reaction, particles are not assembled one by one. The ratio comes from the balanced equation and moles, not from physical pieces.",
  },
  {
    id: "an-math-derivative",
    subjectId: "math-aa",
    concept: "Derivative as a rate of change",
    analogy:
      "A car's speedometer does not tell you where you are. It tells you how fast your position is changing at that exact moment. The derivative is the speedometer of a curve.",
    insight:
      "The derivative f′(x) gives the instantaneous rate of change, or the gradient of the tangent at a point.",
    limit:
      "A speedometer gives one reading at one time. A function's derivative is a whole new function, giving the gradient at every point.",
  },
  {
    id: "an-econ-opportunity",
    subjectId: "economics",
    concept: "Opportunity cost",
    analogy:
      "If you spend your Saturday working a shift instead of going to a football match, the opportunity cost is not the money you earned. It is the match you gave up.",
    insight:
      "Opportunity cost is the value of the next-best alternative forgone when a choice is made.",
    limit:
      "The alternative is not always easy to value in money. Economists often must estimate or compare non-market benefits.",
  },
];
