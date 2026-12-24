/**
 * Problem 6: editing a section's description. Run with: python3 grader -q 6
 */
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";

import SectionCard from "../../components/course/SectionCard";
import * as api from "../../utils/api";
import { fakeResponse, makeQueryWrapper, makeSection } from "../testUtils";

jest.mock("../../utils/api", () => ({
  ...jest.requireActual("../../utils/api"),
  fetchNormalized: jest.fn(),
  fetchWithMethod: jest.fn()
}));
const mockedApi = api as jest.Mocked<typeof api>;

const renderCard = (userIsCoordinator = true, description = "Bring snacks") => {
  const { wrapper: QueryWrapper } = makeQueryWrapper();
  return render(
    <QueryWrapper>
      <SectionCard section={makeSection({ id: 10, description })} courseId={1} userIsCoordinator={userIsCoordinator} />
    </QueryWrapper>
  );
};

const editButton = () => screen.queryByRole("button", { name: "Edit description" });
const textbox = () => screen.queryByRole("textbox", { name: "Section description" });

describe("Problem 6: SectionCard description editing", () => {
  it("shows the description and an Edit button to coordinators", () => {
    renderCard(true);
    expect(screen.getByText("Bring snacks")).toBeInTheDocument();
    expect(editButton()).toBeInTheDocument();
    expect(textbox()).not.toBeInTheDocument();
  });

  it("hides the Edit button from everyone else", () => {
    renderCard(false);
    expect(screen.getByText("Bring snacks")).toBeInTheDocument();
    expect(editButton()).not.toBeInTheDocument();
  });

  it("shows 'No description' when the description is empty", () => {
    renderCard(true, "");
    expect(screen.getByText("No description")).toBeInTheDocument();
  });

  it("opens a textarea pre-filled with the current description", () => {
    renderCard();
    fireEvent.click(editButton()!);
    expect(textbox()).toHaveValue("Bring snacks");
    expect(editButton()).not.toBeInTheDocument();
  });

  it("Cancel closes the editor without saving", () => {
    renderCard();
    fireEvent.click(editButton()!);
    fireEvent.change(textbox()!, { target: { value: "something else" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(textbox()).not.toBeInTheDocument();
    expect(screen.getByText("Bring snacks")).toBeInTheDocument();
    expect(mockedApi.fetchWithMethod).not.toHaveBeenCalled();
  });

  it("re-opening after Cancel starts from the saved description again", () => {
    renderCard();
    fireEvent.click(editButton()!);
    fireEvent.change(textbox()!, { target: { value: "something else" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(editButton()!);
    expect(textbox()).toHaveValue("Bring snacks");
  });

  it("Save sends the trimmed draft and closes the editor on success", async () => {
    mockedApi.fetchWithMethod.mockResolvedValue(fakeResponse(200, makeSection({ id: 10, description: "Room moved" })));
    renderCard();
    fireEvent.click(editButton()!);
    fireEvent.change(textbox()!, { target: { value: "  Room moved  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(textbox()).not.toBeInTheDocument());
    const [endpoint, method, body] = mockedApi.fetchWithMethod.mock.calls[0];
    expect(api.normalizeEndpoint(endpoint)).toBe("/api/sections/10/");
    expect(method).toBe(api.HTTP_METHODS.PATCH);
    expect(body).toEqual({ description: "Room moved" });
  });

  it("disables Save and shows 'Saving...' while the request is in flight", async () => {
    let finish: (r: Response) => void = () => {};
    mockedApi.fetchWithMethod.mockReturnValue(new Promise(resolve => (finish = resolve)));
    renderCard();
    fireEvent.click(editButton()!);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const saving = await screen.findByRole("button", { name: "Saving..." });
    expect(saving).toBeDisabled();

    finish(fakeResponse(200, makeSection({ id: 10 })));
    await waitFor(() => expect(textbox()).not.toBeInTheDocument());
  });

  it("keeps the editor open and shows an error if saving fails", async () => {
    mockedApi.fetchWithMethod.mockResolvedValue(fakeResponse(403));
    renderCard();
    fireEvent.click(editButton()!);
    fireEvent.change(textbox()!, { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Could not save description.")).toBeInTheDocument();
    expect(textbox()).toHaveValue("nope");
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });
});
