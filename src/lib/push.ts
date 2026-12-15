import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { notificationsApi } from "@/api/endpoints";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let lastToken: string | null = null;

export async function registerForPushAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    return null;
  }

  let granted = ((await Notifications.getPermissionsAsync()) as { granted: boolean }).granted;
  if (!granted) {
    granted = ((await Notifications.requestPermissionsAsync()) as { granted: boolean }).granted;
  }
  if (!granted) return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const projectId =
    (Constants.expoConfig?.extra as any)?.eas?.projectId ??
    (Constants.easConfig as any)?.projectId;

  try {
    const token = projectId
      ? (await Notifications.getExpoPushTokenAsync({ projectId })).data
      : (await Notifications.getExpoPushTokenAsync()).data;
    lastToken = token;
    await notificationsApi.registerDevice(
      token,
      Platform.OS === "ios" ? "ios" : Platform.OS === "android" ? "android" : "web"
    );
    return token;
  } catch {
    return null;
  }
}

export async function unregisterPushAsync(): Promise<void> {
  if (!lastToken) return;
  try {
    await notificationsApi.unregisterDevice(lastToken);
  } catch {
    /* ignore */
  }
  lastToken = null;
}
