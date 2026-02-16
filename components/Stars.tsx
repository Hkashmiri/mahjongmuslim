import { View, Text, StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

type Props = {
  count: number;
  size?: number;
  inactiveColor?: string;
};

export default function Stars({ count, size = 14, inactiveColor }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: 3 }).map((_, index) => (
        <Text
          key={`star-${index}`}
          style={[
            styles.star,
            {
              fontSize: size,
              color: index < count ? THEME.colors.gold : inactiveColor ?? "#B7B7B7",
            },
          ]}
        >
          ★
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  star: {
    fontFamily: THEME.fonts.uiBold,
  },
});
