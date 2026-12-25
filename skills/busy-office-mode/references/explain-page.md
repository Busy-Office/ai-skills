# Explain page

A private page that explains one landing so the user can answer yes or no in a minute. The page
explains; the yes/no question in chat decides, and carries the recommendation. The page carries
none.

## When one is due

The repository's rules ask for one, or the batch cannot be explained in three plain lines in chat.
Otherwise those three lines are the explanation. This section is the only place that says when a
page is due.

## Steps

1. **Gather the evidence** for the exact tip you will ask about: the commit list and diff stat
   against the main branch; the full-suite result; every review finding with its outcome (fixed,
   held, decided); the user's decisions that shaped the batch, with dates; the verbatim diff of
   every contract and protected file. Record anything absent as absent.
2. **Draft with a cheap model** (`orchestrate#agents`). Hand it the evidence as files and the layout
   below. It quotes only what the evidence says, and the page speaks about the batch, never about
   how the page was made.
3. **Verify every sentence yourself.** Each claim traces to a commit, a test result or a review
   line, and carries its grade (`principles-verify#prove-it-works`). Names come before codes
   (`principles-output#names-first`). Fix the page in place.
4. **Publish one page per landing.** A page the user approved stays as it was; a changed tip gets a
   new page. Bind the yes to that tip (`landing`).

## Layout

**First screen, what the user needs to decide:**

- one sentence: what the batch makes possible, in the user's words;
- what changed: three to six bullets, each a behavior, not a file;
- the user's decisions honored, each with its date;
- risks and known limits, each with where it is written down;
- review: each finding with its outcome;
- evidence: the full-suite line and test counts, each graded;
- the commit list: id plus one line each.

**Below, folded, opened only when something looks wrong:** a code walkthrough in the order a reader
follows the flow; a diagram when a flow or an order of locks is the point (`write-docs`); verbatim
contract and protected-file diffs; the files changed. For a lint rule, a bad sample beside a good
one, each with the lint's output on the tip.
