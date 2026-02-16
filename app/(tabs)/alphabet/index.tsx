import LevelGridScreen from "@/components/LevelGridScreen";

export default function AlphabetLevels() {
  return (
    <LevelGridScreen
      mode="alphabet"
      title="Arabic Alphabet"
      subtitle="30 levels of letters and memory mastery"
      maxLevel={30}
    />
  );
}
