import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Posts } from "@/components/posts/Posts";
import { getItemDetails } from "@/api/endpoints";

jest.mock("@/api/endpoints", () => ({
  getItemDetails: jest.fn(),
}));

jest.mock("@/constants/stories", () => {
  const original = jest.requireActual("@/constants/stories");
  return {
    ...original,
    MAP_STORY_TYPE_TO_STORY_ENDPOINTS: {
      topstories: jest.fn().mockResolvedValue({
        json: async () => [1, 2, 3, 4, 5],
      }),
    },
  };
});



const renderWithClient = (ui: React.ReactElement) => {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
};

describe("📃 Posts List Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getItemDetails as jest.Mock).mockImplementation((id: number) =>
      Promise.resolve({
        json: async () => ({
          id,
          title: `Post ${id}`,
          by: "tester",
          time: Date.now(),
          kids: [],
          dead: false,
          deleted: false,
        }),
      })
    );
  });

  it("renders initial posts", async () => {
    const { findByText } = renderWithClient(<Posts storyType="topstories" />);
    expect(await findByText("Post 1")).toBeTruthy();
    expect(await findByText("Post 2")).toBeTruthy();
  });

  it("loads more posts on scroll", async () => {
    const { getByTestId, findByText } = renderWithClient(
      <Posts storyType="topstories" />
    );
    expect(await findByText("Post 1")).toBeTruthy();

    fireEvent.scroll(getByTestId("flat-list"), {
      nativeEvent: {
        contentOffset: { y: 500 },
        contentSize: { height: 1000, width: 100 },
        layoutMeasurement: { height: 200, width: 100 },
      },
    });

    expect(await findByText("Post 3")).toBeTruthy();
  });

  it("does not make duplicate API calls", async () => {
    renderWithClient(<Posts storyType="topstories" />);

    await waitFor(() => {
      expect((getItemDetails as jest.Mock).mock.calls.length).toBeGreaterThan(
        0
      );
    });

    const calls = (getItemDetails as jest.Mock).mock.calls.map((c) => c[0]);
    expect(new Set(calls).size).toBe(calls.length);
  });

  it("shows loading spinner while fetching", async () => {
    (getItemDetails as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // never resolves → stays loading
    );
  
    const { findByTestId } = renderWithClient(<Posts storyType="topstories" />);
    expect(await findByTestId("spinner")).toBeTruthy();
  });
  

  it("handles API error gracefully", async () => {
    (getItemDetails as jest.Mock).mockRejectedValue(new Error("API Error"));
    const { findByText } = renderWithClient(<Posts storyType="topstories" />);
    expect(await findByText(/error/i)).toBeTruthy();
  });
 
  
});

