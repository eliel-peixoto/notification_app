import { useState, useEffect, useRef } from "react";
import { Button, Platform, View, Text, TouchableOpacity } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as Clipboard from "expo-clipboard";

// Configuração das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(false);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      console.log("TOKEN EXPO ==> ", token);
      setExpoPushToken(token);
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Usuário clicou na notificação:", response);
      });

    return () => {
      Notifications.removeNotificationSubscription(
        notificationListener.current
      );
      Notifications.removeNotificationSubscription(
        responseListener.current
      );
    };
  }, []);

  // Função para copiar o token
  const copiarToken = async () => {
    if (expoPushToken) {
      await Clipboard.setStringAsync(expoPushToken);
      alert("Token copiado!");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>

      {/* Exibe o token do Expo */}
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        Seu Expo Push Token:
      </Text>

      <Text
        selectable={true}
        style={{
          padding: 12,
          backgroundColor: "#eee",
          borderRadius: 8,
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        {expoPushToken || "Carregando..."}
      </Text>

      {/* Botão para copiar o token */}
      <TouchableOpacity
        onPress={copiarToken}
        style={{
          backgroundColor: "#007bff",
          paddingVertical: 12,
          paddingHorizontal: 20,
          borderRadius: 8,
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16 }}>Copiar Token</Text>
      </TouchableOpacity>

      {/* Botão de notificação local */}
      <Button
        title="Enviar notificação local"
        onPress={async () => {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Olá!",
              body: "Essa é uma notificação local!",
            },
            trigger: { seconds: 2 },
          });
        }}
      />

      {/* Última notificação recebida */}
      <Text style={{ marginTop: 20 }}>
        Última notificação:{" "}
        {notification ? notification.request.content.body : "Nenhuma ainda"}
      </Text>

    </View>
  );
}

// Registro de notificações
async function registerForPushNotificationsAsync() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Permissão negada!");
      return;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("TOKEN EXPO OBTIDO:", token);

  } else {
    alert("Você precisa testar em um dispositivo físico!");
  }

  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return token;
}