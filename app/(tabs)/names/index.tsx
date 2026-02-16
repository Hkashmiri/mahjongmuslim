import LevelGridScreen from "@/components/LevelGridScreen";

export default function NamesLevels() {
  return (
    <LevelGridScreen
      mode="names"
      title="99 Names of Allah"
      subtitle="Unlock the beautiful names, one level at a time"
      maxLevel={99}
    />
  );
}
