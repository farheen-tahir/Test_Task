import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Text } from "react-native";
import { Post } from "@/components/posts/Post";
import { Comments } from "@/components/comments/comments";
import { getItemDetails } from "@/api/endpoints";
import type { Item } from "@/shared/types";

jest.mock("@/api/endpoints", () => ({
  getItemDetails: jest.fn(),
}));

const renderWithClient = (ui: React.ReactElement) => {
  const client = new QueryClient();
  return render(
    <SafeAreaProvider>
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </SafeAreaProvider>
  );
};

const mockItem: Item = {
  id: 1,
  title: "Test Post",
  url: "https://example.com",
  score: 100,
  text: "This is **formatted** content with > blockquote",
  kids: [101],
  type: "story",
  by: "tester",
  time: Date.now(),
  descendants: 1,
  deleted: false,
  dead: false,
  parent: 0,
  poll: 0,
  parts: [],
};

describe("📃 Post Detail and Comments", () => {
  beforeEach(() => jest.clearAllMocks());

  it("renders the selected post details", async () => {
    const { findByText } = renderWithClient(<Post {...mockItem} />);
    expect(await findByText("Test Post")).toBeTruthy();
    expect(await findByText("100")).toBeTruthy();
  });
  
  it("conditionally renders empty comments state", async () => {
    const { findByText } = renderWithClient(
      <Comments id={mockItem.id} kids={[]}>
        <Text>No comments yet</Text>
      </Comments>
    );
    expect(await findByText("No comments yet")).toBeTruthy();
  });
  
  it("loads comments and supports refresh on scroll", async () => {
    (getItemDetails as jest.Mock).mockImplementation((id: number) =>
      Promise.resolve({
        json: async () => ({
          id,
          text: id === 101 ? "First comment" : "",
          by: "tester",
          time: Date.now(),
          dead: false,
          deleted: false,
          type: "comment",
          kids: [],
          parent: 1,
          poll: null,
          parts: [],
          descendants: 0,
          score: 0,
          title: "",
          url: "",
        }),
      })
    );
  
    const { getByTestId, findByText } = renderWithClient(
      <Comments id={mockItem.id} kids={[101]}>
        <></>
      </Comments>
    );
  
    expect(await findByText("First comment")).toBeTruthy();
  
    fireEvent.scroll(getByTestId("flat-list"), {
      nativeEvent: {
        contentOffset: { y: 500 },
        contentSize: { height: 1000, width: 100 },
        layoutMeasurement: { height: 200, width: 100 },
      },
    });
  
    await waitFor(() => expect(getItemDetails).toHaveBeenCalledWith(101));
  });
  
});
