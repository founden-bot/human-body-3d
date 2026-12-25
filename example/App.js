// A pain map in an Expo app: mark where it hurts, read it back in words.
import { useRef, useState } from "react";
import { SafeAreaView, Text, TouchableOpacity } from "react-native";
import { HumanBody } from "human-body-3d/react-native";

export default function App() {
  const body = useRef(null);
  const [text, setText] = useState("");
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 22, fontWeight: "600", padding: 16 }}>Where does it hurt?</Text>
      <HumanBody ref={body} mode="pain" onChange={(pins, words) => setText(words)} style={{ flex: 1 }} />
      <TouchableOpacity onPress={() => body.current?.look({ view: "back" })} style={{ padding: 16 }}>
        <Text style={{ fontSize: 16 }}>{text || "Press the body. Tap here to see the back."}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
