import { ActivityIndicator, Pressable, Text, View } from "react-native";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  fullWidth,
}: ButtonProps) {
  const base = "flex-row items-center justify-center rounded-xl px-5 py-3.5";

  const styles = {
    primary: "bg-primary-600 active:bg-primary-700",
    secondary: "bg-gray-900 active:bg-black",
    outline: "border border-gray-300 bg-white active:bg-gray-50",
    ghost: "bg-transparent active:bg-gray-100",
  } as const;

  const textStyles = {
    primary: "text-white font-semibold",
    secondary: "text-white font-semibold",
    outline: "text-gray-900 font-semibold",
    ghost: "text-gray-900 font-medium",
  } as const;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`${base} ${styles[variant]} ${fullWidth ? "w-full" : ""} ${
        disabled || loading ? "opacity-50" : ""
      }`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? "#111827" : "#fff"} />
      ) : (
        <Text className={textStyles[variant]}>{label}</Text>
      )}
    </Pressable>
  );
}
