import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const FeedbackForm = () => {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  // Load saved feedback when component mounts
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem("feedback");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.rating === "number") setRating(parsed.rating);
          if (typeof parsed.comment === "string") setComment(parsed.comment);
        }
      } catch (e) {
        console.error("Feedback load error", e);
      }
    };
    load();
  }, []);

  // Handle form submit
  const handleSubmit = async () => {
    if (rating === null) {
      setMessage("Rating is required");
      return;
    }
    try {
      await AsyncStorage.setItem(
        "feedback",
        JSON.stringify({ rating, comment })
      );
      setMessage("Feedback saved successfully!");
    } catch (e) {
      setMessage("Error saving feedback");
    }
  };

  return (
    <View>
      <Text>Feedback Form</Text>
      <View style={{ flexDirection: "row" }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            testID={`star-${star}`}
            onPress={() => setRating(star)}
            style={{ padding: 8 }}
          >
            <Text>{rating !== null && rating >= star ? "★" : "☆"}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text>Selected: {rating ?? "-"}</Text>
      <TextInput
        testID="comment-input"
        placeholder="Optional comment"
        value={comment}
        onChangeText={setComment}
        style={{
          borderColor: "gray",
          borderWidth: 1,
          marginVertical: 8,
          padding: 4,
        }}
      />
      <Button title="Submit" onPress={handleSubmit} />
      {message !== "" && <Text>{message}</Text>}
    </View>
  );
};
