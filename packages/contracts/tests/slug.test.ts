import * as fc from "fast-check"
import { describe, expect, it } from "vitest"

import {
  datePrefix,
  EPISODIC_PREFIX_LENGTH,
  filenameFor,
  hasDatePrefix,
  isSlug,
  SLUG_FALLBACK,
  SLUG_MAX_LENGTH,
  SLUG_MIN_WORD_CUT,
  slugify,
  slugifyStem,
  withCollisionOrdinal
} from "../src/slug.js"

/**
 * Word-shaped titles alongside arbitrary strings. `fc.string` alone does not exercise the
 * length cap: slugify collapses every run of non-alphanumerics to one hyphen, so a 200-char
 * arbitrary string kebabs down to ~10 characters (measured 2026-08-02, longest of 5,000 runs).
 * Only prose-shaped input reaches the 80-character budget.
 */
const wordyTitle = fc
  .array(fc.stringMatching(/^[a-zA-Z0-9]{1,12}$/), { minLength: 1, maxLength: 40 })
  .map((words) => words.join(" "))

const anyTitle = fc.oneof(fc.string({ maxLength: 200 }), wordyTitle)

describe("slugify", () => {
  it("emits only [a-z0-9-] and never exceeds the length budget", async () => {
    await fc.assert(
      fc.property(anyTitle, (title) => {
        const slug = slugify(title)
        expect(slug).toMatch(/^[a-z0-9-]+$/)
        expect(slug.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH)
      }),
      { numRuns: 1000 }
    )
  })

  it("truncates a title that overruns the budget rather than emitting a long slug", () => {
    const midWord = "retry".repeat(40)
    expect(midWord.length).toBeGreaterThan(SLUG_MAX_LENGTH)
    expect(slugify(midWord)).toHaveLength(SLUG_MAX_LENGTH)
  })

  it("gives back the hyphen when the cut lands on one, so the slug stays well-formed", () => {
    // "abcd" repeated puts a hyphen exactly at the cut, which is then trimmed away.
    const onSeparator = Array.from({ length: 30 }, () => "abcd").join(" ")
    const slug = slugify(onSeparator)
    expect(slug).toHaveLength(SLUG_MAX_LENGTH - 1)
    expect(slug.endsWith("abcd")).toBe(true)
    expect(isSlug(slug)).toBe(true)
  })

  it("always produces a valid slug, so its output is its own fixed point", async () => {
    await fc.assert(
      fc.property(anyTitle, (title) => {
        const slug = slugify(title)
        expect(isSlug(slug)).toBe(true)
        expect(slugify(slug)).toBe(slug)
      }),
      { numRuns: 1000 }
    )
  })

  it("kebab-cases a real title", () => {
    expect(slugify("Prod rollbacks drain the VIP before the deploy is reverted")).toBe(
      "prod-rollbacks-drain-the-vip-before-the-deploy-is-reverted"
    )
  })

  it("folds diacritics to base letters rather than dropping the word", () => {
    expect(slugify("Déployé sur l'API")).toBe("deploye-sur-l-api")
  })

  it("collapses separator runs and trims the edges", () => {
    expect(slugify("  --Retry  3   times!!  ")).toBe("retry-3-times")
  })

  it("falls back rather than emitting an empty filename stem", () => {
    expect(slugify("!!!")).toBe(SLUG_FALLBACK)
    expect(slugify("")).toBe(SLUG_FALLBACK)
    expect(slugify("日本語")).toBe(SLUG_FALLBACK)
  })

  it("never leaves a truncated slug ending on a hyphen", async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.string({ minLength: 100, maxLength: 300 }), wordyTitle), (title) => {
        const slug = slugify(title)
        expect(slug.endsWith("-")).toBe(false)
        expect(slug.startsWith("-")).toBe(false)
      }),
      { numRuns: 1000 }
    )
  })
})

/**
 * The filename stem of a new record: `slugify`'s kebab-case, cut at a word boundary. Folder names
 * keep `slugify`'s plain cut, because they are recomputed on every write; a stem is computed once.
 */
describe("slugifyStem", () => {
  const long =
    "The acme-widget release checklist covers signing, packaging, smoke tests, staged rollout and rollback drills for every region"

  /**
   * A long title is cut at the last word boundary that keeps {@link SLUG_MIN_WORD_CUT} characters,
   * so the stem ends on a whole word. The plain 80-character cut leaves `staged-ro`, a fragment a
   * reader cannot tell from a word and a tool that cuts at words would not reproduce.
   */
  it("cuts a long title at the last word boundary inside the budget", () => {
    const stem = slugifyStem(long)
    expect(stem).toBe(
      "the-acme-widget-release-checklist-covers-signing-packaging-smoke-tests-staged"
    )
    expect(isSlug(stem)).toBe(true)
    expect(isSlug(withCollisionOrdinal(stem, 2))).toBe(true)
  })

  it("leaves slugify's plain cut alone, so a folder name keeps its spelling", () => {
    expect(slugify(long)).toBe(
      "the-acme-widget-release-checklist-covers-signing-packaging-smoke-tests-staged-ro"
    )
  })

  it("keeps a boundary at exactly the budget and at exactly the floor", () => {
    // A hyphen at index 80 ends the 80 characters before it on a whole word.
    const atBudget = `${"w".repeat(70)} ${"x".repeat(9)} tail`
    expect(slugifyStem(atBudget)).toBe(`${"w".repeat(70)}-${"x".repeat(9)}`)
    // A boundary that leaves exactly the floor is taken.
    const atFloor = `${"a".repeat(SLUG_MIN_WORD_CUT)} ${"b".repeat(30)}`
    expect(slugifyStem(atFloor)).toBe("a".repeat(SLUG_MIN_WORD_CUT))
  })

  /** A guard: the fallback below the floor is the plain cut, under either rule. */
  it("cuts at the budget when the last boundary would leave fewer than the floor", () => {
    // One character short of the floor: the word cut would give up too much of the title.
    const belowFloor = `${"a".repeat(SLUG_MIN_WORD_CUT - 1)} ${"b".repeat(30)}`
    expect(slugifyStem(belowFloor)).toBe(
      `${"a".repeat(SLUG_MIN_WORD_CUT - 1)}-${"b".repeat(SLUG_MAX_LENGTH - SLUG_MIN_WORD_CUT)}`
    )
    expect(slugifyStem(belowFloor)).toBe(slugify(belowFloor))
  })

  it("ends a cut stem on a whole word when a boundary keeps the floor, else at the budget", async () => {
    await fc.assert(
      fc.property(wordyTitle, (title) => {
        // A word-shaped title kebabs to its lowercased words joined by hyphens.
        const kebab = title.toLowerCase().split(" ").join("-")
        const stem = slugifyStem(title)
        if (kebab.length <= SLUG_MAX_LENGTH) {
          expect(stem).toBe(kebab)
          return
        }
        expect(kebab.startsWith(stem)).toBe(true)
        const boundary = kebab.lastIndexOf("-", SLUG_MAX_LENGTH)
        expect(stem).toHaveLength(boundary >= SLUG_MIN_WORD_CUT ? boundary : SLUG_MAX_LENGTH)
      }),
      { numRuns: 1000 }
    )
  })

  it("is a valid slug, its own fixed point, and slugify's answer whenever that is uncut", async () => {
    await fc.assert(
      fc.property(anyTitle, (title) => {
        const stem = slugifyStem(title)
        expect(isSlug(stem)).toBe(true)
        expect(slugifyStem(stem)).toBe(stem)
        const plain = slugify(title)
        if (plain.length < SLUG_MAX_LENGTH - 1) expect(stem).toBe(plain)
        expect(slugify(title).startsWith(stem) || stem === SLUG_FALLBACK).toBe(true)
      }),
      { numRuns: 1000 }
    )
  })
})

describe("withCollisionOrdinal", () => {
  it("leaves the first claimant unsuffixed", () => {
    expect(withCollisionOrdinal("rollback-order", 1)).toBe("rollback-order")
    expect(withCollisionOrdinal("rollback-order", 0)).toBe("rollback-order")
  })

  it("suffixes from the second claimant onward", () => {
    expect(withCollisionOrdinal("rollback-order", 2)).toBe("rollback-order-2")
    expect(withCollisionOrdinal("rollback-order", 3)).toBe("rollback-order-3")
  })

  it("stays a valid slug inside the budget for any ordinal", async () => {
    await fc.assert(
      fc.property(anyTitle, fc.integer({ min: 1, max: 999 }), (title, ordinal) => {
        const suffixed = withCollisionOrdinal(slugify(title), ordinal)
        expect(isSlug(suffixed)).toBe(true)
        expect(suffixed.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH)
      }),
      { numRuns: 1000 }
    )
  })

  it("distinguishes consecutive ordinals, so a collision loop terminates", async () => {
    await fc.assert(
      fc.property(anyTitle, fc.integer({ min: 1, max: 998 }), (title, ordinal) => {
        const slug = slugify(title)
        expect(withCollisionOrdinal(slug, ordinal)).not.toBe(
          withCollisionOrdinal(slug, ordinal + 1)
        )
      }),
      { numRuns: 1000 }
    )
  })

  /**
   * **A slug at the cap whose own tail is the suffix.** The case above found this with a random
   * seed, so it is pinned here as a value: the counterexample's title kebabs to exactly
   * {@link SLUG_MAX_LENGTH} characters ending in `-2`, and cutting it to 78 to make room for `-2`
   * rebuilds the slug itself — so ordinals 1 and 2 named one file and the store's loop re-proposed
   * the name that had collided.
   *
   * Asserted as a value rather than left to the property, because a property test that only fails
   * on 1 seed in N is not a regression lock. The suffixed form stays a valid slug inside the budget,
   * which is the other half: shortening the stem may not produce `…--2` or an overrun.
   *
   * (Mutation: restoring the single-width cut in `withCollisionOrdinal` makes ordinals 1 and 2 equal
   * here. Observed: `expected '…-0aa000aa-0-2' not to be '…-0aa000aa-0-2'`.)
   */
  it("distinguishes ordinal 2 from ordinal 1 for a capped slug already ending in -2", () => {
    const slug = slugify(
      "A00Aa0a aaaAAaA0A aa00AAA0aAAA AAaAa0Aa AaAAAA00Aa aAAa AaAaaaaa0AA 0aa000AA 0 2A A"
    )
    expect(slug.length).toBe(SLUG_MAX_LENGTH)
    expect(slug.endsWith("-2")).toBe(true)

    expect(withCollisionOrdinal(slug, 2)).not.toBe(withCollisionOrdinal(slug, 1))
    expect(isSlug(withCollisionOrdinal(slug, 2))).toBe(true)
    expect(withCollisionOrdinal(slug, 2).length).toBeLessThanOrEqual(SLUG_MAX_LENGTH)
  })

  /**
   * The fixed point below the cap: at slug length {@link SLUG_MAX_LENGTH} − 1, the single-width
   * cut already trims a trailing hyphen away, so cutting one MORE character rebuilds the same
   * stem and the function returns its input for EVERY ordinal. Reproduced 2026-08-24 by
   * execution: `"a".repeat(77) + "-2"` (79 chars) came back unchanged from ordinal 2, and the
   * matching shape did at every ordinal 2..12. The re-cut must iterate until the stem genuinely
   * shrinks, not step a fixed width once.
   *
   * (Mutation: restoring the single `stemAt(room - 1)` re-cut makes the 79-char shapes below
   * return their input, failing the `not.toBe(slug)` assertion.)
   */
  it("never returns its input for any ordinal at any length near the cap", () => {
    for (let length = 60; length <= 90; length += 1) {
      for (let ordinal = 2; ordinal <= 12; ordinal += 1) {
        const tail = `-${ordinal}`
        const slug = `${"a".repeat(length - tail.length)}${tail}`.slice(0, length)
        const outputs = new Set<string>()
        for (let ord = 1; ord <= 12; ord += 1) {
          const candidate = withCollisionOrdinal(slug, ord)
          // Ordinal 1 is the unsuffixed first claimant and returns its input verbatim, so the
          // cap and shape assertions apply to the suffixed outputs; the 81..90 inputs are
          // outside slugify's image and exercise only the suffixing arm.
          if (ord > 1) {
            expect(candidate, `len ${length} tail ${tail} ord ${ord}`).not.toBe(slug)
            expect(candidate.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH)
            expect(isSlug(candidate), `len ${length} tail ${tail} ord ${ord}: ${candidate}`).toBe(
              true
            )
          }
          outputs.add(candidate)
        }
        expect(outputs.size, `len ${length} tail ${tail}`).toBe(12)
      }
    }
  })

  /**
   * The stem gives up whole words to make room for the suffix, by the rule `slugify` cuts with, so a
   * `-N` twin reads as its first claimant's title minus its last words rather than minus a few
   * letters (`…-smoke-tests-100`, not `…-tests-stage-100`).
   */
  it("cuts its stem at a word boundary when the suffix needs room", () => {
    const slug = "the-acme-widget-release-checklist-covers-signing-packaging-smoke-tests-staged"
    expect(withCollisionOrdinal(slug, 2)).toBe(`${slug}-2`)
    expect(withCollisionOrdinal(slug, 100)).toBe(
      "the-acme-widget-release-checklist-covers-signing-packaging-smoke-tests-100"
    )
    expect(withCollisionOrdinal(slug, 1000)).toBe(
      "the-acme-widget-release-checklist-covers-signing-packaging-smoke-tests-1000"
    )
    // A boundary that would leave fewer than the floor is not taken: the stem is cut at the room.
    const longWord = `${"a".repeat(50)}-${"b".repeat(29)}`
    expect(withCollisionOrdinal(longWord, 2)).toBe(`${"a".repeat(50)}-${"b".repeat(27)}-2`)
  })

  it("keeps every suffixed name's stem a prefix of the slug", async () => {
    await fc.assert(
      fc.property(anyTitle, fc.integer({ min: 2, max: 1000 }), (title, ordinal) => {
        const slug = slugify(title)
        const suffix = `-${ordinal}`
        const stem = withCollisionOrdinal(slug, ordinal).slice(0, -suffix.length)
        expect(stem === SLUG_FALLBACK || slug.startsWith(stem)).toBe(true)
      }),
      { numRuns: 1000 }
    )
  })

  it("produces 12 distinct names for any slugified title, whatever its length", async () => {
    await fc.assert(
      fc.property(anyTitle, (title) => {
        const slug = slugify(title)
        const outputs = new Set<string>()
        for (let ordinal = 1; ordinal <= 12; ordinal += 1) {
          const candidate = withCollisionOrdinal(slug, ordinal)
          expect(candidate.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH)
          outputs.add(candidate)
        }
        expect(outputs.size).toBe(12)
      }),
      { numRuns: 1000 }
    )
  })

  /**
   * Every ordinal the store can reach names a DIFFERENT file, on the slugs where that is hardest.
   *
   * The store walks 1..1000 (`pathFor`) and treats each candidate as a fresh name, so distinctness
   * has to hold across the whole range rather than between neighbors: a repeat anywhere is an
   * iteration that re-proposes a name already rejected. Enumerated rather than sampled, over the
   * family where the cut interacts with the suffix — a capped slug whose tail is itself an ordinal
   * suffix of each width.
   */
  it("names 1000 distinct files for every capped slug whose tail is an ordinal suffix", () => {
    for (const tail of ["-2", "-3", "-42", "-999"]) {
      const slug = `${"a".repeat(SLUG_MAX_LENGTH - tail.length)}${tail}`
      expect(slug.length).toBe(SLUG_MAX_LENGTH)
      const named = new Set<string>()
      for (let ordinal = 1; ordinal <= 1000; ordinal += 1) {
        const candidate = withCollisionOrdinal(slug, ordinal)
        expect(isSlug(candidate), `${tail} @ ${ordinal}: ${candidate}`).toBe(true)
        named.add(candidate)
      }
      expect(named.size, `tail ${tail}`).toBe(1000)
    }
  })
})

describe("episodic filenames", () => {
  it("stamps the date in UTC, not local time", () => {
    expect(datePrefix(new Date("2026-08-02T23:59:59Z"))).toBe("20260802")
    expect(datePrefix(new Date("2026-01-05T00:00:00Z"))).toBe("20260105")
  })

  it("prefixes exactly an episodic filename", () => {
    const at = new Date("2026-08-02T14:03:11Z")
    expect(filenameFor({ slug: "vip-drain", episodic: true, at })).toBe("20260802-vip-drain.html")
    expect(filenameFor({ slug: "vip-drain", episodic: false, at })).toBe("vip-drain.html")
  })

  it("makes the prefix detectable at its declared width", async () => {
    const at = new Date("2026-08-02T14:03:11Z")
    await fc.assert(
      fc.property(anyTitle, (title) => {
        const slug = slugify(title)
        const dated = filenameFor({ slug, episodic: true, at })
        expect(hasDatePrefix(dated)).toBe(true)
        expect(dated.slice(EPISODIC_PREFIX_LENGTH)).toBe(filenameFor({ slug, episodic: false, at }))
      }),
      { numRuns: 1000 }
    )
  })

  it("reads a bare slug of eight leading digits as prefixed, which is why the type decides", () => {
    const at = new Date("2026-08-02T14:03:11Z")
    expect(hasDatePrefix(filenameFor({ slug: "12345678-retries", episodic: false, at }))).toBe(true)
    expect(hasDatePrefix(filenameFor({ slug: "retry-3-times", episodic: false, at }))).toBe(false)
  })
})
