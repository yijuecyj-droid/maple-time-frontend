import { render, screen } from "@testing-library/react";
import { App } from "../../src/app/App";

test("renders the Maple Time brand", () => {
  render(<App />);
  expect(screen.getByText("Maple")).toBeInTheDocument();
  expect(screen.getByText("Time")).toBeInTheDocument();
});
