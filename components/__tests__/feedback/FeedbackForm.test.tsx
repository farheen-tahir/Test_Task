import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";

// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe("FeedbackForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("requires a rating before submit", async () => {
    const { getByText } = render(<FeedbackForm />);
    fireEvent.press(getByText("Submit"));
    await waitFor(() => {
      expect(getByText("Rating is required")).toBeTruthy();
    });
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it("saves feedback to AsyncStorage", async () => {
    const { getByTestId, getByText } = render(<FeedbackForm />);
    fireEvent.press(getByTestId("star-4"));
    fireEvent.changeText(getByTestId("comment-input"), "Nice app");
    fireEvent.press(getByText("Submit"));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "feedback",
        JSON.stringify({ rating: 4, comment: "Nice app" })
      );
      expect(getByText("Feedback saved successfully!")).toBeTruthy();
    });
  });

  it("loads saved data on mount", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify({ rating: 5, comment: "Saved comment" })
    );
    const { findByText, findByDisplayValue } = render(<FeedbackForm />);

    expect(await findByText("Selected: 5")).toBeTruthy();
    expect(await findByDisplayValue("Saved comment")).toBeTruthy();
  });

  it("handles storage failure", async () => {
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error("fail"));
    const { getByTestId, getByText } = render(<FeedbackForm />);
    fireEvent.press(getByTestId("star-3"));
    fireEvent.changeText(getByTestId("comment-input"), "Bad");
    fireEvent.press(getByText("Submit"));

    await waitFor(() => {
      expect(getByText("Error saving feedback")).toBeTruthy();
    });
  });
});
