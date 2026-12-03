### Authoring a skill

**An agent reads a skill cold, mid-task. Keep only what changes a decision.**

1. **Does it need to exist?** Check that no skill, principle or playbook already covers it; extend
   one before you add one (`principle-subtract-before-you-add`). A rule two skills need goes in one
   principle that both name.
2. **Name its layer and its trigger.** The layer: a principle (a rule others name), a tool skill
   (steps that do one job), a playbook (steps that route to skills), or one of the repository's own
   layers. The trigger: the description says when to load it, in the situations and words a user
   brings, and when not to.
3. **Draft in the repository's shape.** Read two siblings of the same layer and match their
   frontmatter, sections, length and Reply line. Rules only, plain words first
   (`principle-names-first`). Name another skill instead of restating it, and point at the
   structural source instead of copying it (`principle-encode-lessons-in-structure`).
4. **Test the trigger.** Write sample prompts: some that should fire it, and near misses that
   should not. Run them in a fresh session with the working copy loaded, or ask a fresh agent which
   skill it would load from the descriptions alone (`principle-fresh-reviewer`). Fix the
   description until both sets go the right way.
5. **Test the behaviour.** Where the repository has evals or fixtures, run the skill's eval or a
   fixture task with and without the change: the prompt reads like a real request, and the judge
   is blind to which side is which. Otherwise run it once on a real task and read the whole output
   (`principle-prove-it-works`). A score from that run → `principle-explain-the-number`.
6. **Run the repository's checks**, one at a time: frontmatter, links and named skills resolve,
   its consistency or lint scripts.
7. **Review.** `busy-office:review` on the diff against the goal.
8. **Ship.** For a plugin, release through `plugin-release`; otherwise land through `landing`.

**Reply:** what the skill does and its trigger, its layer, the trigger tests (should fire / should
not fire, Ran), the behaviour check (Ran), the checks run, and how it ships.
