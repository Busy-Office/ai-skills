### Authoring a skill

**An agent reads a skill cold, in the middle of a task. Keep only what changes a decision.**

1. **Does it need to exist?** Make sure no skill, mode, principle or playbook already covers it;
   extend one before adding one (`principles-design#subtract-before-you-add`). A rule two skills
   need goes in one principle file that both name.
2. **Name its layer and its trigger.** The layer: a principle (a rule file in a pack, named as
   `<pack>#<rule>`), a tool skill (steps that do one job) or a mode of one, a playbook (steps that
   route to skills), or one of the repository's own layers. The trigger: the description, or the
   mode's row in its skill's table, says when to use it, in the situations and words users bring,
   and when not to. Only an entry skill loads on its own; every other skill is run by hand.
3. **Draft in the repository's shape.** Read two siblings from the same layer and match their
   frontmatter, sections, length and Reply line. Rules only, plain words first
   (`principles-output#names-first`). Name another skill instead of repeating it, and point at the
   structural source instead of copying it (`principles-output#encode-lessons-in-structure`).
4. **Test the trigger.** Write sample prompts: some that should load it, and near misses that
   should not. Run them in a fresh session with the working copy loaded, or ask a fresh agent which
   skill it would pick from the descriptions alone (`principles-verify#fresh-reviewer`). Fix the
   description until both sets route correctly.
5. **Test the behavior.** Where the repository has evals or fixtures, run the skill's eval or a
   fixture task with and without the change; the prompt reads like a real request, and the judge
   cannot tell which side is which. Otherwise run it once on a real task and read all of the output
   (`principles-verify#prove-it-works`). A score from that run → `principles-verify#explain-the-number`.
6. **Run the repository's checks**, one at a time: frontmatter, links and named skills resolve,
   its consistency or lint scripts.
7. **Review.** `busy-office:review` on the diff against the goal.
8. **Ship.** A plugin releases through the repository's own release playbook, if it has one (e.g. in
   `.agents/playbooks/`); anything else lands through `landing`.

**Reply:** what the skill does and what triggers it, its layer, the trigger tests (should load /
should not, Ran), the behavior check (Ran), the checks run, and how it ships.
