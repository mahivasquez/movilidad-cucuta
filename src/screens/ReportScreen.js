import React, { useState } from "react";
import { View, TextInput, Button, StyleSheet, Alert } from "react-native";

export default function ReportScreen({ navigation }) {
  const [desc, setDesc] = useState("");

  const submit = () => {
    Alert.alert("Reporte enviado", "Gracias por contribuir");
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Descripción del cierre..."
        value={desc}
        onChangeText={setDesc}
        style={styles.input}
      />
      <Button title="Enviar reporte" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  input: { borderWidth: 1, padding: 10, marginBottom: 10 }
});
