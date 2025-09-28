import React, { useState } from "react";
import { FlatList, TextInput, View, Text, ListRenderItem } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Post } from "@/components/posts/Post";
import { Spinner } from "@/components/Spinner";
import type { Item } from "@/shared/types";

const SEARCH_ENDPOINT = "https://hn.algolia.com/api/v1/search";

const fetchSearchResults = async ({
  pageParam = 0,
  queryKey,
}: {
  pageParam?: number;
  queryKey: any[];
}) => {
  const [_key, searchTerm] = queryKey;
  if (!searchTerm) return [];

  const res = await fetch(`${SEARCH_ENDPOINT}?query=${searchTerm}&page=${pageParam}`);
  const data = await res.json();

  // Map Algolia results into Item type-ish objects
  return data.hits.map((hit: any) => ({
    id: hit.objectID,
    title: hit.title || hit.story_title || "Untitled",
    url: hit.url || hit.story_url,
    by: hit.author,
    time: new Date(hit.created_at).getTime(),
    kids: hit.children || [],
    score: hit.points,
    type: "story",
    dead: false,
    deleted: false,
  }));
};

export const Search = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isLoading,
    isFetchingNextPage,
    error,
  } = useInfiniteQuery({
    queryKey: ["search", searchTerm],
    queryFn: fetchSearchResults,
    getNextPageParam: (_lastPage, allPages) => allPages.length,
    enabled: !!searchTerm,
    initialPageParam: 0,
  });

  const results: Item[] =
    data?.pages?.flat().filter((item: Item) => !item.dead && !item.deleted) || [];

  const renderItem: ListRenderItem<Item> = ({ item }) => (
    <View style={{ padding: 12 }}>
      <Post {...item} />
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        testID="search-input"
        placeholder="Search Hacker News..."
        value={searchTerm}
        onChangeText={setSearchTerm}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 12,
        }}
      />

      {error && (
        <Text style={{ color: "red", textAlign: "center" }}>
          Error loading results
        </Text>
      )}

      <FlatList
        testID="search-results"
        data={results}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (hasNextPage) fetchNextPage();
        }}
        ListFooterComponent={() =>
          isLoading || isFetchingNextPage ? <Spinner testID="spinner" variant="dark" /> : null
        }
        ListEmptyComponent={() =>
          !isLoading && searchTerm ? (
            <Text style={{ textAlign: "center" }}>No results found</Text>
          ) : null
        }
      />
    </View>
  );
};
