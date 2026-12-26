// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FingerGuide } from "./FingerGuide";

afterEach(cleanup);

describe("finger guide hand animation", () => {
  const renderGuide = (nextChar: string) =>
    render(<FingerGuide nextChar={nextChar} layoutId="qwerty" showHands showKeyboard={false} />);

  it("animates both fingers needed for a shifted character", () => {
    const { container } = renderGuide("I");

    expect(container.querySelectorAll(".hand-finger[data-active='true']")).toHaveLength(2);
  });

  it("animates only the character finger when Shift is not needed", () => {
    const { container } = renderGuide("i");

    expect(container.querySelectorAll(".hand-finger[data-active='true']")).toHaveLength(1);
  });
});
