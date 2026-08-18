import { cleanup, render, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { SubmitButton } from "./submit-button";

// Regression test for #8787: the submit button often sits below long card content
// (welcome cards, CTA questions). Autofocusing it must not scroll the respondent
// past text they haven't read.
describe("SubmitButton autofocus", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "focus");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  test("focuses with preventScroll when focus is enabled", async () => {
    render(<SubmitButton focus={true} isLastQuestion={false} />);

    // The delayed focus runs 200ms after mount.
    await waitFor(
      () => {
        expect(HTMLElement.prototype.focus).toHaveBeenCalled();
      },
      { timeout: 2_000 }
    );

    const calls = vi.mocked(HTMLElement.prototype.focus).mock.calls;
    for (const call of calls) {
      expect(call[0]).toEqual({ preventScroll: true });
    }
  });

  test("does not focus when focus is disabled", async () => {
    render(<SubmitButton focus={false} isLastQuestion={false} />);

    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(HTMLElement.prototype.focus).not.toHaveBeenCalled();
  });
});
